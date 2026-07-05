import logging
import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from app.database import db_manager
from app.routes.auth import get_current_user
from app.services.gemini_service import GeminiService
from app.models.schemas import (
    InterviewStartSchema, GenerateQuestionRequest, 
    SubmitAnswerRequest, ToggleRoadmapDayRequest
)

router = APIRouter()
logger = logging.getLogger("interview_route")

@router.post("/interview/start")
async def start_interview(data: InterviewStartSchema, current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("id") or current_user.get("_id")
    
    # Resolve skills context
    skills = []
    r_id = data.resumeId
    if r_id:
        resume = await db_manager.get_resume_by_id(r_id)
        if resume:
            skills = resume.get("skills", [])
            
    if not skills:
        latest = await db_manager.get_latest_resume_by_user(user_id)
        if latest:
            skills = latest.get("skills", [])
            
    if not skills:
        skills = ["Software Engineering Principles", "Algorithms", "Coding Design Patterns"]

    interview_id = str(uuid.uuid4())
    
    interview_dict = {
        "id": interview_id,
        "userId": user_id,
        "company": data.company,
        "role": data.role,
        "difficulty": data.difficulty,
        "status": "ongoing",
        "createdAt": datetime.utcnow().isoformat(),
        "updatedAt": datetime.utcnow().isoformat(),
        "messages": [],
        "currentQuestionIndex": 0,
        "totalQuestions": 5,
        "activeQuestions": [],  # Store question metadata
        "skillsContext": skills
    }
    
    saved = await db_manager.create_interview(interview_dict)
    
    return {
        "interviewId": saved["id"],
        "company": saved["company"],
        "role": saved["role"],
        "difficulty": saved["difficulty"]
    }

@router.post("/generateQuestion")
async def generate_question(data: GenerateQuestionRequest, current_user: dict = Depends(get_current_user)):
    interview = await db_manager.get_interview_by_id(data.interviewId)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview session not found.")
        
    if interview["status"] == "completed":
        raise HTTPException(status_code=400, detail="This interview has already finished.")

    # Determine previous score
    prev_score = 0
    messages = interview.get("messages", [])
    if messages:
        # Find last candidate answer and read its evaluation
        for m in reversed(messages):
            if m.get("role") == "candidate" and m.get("evaluation"):
                prev_score = m["evaluation"].get("score", 0)
                break

    skills = interview.get("skillsContext", [])
    
    # Generate question using Gemini / Fallback
    logger.info(f"Generating question for session {interview['id']} adaptively...")
    raw_question = GeminiService.generate_interview_question(
        resume_skills=skills,
        company=interview["company"],
        role=interview["role"],
        difficulty=interview["difficulty"],
        history=messages,
        previous_score=prev_score
    )

    question_id = str(uuid.uuid4())
    question_obj = {
        "id": question_id,
        "text": raw_question["text"],
        "category": raw_question["category"],
        "difficulty": raw_question["difficulty"],
        "suggestedPoints": raw_question.get("suggestedPoints", [])
    }

    # Add to active questions list
    active_qs = interview.get("activeQuestions", [])
    active_qs.append(question_obj)
    
    # Append message to transcripts
    ai_message = {
        "id": f"ai-{str(uuid.uuid4())[:8]}",
        "role": "interviewer",
        "content": raw_question["text"],
        "timestamp": datetime.utcnow().isoformat()
    }
    
    messages.append(ai_message)
    
    await db_manager.update_interview(interview["id"], {
        "messages": messages,
        "activeQuestions": active_qs,
        "updatedAt": datetime.utcnow().isoformat()
    })

    return {
        "questionId": question_id,
        "text": raw_question["text"],
        "category": raw_question["category"],
        "difficulty": raw_question["difficulty"],
        "suggestedPoints": raw_question.get("suggestedPoints", [])
    }

@router.post("/submitAnswer")
async def submit_answer(data: SubmitAnswerRequest, current_user: dict = Depends(get_current_user)):
    interview = await db_manager.get_interview_by_id(data.interviewId)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview session not found.")
        
    if interview["status"] == "completed":
        raise HTTPException(status_code=400, detail="This interview has already finished.")

    # Find the active question
    active_qs = interview.get("activeQuestions", [])
    question_text = ""
    for q in active_qs:
        if q["id"] == data.questionId:
            question_text = q["text"]
            break
            
    if not question_text:
        # Fallback question lookup
        question_text = "Walk me through your engineering project."

    # Evaluate answer using Gemini / Heuristics
    logger.info(f"Evaluating answer for question {data.questionId}...")
    evaluation = GeminiService.evaluate_interview_answer(question_text, data.answerText)

    # Append User answer to messages
    messages = interview.get("messages", [])
    candidate_message = {
        "id": f"cand-{str(uuid.uuid4())[:8]}",
        "role": "candidate",
        "content": data.answerText,
        "timestamp": datetime.utcnow().isoformat(),
        "evaluation": evaluation
    }
    messages.append(candidate_message)

    current_idx = interview.get("currentQuestionIndex", 0) + 1
    total_questions = interview.get("totalQuestions", 5)

    is_completed = current_idx >= total_questions
    report_id = None

    if is_completed:
        # Compile final analytical report
        report_id = await _compile_final_report(interview, messages, current_user)
        await db_manager.update_interview(interview["id"], {
            "status": "completed",
            "messages": messages,
            "currentQuestionIndex": current_idx,
            "overallScore": evaluation.get("score", 70),
            "reportId": report_id,
            "updatedAt": datetime.utcnow().isoformat()
        })
    else:
        await db_manager.update_interview(interview["id"], {
            "messages": messages,
            "currentQuestionIndex": current_idx,
            "updatedAt": datetime.utcnow().isoformat()
        })

    return {
        "completed": is_completed,
        "reportId": report_id,
        "lastAnswerEvaluation": evaluation
    }

@router.post("/nextQuestion")
async def finish_early_compile(data: GenerateQuestionRequest, current_user: dict = Depends(get_current_user)):
    """
    Submits current progress and compiles report early.
    """
    interview = await db_manager.get_interview_by_id(data.interviewId)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview session not found.")
        
    messages = interview.get("messages", [])
    
    # Force finish
    report_id = await _compile_final_report(interview, messages, current_user)
    
    # Compute overall score from current completed answers
    scores = [m["evaluation"]["score"] for m in messages if m.get("role") == "candidate" and m.get("evaluation")]
    avg_score = Math.round(sum(scores) / len(scores)) if scores else 60
    
    import math
    avg_score = int(sum(scores) / len(scores)) if scores else 60

    await db_manager.update_interview(interview["id"], {
        "status": "completed",
        "overallScore": avg_score,
        "reportId": report_id,
        "updatedAt": datetime.utcnow().isoformat()
    })
    return {"reportId": report_id}

@router.get("/history")
async def get_history(current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("id") or current_user.get("_id")
    history = await db_manager.get_interviews_by_user(user_id)
    return history

@router.get("/report")
async def get_report(reportId: str, current_user: dict = Depends(get_current_user)):
    report = await db_manager.get_report_by_id(reportId)
    if not report:
        raise HTTPException(status_code=404, detail="Feedback report not found.")
    return report

@router.put("/report/roadmap")
async def toggle_roadmap(data: ToggleRoadmapDayRequest, current_user: dict = Depends(get_current_user)):
    report = await db_manager.get_report_by_id(data.reportId)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")
        
    roadmap = report.get("weeklyRoadmap", [])
    if data.dayIndex < 0 or data.dayIndex >= len(roadmap):
        raise HTTPException(status_code=400, detail="Invalid day index.")
        
    roadmap[data.dayIndex]["completed"] = not roadmap[data.dayIndex]["completed"]
    await db_manager.update_report(report["id"], {"weeklyRoadmap": roadmap})
    return {"message": "Roadmap item toggled successfully."}


# PRIVATE UTILITY TO COMPILE DIAGNOSTIC REPORTS
async def _compile_final_report(interview: dict, messages: list, current_user: dict) -> str:
    user_id = current_user.get("id") or current_user.get("_id")
    
    # Retrieve all question evaluations
    evals = [m["evaluation"] for m in messages if m.get("role") == "candidate" and m.get("evaluation")]
    
    if not evals:
        # Dummy fallbacks
        evals = [{
            "score": 70, "technicalAccuracy": 70, "communication": 70, 
            "confidence": 70, "problemSolving": 70, "grammar": 90, "professionalism": 85
        }]

    # Compute Averages
    overall = int(sum(e["score"] for e in evals) / len(evals))
    tech = int(sum(e["technicalAccuracy"] for e in evals) / len(evals))
    comm = int(sum(e["communication"] for e in evals) / len(evals))
    conf = int(sum(e["confidence"] for e in evals) / len(evals))
    prob = int(sum(e["problemSolving"] for e in evals) / len(evals))

    # Compile Radar Subject matrix
    radar = [
        {"subject": "Technical Code", "score": tech, "fullMark": 100},
        {"subject": "Communication Pace", "score": comm, "fullMark": 100},
        {"subject": "Confidence Delivery", "score": conf, "fullMark": 100},
        {"subject": "Problem Analysis", "score": prob, "fullMark": 100},
        {"subject": "Coverage & Structure", "score": int(sum(e.get("completeness", 70) for e in evals) / len(evals)), "fullMark": 100},
    ]

    # Predict Company match thresholds
    readiness = [
        {"company": "Google", "score": max(30, min(98, int(overall * 0.88))), "status": "Ready" if overall >= 85 else "Improving"},
        {"company": "Microsoft", "score": max(35, min(99, int(overall * 0.92))), "status": "Ready" if overall >= 80 else "Improving"},
        {"company": "Amazon", "score": max(35, min(99, int(overall * 0.95))), "status": "Ready" if overall >= 78 else "Improving"},
        {"company": "Accenture", "score": max(50, min(100, int(overall * 1.15))), "status": "Ready"},
        {"company": "Wipro", "score": max(60, min(100, int(overall * 1.25))), "status": "Ready"}
    ]
    
    # Adjust statuses based on score
    for c in readiness:
        if c["score"] >= 80:
            c["status"] = "Ready"
        elif c["score"] >= 60:
            c["status"] = "Improving"
        else:
            c["status"] = "Critical"

    # Skill Gap Detection
    gaps = []
    # Identify gaps based on scores
    if tech < 75:
        gaps.append({
            "skill": "Algorithmic Optimizations & Complexity",
            "gapLevel": "High" if tech < 60 else "Medium",
            "description": "Fails to structure clean spatial configurations. Struggles to explain Big O runtime constraints under scale.",
            "resources": [
                {"type": "video", "title": "NeetCode - Data Structures and Algorithms", "url": "https://www.youtube.com/@NeetCode"},
                {"type": "book", "title": "Introduction to Algorithms (CLRS)", "url": "https://mitpress.mit.edu/9780262046304/introduction-to-algorithms/"}
            ]
        })
    if prob < 75:
        gaps.append({
            "skill": "System Architecture Design",
            "gapLevel": "High" if prob < 60 else "Medium",
            "description": "Struggles with replication topologies, partitioning strategies, and database horizontal scaling bounds.",
            "resources": [
                {"type": "video", "title": "System Design Fight Club - Distributed Systems Architecture", "url": "https://www.youtube.com/results?search_query=system+design+fight+club"},
                {"type": "book", "title": "System Design Interview by Alex Xu", "url": "https://bytebytego.com/"}
            ]
        })
    if comm < 75:
        gaps.append({
            "skill": "STAR Method Behavioral Pitching",
            "gapLevel": "Medium",
            "description": "Exhibits issues structuring project narratives. Fails to describe results in quantifiable business metrics.",
            "resources": [
                {"type": "article", "title": "The STAR Method Guide - Indeed Career Center", "url": "https://www.indeed.com/career-advice/interviewing/star-method"}
            ]
        })

    # Default gap if overall score is high (fine-tuning)
    if not gaps:
        gaps.append({
            "skill": "Advanced Multi-Threading & Concurrency",
            "gapLevel": "Low",
            "description": "Slight bottlenecks when describing distributed consensus models or lock-free concurrency queues.",
            "resources": [
                {"type": "article", "title": "Java Concurrency & Distributed Mutexes - Baeldung", "url": "https://www.baeldung.com/"}
            ]
        })

    # Generate personalized 7-Day study Roadmap
    roadmap = [
        {
            "day": "Monday",
            "topic": "Algorithmic Complexity & DSA Review",
            "focusArea": "Focus on Graphs, DFS, BFS traversal optimization, and space-complexity tradeoffs.",
            "completed": False,
            "resources": [{"type": "video", "title": "NeetCode Graphs", "url": "https://www.youtube.com/watch?v=EgI5nU9BtA4"}]
        },
        {
            "day": "Tuesday",
            "topic": "Distributed Storage & DB Indexing",
            "focusArea": "Review B-Trees vs LSM-Trees, database indexing, shard keys, and caching policies.",
            "completed": False,
            "resources": [{"type": "book", "title": "DDIA Chapter 3 - Storage Engine Basics", "url": "https://www.google.com/search?q=DDIA+Chapter+3"}]
        },
        {
            "day": "Wednesday",
            "topic": "Microservice Communication Protocols",
            "focusArea": "Study RPC protocols (gRPC, REST), serialization buffers (ProtoBuf, JSON), and message queues (Kafka).",
            "completed": False,
            "resources": [{"type": "video", "title": "ByteByteGo - gRPC vs REST", "url": "https://www.youtube.com/watch?v=GNvT61vC9M0"}]
        },
        {
            "day": "Thursday",
            "topic": "System Design Outlining",
            "focusArea": "Practice designing a distributed rate limiter, URL shortener, or news feed. Draw diagrams.",
            "completed": False,
            "resources": [{"type": "book", "title": "System Design Interview (Xu) Vol 1", "url": "https://bytebytego.com/"}]
        },
        {
            "day": "Friday",
            "topic": "STAR Method Behavioral Optimization",
            "focusArea": "Prepare 3 stories (conflict, mistake, achievement) matching the company's Leadership Principles.",
            "completed": False,
            "resources": [{"type": "article", "title": "Amazon Leadership Principles Guide", "url": "https://www.amazon.jobs/content/en/our-value-proposition/leadership-principles"}]
        },
        {
            "day": "Saturday",
            "topic": "Full Mock Simulation",
            "focusArea": "Attempt another session in Adaptive Hard mode under strict timing constraint limits.",
            "completed": False,
            "resources": []
        },
        {
            "day": "Sunday",
            "topic": "Roadmap Progression Review",
            "focusArea": "Review notes, verify indices, and verify badge progression in the Settings page.",
            "completed": False,
            "resources": []
        }
    ]

    report_id = str(uuid.uuid4())
    report_dict = {
        "id": report_id,
        "interviewId": interview["id"],
        "userId": user_id,
        "overallScore": overall,
        "technicalScore": tech,
        "communicationScore": comm,
        "confidenceScore": conf,
        "problemSolvingScore": prob,
        "radarScores": radar,
        "companyReadiness": readiness,
        "skillGapAnalysis": gaps,
        "weeklyRoadmap": roadmap,
        "createdAt": datetime.utcnow().isoformat()
    }
    
    await db_manager.create_report(report_dict)
    
    # Increment user badges if they scored perfectly on comms or completed first mock
    user = await db_manager.get_user_by_id(user_id)
    if user:
        badges = user.get("badges", [])
        has_streak = any(b["id"] == "streak3" for b in badges)
        if not has_streak and user.get("streakCount", 1) >= 3:
            badges.append({
                "id": "streak3",
                "name": "Committed",
                "description": "Achieved a 3-day active streak.",
                "icon": "Flame",
                "unlockedAt": datetime.utcnow().isoformat()
            })
            await db_manager.update_user(user_id, {"badges": badges})

    return report_id

@router.get("/report/pdf")
async def export_report_pdf(reportId: str, token: str):
    from fastapi.responses import StreamingResponse
    from app.utils.pdf_generator import generate_report_pdf
    from app.utils.jwt import decode_access_token

    # Verify token
    user_id = decode_access_token(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Unauthorized token.")
        
    user = await db_manager.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=401, detail="User session not found.")
        
    report = await db_manager.get_report_by_id(reportId)
    if not report:
        raise HTTPException(status_code=404, detail="Feedback report not found.")
        
    interview = await db_manager.get_interview_by_id(report["interviewId"])
    if not interview:
        raise HTTPException(status_code=404, detail="Associated interview session not found.")
        
    pdf_buffer = generate_report_pdf(report, user, interview)
    
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=InterviewIQ_Report_{reportId[:8]}.pdf"}
    )

