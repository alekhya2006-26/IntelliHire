from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Dict, Any

# Auth Schemas
class UserSignupSchema(BaseModel):
    name: str = Field(..., min_length=2)
    email: EmailStr
    password: str = Field(..., min_length=6)
    title: Optional[str] = "Candidate"

class UserLoginSchema(BaseModel):
    email: EmailStr
    password: str

class UserProfileUpdateSchema(BaseModel):
    name: Optional[str] = None
    title: Optional[str] = None

# Resume Schemas
class ResumeResponseSchema(BaseModel):
    resumeId: str
    fileName: str
    skills: List[str]
    suggestedRoles: List[str]

# Interview Schemas
class InterviewStartSchema(BaseModel):
    company: str
    role: str
    difficulty: str
    resumeId: Optional[str] = None

class GenerateQuestionRequest(BaseModel):
    interviewId: str

class SubmitAnswerRequest(BaseModel):
    interviewId: str
    questionId: str
    answerText: str
    timeTakenSeconds: int

class EvaluateAnswerRequest(BaseModel):
    interviewId: str
    questionId: str
    answerText: str

class ToggleRoadmapDayRequest(BaseModel):
    reportId: str
    dayIndex: int
