from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routes import auth, resume, interview

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API for InterviewIQ AI Interview Intelligence Platform",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict this in production settings
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers with /api prefix to match Vite Proxy
app.include_router(auth.router, prefix="/api")
app.include_router(resume.router, prefix="/api")
app.include_router(interview.router, prefix="/api")

@app.get("/api/health")
async def health_check():
    """
    Service health probe endpoint.
    """
    from app.database import db_manager
    return {
        "status": "healthy",
        "database": "mock_json" if db_manager.is_mock else "mongodb_atlas",
        "gemini_connected": "mock_engine" if not settings.GEMINI_API_KEY else "api_handshake"
    }
