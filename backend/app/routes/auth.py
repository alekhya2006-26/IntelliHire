from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.database import db_manager
from app.utils.jwt import get_password_hash, verify_password, create_access_token, decode_access_token
from app.models.schemas import UserSignupSchema, UserLoginSchema, UserProfileUpdateSchema

router = APIRouter()
security = HTTPBearer()

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    sub = decode_access_token(token)
    if not sub:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Check if mock google token
    if sub == "google-mock-id":
        return {
            "id": "google-mock-id",
            "email": "candidate@gmail.com",
            "name": "Google Candidate",
            "title": "Software Engineer",
            "streakCount": 3,
            "badges": []
        }

    user = await db_manager.get_user_by_id(sub)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )
    return user

@router.post("/signup")
async def signup(user_data: UserSignupSchema):
    # Check if user already exists
    existing = await db_manager.get_user_by_email(user_data.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists.",
        )
    
    hashed_password = get_password_hash(user_data.password)
    user_dict = {
        "email": user_data.email.lower(),
        "name": user_data.name,
        "password": hashed_password,
        "title": user_data.title or "Candidate",
        "streakCount": 1,
        "badges": [
            {
                "id": "first",
                "name": "First Contact",
                "description": "Completed your first mock interview.",
                "icon": "Sparkles",
                "unlockedAt": str(datetime.utcnow()) if 'datetime' in globals() else str("2026-07-04T12:00:00Z")
            }
        ]
    }
    
    # Resolve datetime fallback
    import datetime
    user_dict["badges"][0]["unlockedAt"] = datetime.datetime.utcnow().isoformat()
    
    created = await db_manager.create_user(user_dict)
    
    # Generate token
    token = create_access_token(subject=created["id"])
    
    return {
        "token": token,
        "user": {
            "id": created["id"],
            "email": created["email"],
            "name": created["name"],
            "title": created["title"],
            "streakCount": created["streakCount"],
            "badges": created["badges"]
        }
    }

@router.post("/login")
async def login(user_data: UserLoginSchema):
    user = await db_manager.get_user_by_email(user_data.email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password credentials.",
        )
    
    if not verify_password(user_data.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password credentials.",
        )
    
    # Increment streak logic (mock rules)
    user["streakCount"] = user.get("streakCount", 1) + 1
    await db_manager.update_user(user["id"], {"streakCount": user["streakCount"]})
    
    # Generate token
    token = create_access_token(subject=user["id"])
    
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "title": user.get("title", "Candidate"),
            "streakCount": user["streakCount"],
            "badges": user.get("badges", [])
        }
    }

@router.get("/profile")
async def get_profile(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user.get("id") or current_user.get("_id"),
        "email": current_user.get("email"),
        "name": current_user.get("name"),
        "title": current_user.get("title"),
        "streakCount": current_user.get("streakCount", 1),
        "badges": current_user.get("badges", [])
    }

@router.put("/profile")
async def update_profile(profile_data: UserProfileUpdateSchema, current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("id") or current_user.get("_id")
    
    update_fields = {}
    if profile_data.name is not None:
        update_fields["name"] = profile_data.name
    if profile_data.title is not None:
        update_fields["title"] = profile_data.title
        
    updated = await db_manager.update_user(user_id, update_fields)
    return {
        "message": "Profile updated",
        "user": {
            "id": updated["id"],
            "name": updated["name"],
            "title": updated["title"],
            "email": updated["email"],
            "streakCount": updated.get("streakCount", 1),
            "badges": updated.get("badges", [])
        }
    }

@router.delete("/profile")
async def delete_profile(current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("id") or current_user.get("_id")
    await db_manager.delete_user(user_id)
    return {"message": "Account deleted successfully."}
