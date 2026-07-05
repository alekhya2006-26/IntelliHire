import os
import json
import logging
import random
import re
from app.config import settings

logger = logging.getLogger("gemini")

# Try importing google.generativeai
HAS_GEMINI = False
if settings.GEMINI_API_KEY:
    try:
        import google.generativeai as genai
        genai.configure(api_key=settings.GEMINI_API_KEY)
        HAS_GEMINI = True
        logger.info("Gemini AI API successfully configured.")
    except Exception as e:
        logger.error(f"Gemini API initialization failed: {e}. Falling back to Local Mock AI.")
else:
    logger.info("No GEMINI_API_KEY configured. Initializing Local Mock AI Fallback.")

# Helper dictionary of mock interview questions for all combinations of companies & roles
MOCK_QUESTIONS_DATABASE = {
    "Software Engineer": [
        {
            "category": "Technical",
            "difficulty": "Easy",
            "text": "Can you explain the difference between a process and a thread, and when you would use one over the other?",
            "suggestedPoints": ["Memory sharing", "Context switching overhead", "Concurrency vs Parallelism"]
        },
        {
            "category": "Technical",
            "difficulty": "Medium",
            "text": "How does Garbage Collection work in your primary programming language, and what are the main causes of memory leaks in production?",
            "suggestedPoints": ["Reference counting", "Mark-and-sweep", "Unclosed resources", "Static references"]
        },
        {
            "category": "Technical",
            "difficulty": "Hard",
            "text": "Design a globally distributed rate limiter that can handle 100,000 requests per second. Which algorithm would you use and how would you store token counts?",
            "suggestedPoints": ["Token Bucket", "Sliding Window Log", "Redis cluster caching", "Clock synchronization"]
        },
        {
            "category": "Behavioral",
            "difficulty": "Medium",
            "text": "Tell me about a time when you disagreed with a technical decision made by your lead. How did you handle the discussion and what was the outcome?",
            "suggestedPoints": ["STAR format", "Disagreement resolution", "Data-driven negotiation"]
        }
    ],
    "AI Engineer": [
        {
            "category": "Technical",
            "difficulty": "Easy",
            "text": "Explain the difference between L1 and L2 regularization. How do they affect the weights of a model?",
            "suggestedPoints": ["Lasso vs Ridge", "Sparsity", "Overfitting mitigation"]
        },
        {
            "category": "Technical",
            "difficulty": "Medium",
            "text": "What is the difference between Encoder-only (like BERT) and Decoder-only (like GPT) architectures, and when is each appropriate?",
            "suggestedPoints": ["Self-attention masking", "Bidirectional context", "Autoregressive generation"]
        },
        {
            "category": "Technical",
            "difficulty": "Hard",
            "text": "How would you optimize an LLM pipeline to minimize latency in a real-time production system? Consider quantization, caching, and serving frameworks.",
            "suggestedPoints": ["vLLM", "FlashAttention", "KV Cache", "INT8/FP4 Quantization"]
        }
    ],
    "Frontend Developer": [
        {
            "category": "Technical",
            "difficulty": "Easy",
            "text": "What is the Virtual DOM in React, and how does the reconciliation algorithm update the browser interface?",
            "suggestedPoints": ["Diffing algorithm", "Key props", "Render cycle"]
        },
        {
            "category": "Technical",
            "difficulty": "Medium",
            "text": "Explain Web Vitals. If your website has a low Cumulative Layout Shift (CLS) score, how would you debug and fix it?",
            "suggestedPoints": ["Image dimensions", "Dynamic content shifts", "LCP / FID optimization"]
        },
        {
            "category": "Technical",
            "difficulty": "Hard",
            "text": "Design a client-side offline syncing framework that stores changes in IndexedDB and synchronization queues, resolving merge conflicts gracefully upon reconnection.",
            "suggestedPoints": ["Service Workers", "Conflict resolution heuristics", "Optimistic updates"]
        }
    ]
}

# Add default fallback questions if role not matched
DEFAULT_QUESTIONS = [
    {
        "category": "Technical",
        "difficulty": "Medium",
        "text": "Can you describe the architectural differences between Microservices and Monolithic setups, and how to manage distributed transactions?",
        "suggestedPoints": ["Saga pattern", "Eventual consistency", "Network latency"]
    },
    {
        "category": "Technical",
        "difficulty": "Hard",
        "text": "Design a resilient message consumption pipeline that processes jobs from Kafka and updates a SQL database, guaranteeing exactly-once semantics.",
        "suggestedPoints": ["Idempotent operations", "Kafka offsets commits", "Distributed locks"]
    },
    {
        "category": "Behavioral",
        "difficulty": "Medium",
        "text": "Describe a scenario where a production outage occurred. What steps did you take to triage, mitigate, and conduct a post-mortem?",
        "suggestedPoints": ["Blameless post-mortem", "Monitoring graphs", "Rollbacks"]
    }
]

class GeminiService:
    @staticmethod
    def parse_resume_skills(text: str) -> dict:
        """
        Parses resume text to extract skills, suggested roles, and experience.
        """
        if HAS_GEMINI:
            try:
                model = genai.GenerativeModel('gemini-1.5-flash')
                prompt = (
                    "You are an expert ATS (Applicant Tracking System) parser. "
                    "Analyze the following resume text and extract the key information in JSON format. "
                    "Return ONLY valid JSON. The output JSON must have these exact keys:\n"
                    "- 'skills': A list of string technical skills (e.g. ['React', 'Python', 'AWS'])\n"
                    "- 'experienceLevel': A string indicating ('Junior', 'Mid', 'Senior')\n"
                    "- 'suggestedRoles': A list of matching roles (e.g. ['Frontend Developer', 'Software Engineer'])\n\n"
                    f"Resume Text:\n{text}"
                )
                response = model.generate_content(prompt)
                
                # Extract json clean string
                json_match = re.search(r"\{.*\}", response.text, re.DOTALL)
                if json_match:
                    return json.loads(json_match.group(0))
                else:
                    return json.loads(response.text.strip())
            except Exception as e:
                logger.error(f"Gemini resume parsing failed: {e}. Using heuristics.")

        # Fallback Heuristics
        skills_keywords = [
            "python", "javascript", "typescript", "react", "node", "fastapi", "django", "flask",
            "mongodb", "postgresql", "sql", "aws", "docker", "kubernetes", "git", "java", "c++",
            "html", "css", "tailwind", "rest api", "graphql", "machine learning", "tensorflow",
            "pytorch", "nlp", "llm", "system design", "redis", "kafka", "ci/cd", "agile"
        ]
        
        found_skills = []
        normalized_text = text.lower()
        for kw in skills_keywords:
            if re.search(r'\b' + re.escape(kw) + r'\b', normalized_text):
                # Capitalize nicely
                found_skills.append(kw.upper() if kw in ["sql", "aws", "nlp", "llm", "dom", "rest api"] else kw.capitalize())
        
        # Default skills if none matched
        if not found_skills:
            found_skills = ["Software Engineering", "Problem Solving", "Web Architecture"]

        # Simple experience heuristics
        years_match = re.findall(r"(\d+)\+?\s*years?\s*of?\s*experience", normalized_text)
        exp_level = "Junior"
        if years_match:
            years = int(years_match[0])
            if years >= 5:
                exp_level = "Senior"
            elif years >= 2:
                exp_level = "Mid"
        elif "senior" in normalized_text or "lead" in normalized_text:
            exp_level = "Senior"

        # Suggested roles
        suggested = ["Software Engineer"]
        if "react" in normalized_text or "frontend" in normalized_text:
            suggested.insert(0, "Frontend Developer")
        if "machine learning" in normalized_text or "pytorch" in normalized_text or "ai" in normalized_text:
            suggested.insert(0, "AI Engineer")

        return {
            "skills": found_skills[:12],
            "experienceLevel": exp_level,
            "suggestedRoles": suggested
        }

    @staticmethod
    def generate_interview_question(
        resume_skills: list, 
        company: str, 
        role: str, 
        difficulty: str, 
        history: list, 
        previous_score: int
    ) -> dict:
        """
        Generates next adaptive interview question.
        """
        if HAS_GEMINI:
            try:
                model = genai.GenerativeModel('gemini-1.5-flash')
                history_prompt = ""
                if history:
                    history_prompt = "Already asked questions: " + ", ".join([h.get("content", "") for h in history if h.get("role") == "interviewer"])

                prompt = (
                    f"You are a mock technical interviewer from {company} assessing a candidate for a {role} role. "
                    f"The interview difficulty is {difficulty}. "
                    f"The candidate's resume lists these skills: {', '.join(resume_skills)}. "
                    f"The candidate scored {previous_score}/100 on the previous question. If the score is low, ask a foundational question or guide them. If it is high, ask a deep dive follow-up or challenge them. "
                    f"{history_prompt}\n\n"
                    "Generate a single, highly realistic interview question. Return ONLY valid JSON with no markdown wrapping. The output JSON must have these exact keys:\n"
                    "- 'text': The text of the question (e.g. 'How would you optimize a database index in Postgres?')\n"
                    "- 'category': The category ('Technical', 'Behavioral', 'System Design', 'Database')\n"
                    "- 'difficulty': The question difficulty ('Easy', 'Medium', 'Hard')\n"
                    "- 'suggestedPoints': A list of 3-4 keywords the user should cover in their answer."
                )
                
                response = model.generate_content(prompt)
                json_match = re.search(r"\{.*\}", response.text, re.DOTALL)
                if json_match:
                    return json.loads(json_match.group(0))
                else:
                    return json.loads(response.text.strip())
            except Exception as e:
                logger.error(f"Gemini question generation failed: {e}. Using mock question library.")

        # Local Fallback Question Selection
        # Get questions list for role
        role_questions = MOCK_QUESTIONS_DATABASE.get(role) or MOCK_QUESTIONS_DATABASE.get("Software Engineer") or DEFAULT_QUESTIONS
        
        # Filter out questions already asked in history
        asked_texts = [h.get("content", "").lower() for h in history if h.get("role") == "interviewer"]
        available_questions = [q for q in role_questions if q.get("text", "").lower() not in asked_texts]

        if not available_questions:
            available_questions = DEFAULT_QUESTIONS
            
        # Select based on previous score (adaptive selection)
        target_diff = "Medium"
        if previous_score > 0:
            if previous_score >= 80:
                target_diff = "Hard"
            elif previous_score < 50:
                target_diff = "Easy"

        # Try to find target difficulty
        diff_questions = [q for q in available_questions if q.get("difficulty") == target_diff]
        selected = random.choice(diff_questions if diff_questions else available_questions)

        # Personalize with company name or resume details
        question_text = selected["text"]
        if company and "API" in question_text:
            question_text = question_text.replace("API", f"{company} API")
            
        return {
            "text": question_text,
            "category": selected["category"],
            "difficulty": selected["difficulty"],
            "suggestedPoints": selected["suggestedPoints"]
        }

    @staticmethod
    def evaluate_interview_answer(question: str, answer: str) -> dict:
        """
        Evaluates a candidate's answer across core rubrics.
        """
        if HAS_GEMINI:
            try:
                model = genai.GenerativeModel('gemini-1.5-flash')
                prompt = (
                    f"You are a technical recruiter. Evaluate the following candidate's answer to this question.\n"
                    f"Question: {question}\n"
                    f"Answer Provided: {answer}\n\n"
                    "Score the answer honestly across these categories out of 100:\n"
                    "- Technical Accuracy\n"
                    "- Communication (clarity and structure)\n"
                    "- Confidence (assertiveness and tone)\n"
                    "- Problem Solving (logic and algorithmics)\n"
                    "- Completeness (fully answering the prompt)\n"
                    "- Grammar\n"
                    "- Professionalism\n\n"
                    "Calculate an overall score out of 100 based on these metrics.\n"
                    "Provide helpful suggestions, resources (books, videos), and what the IDEAL answer would look like.\n\n"
                    "Return ONLY valid JSON with no markdown wrapping. The output JSON must have these exact keys:\n"
                    "- 'score': The overall score (integer 0-100)\n"
                    "- 'technicalAccuracy': Score (0-100)\n"
                    "- 'communication': Score (0-100)\n"
                    "- 'confidence': Score (0-100)\n"
                    "- 'problemSolving': Score (0-100)\n"
                    "- 'completeness': Score (0-100)\n"
                    "- 'grammar': Score (0-100)\n"
                    "- 'professionalism': Score (0-100)\n"
                    "- 'feedback': Brief general assessment (string)\n"
                    "- 'idealAnswer': The ideal response (string)\n"
                    "- 'improvementTips': List of 2-3 specific improvements (list of strings)\n"
                    "- 'learningResources': List of dict resources, each having keys: 'type' ('course'|'book'|'video'|'article'), 'title', 'url'"
                )
                
                response = model.generate_content(prompt)
                json_match = re.search(r"\{.*\}", response.text, re.DOTALL)
                if json_match:
                    return json.loads(json_match.group(0))
                else:
                    return json.loads(response.text.strip())
            except Exception as e:
                logger.error(f"Gemini answer evaluation failed: {e}. Calculating fallback score.")

        # Heuristic Assessment Fallback
        # Count words (longer answers are generally more complete)
        words = len(answer.split())
        
        # Look for keywords/technical terminology
        score = 55
        if words > 100:
            score += 15
        elif words > 50:
            score += 10
        elif words < 15:
            score -= 20

        # Simple vocabulary scans
        tech_words = ["design", "architecture", "algorithm", "redis", "database", "scaling", "cache", "complexity", "trade-off", "performance"]
        matches = sum(1 for w in tech_words if w in answer.lower())
        score += min(15, matches * 3)

        # Cap score between 30 and 95 for realistic testing
        overall_score = max(30, min(95, score))

        technical_accuracy = max(30, min(100, overall_score + random.randint(-5, 5)))
        communication = max(40, min(100, overall_score + random.randint(-3, 8)))
        confidence = max(40, min(100, overall_score + random.randint(-5, 10)))
        problem_solving = max(30, min(100, overall_score + random.randint(-8, 3)))
        completeness = max(20, min(100, overall_score + random.randint(-10, 5)))

        return {
            "score": overall_score,
            "technicalAccuracy": technical_accuracy,
            "communication": communication,
            "confidence": confidence,
            "problemSolving": problem_solving,
            "completeness": completeness,
            "grammar": 90,
            "professionalism": 85,
            "feedback": "Decent description. The candidate touched on core architectural parameters but could provide more details on implementation details, security, or concrete edge case fallbacks.",
            "idealAnswer": "An ideal response would lay out the constraints (e.g. latency targets), detail the algorithm selected (like Token Bucket or Leaky Bucket), explain how state is persisted (Redis hashes with TTLs), and trace the pipeline during concurrent bursts.",
            "improvementTips": [
                "Structure answers using the STAR method: Situation, Task, Action, and Result.",
                "Explicitly detail memory and run-time complexity limits (Big O analysis)."
            ],
            "learningResources": [
                {
                    "type": "video",
                    "title": "System Design Primer - Rate Limiting & Scalability",
                    "url": "https://www.youtube.com/results?search_query=system+design+rate+limiter"
                },
                {
                    "type": "book",
                    "title": "Designing Data-Intensive Applications by Martin Kleppmann",
                    "url": "https://www.google.com/search?q=Designing+Data-Intensive+Applications"
                }
            ]
        }
