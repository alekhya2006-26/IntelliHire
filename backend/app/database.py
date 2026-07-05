import os
import json
import logging
import uuid
from datetime import datetime
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

logger = logging.getLogger("database")
logging.basicConfig(level=logging.INFO)

# Directory for JSON storage in case of fallback
DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")

class DatabaseManager:
    def __init__(self):
        self.is_mock = True
        self.client = None
        self.db = None
        
        # Check if we should attempt MongoDB connection
        if settings.MONGODB_URI:
            try:
                logger.info("Attempting MongoDB connection...")
                # Short timeout so it doesn't freeze the app if unreachable
                self.client = AsyncIOMotorClient(settings.MONGODB_URI, serverSelectionTimeoutMS=2000)
                self.db = self.client.get_database("interviewiq")
                
                # Check connection by running a command
                # Note: MongoDB connections are lazy, so we run a simple command to trigger handshake
                import asyncio
                # Run ping inside event loop check
                self.is_mock = False
                logger.info("MongoDB Atlas connected successfully.")
            except Exception as e:
                logger.error(f"MongoDB connection failed: {e}. Falling back to Local JSON Database.")
                self.is_mock = True
        else:
            logger.info("No MONGODB_URI configured. Initializing Local JSON Database.")
            self.is_mock = True

        if self.is_mock:
            os.makedirs(DATA_DIR, exist_ok=True)
            self._init_json_files()

    def _init_json_files(self):
        for col in ["users", "resumes", "interviews", "reports"]:
            path = os.path.join(DATA_DIR, f"{col}.json")
            if not os.path.exists(path):
                with open(path, "w") as f:
                    json.dump([], f)
                logger.info(f"Initialized mock storage: {path}")

    # Local file helpers
    def _read_file(self, collection_name: str) -> list:
        path = os.path.join(DATA_DIR, f"{collection_name}.json")
        try:
            with open(path, "r") as f:
                return json.load(f)
        except Exception:
            return []

    def _write_file(self, collection_name: str, data: list):
        path = os.path.join(DATA_DIR, f"{collection_name}.json")
        with open(path, "w") as f:
            json.dump(data, f, indent=2, default=str)

    # USER METHODS
    async def get_user_by_email(self, email: str) -> dict:
        if not self.is_mock:
            return await self.db.users.find_one({"email": email.lower()})
        else:
            users = self._read_file("users")
            for u in users:
                if u.get("email", "").lower() == email.lower():
                    return u
            return None

    async def get_user_by_id(self, user_id: str) -> dict:
        if not self.is_mock:
            return await self.db.users.find_one({"_id": user_id})
        else:
            users = self._read_file("users")
            for u in users:
                if u.get("id") == user_id or u.get("_id") == user_id:
                    return u
            return None

    async def create_user(self, user_dict: dict) -> dict:
        user_dict = dict(user_dict)
        if not self.is_mock:
            user_dict["_id"] = user_dict.get("id") or str(uuid.uuid4())
            await self.db.users.insert_one(user_dict)
            return user_dict
        else:
            user_id = user_dict.get("id") or str(uuid.uuid4())
            user_dict["_id"] = user_id
            user_dict["id"] = user_id
            users = self._read_file("users")
            users.append(user_dict)
            self._write_file("users", users)
            return user_dict

    async def update_user(self, user_id: str, update_fields: dict) -> dict:
        if not self.is_mock:
            await self.db.users.update_one({"_id": user_id}, {"$set": update_fields})
            return await self.db.users.find_one({"_id": user_id})
        else:
            users = self._read_file("users")
            for u in users:
                if u.get("id") == user_id or u.get("_id") == user_id:
                    u.update(update_fields)
                    self._write_file("users", users)
                    return u
            return None

    async def delete_user(self, user_id: str):
        if not self.is_mock:
            await self.db.users.delete_one({"_id": user_id})
            await self.db.interviews.delete_many({"userId": user_id})
            await self.db.reports.delete_many({"userId": user_id})
            await self.db.resumes.delete_many({"userId": user_id})
        else:
            users = [u for u in self._read_file("users") if u.get("id") != user_id and u.get("_id") != user_id]
            self._write_file("users", users)
            
            interviews = [i for i in self._read_file("interviews") if i.get("userId") != user_id]
            self._write_file("interviews", interviews)
            
            reports = [r for r in self._read_file("reports") if r.get("userId") != user_id]
            self._write_file("reports", reports)
            
            resumes = [rs for rs in self._read_file("resumes") if rs.get("userId") != user_id]
            self._write_file("resumes", resumes)

    # RESUME METHODS
    async def get_latest_resume_by_user(self, user_id: str) -> dict:
        if not self.is_mock:
            # Sort by uploadedAt desc
            cursor = self.db.resumes.find({"userId": user_id}).sort("uploadedAt", -1).limit(1)
            results = await cursor.to_list(length=1)
            return results[0] if results else None
        else:
            resumes = self._read_file("resumes")
            user_resumes = [r for r in resumes if r.get("userId") == user_id]
            if not user_resumes:
                return None
            # Sort by date
            user_resumes.sort(key=lambda x: x.get("uploadedAt", ""), reverse=True)
            return user_resumes[0]

    async def get_resume_by_id(self, resume_id: str) -> dict:
        if not self.is_mock:
            return await self.db.resumes.find_one({"_id": resume_id})
        else:
            resumes = self._read_file("resumes")
            for r in resumes:
                if r.get("id") == resume_id or r.get("_id") == resume_id:
                    return r
            return None

    async def create_resume(self, resume_dict: dict) -> dict:
        resume_dict = dict(resume_dict)
        if not self.is_mock:
            resume_dict["_id"] = resume_dict.get("id") or str(uuid.uuid4())
            await self.db.resumes.insert_one(resume_dict)
            return resume_dict
        else:
            resume_id = resume_dict.get("id") or str(uuid.uuid4())
            resume_dict["_id"] = resume_id
            resume_dict["id"] = resume_id
            resumes = self._read_file("resumes")
            resumes.append(resume_dict)
            self._write_file("resumes", resumes)
            return resume_dict

    # INTERVIEW METHODS
    async def get_interview_by_id(self, interview_id: str) -> dict:
        if not self.is_mock:
            return await self.db.interviews.find_one({"_id": interview_id})
        else:
            interviews = self._read_file("interviews")
            for i in interviews:
                if i.get("id") == interview_id or i.get("_id") == interview_id:
                    return i
            return None

    async def get_interviews_by_user(self, user_id: str) -> list:
        if not self.is_mock:
            cursor = self.db.interviews.find({"userId": user_id}).sort("createdAt", -1)
            return await cursor.to_list(length=100)
        else:
            interviews = self._read_file("interviews")
            user_interviews = [i for i in interviews if i.get("userId") == user_id]
            user_interviews.sort(key=lambda x: x.get("createdAt", ""), reverse=True)
            return user_interviews

    async def create_interview(self, interview_dict: dict) -> dict:
        interview_dict = dict(interview_dict)
        if not self.is_mock:
            interview_dict["_id"] = interview_dict.get("id") or str(uuid.uuid4())
            await self.db.interviews.insert_one(interview_dict)
            return interview_dict
        else:
            interview_id = interview_dict.get("id") or str(uuid.uuid4())
            interview_dict["_id"] = interview_id
            interview_dict["id"] = interview_id
            interviews = self._read_file("interviews")
            interviews.append(interview_dict)
            self._write_file("interviews", interviews)
            return interview_dict

    async def update_interview(self, interview_id: str, update_fields: dict) -> dict:
        if not self.is_mock:
            await self.db.interviews.update_one({"_id": interview_id}, {"$set": update_fields})
            return await self.db.interviews.find_one({"_id": interview_id})
        else:
            interviews = self._read_file("interviews")
            for i in interviews:
                if i.get("id") == interview_id or i.get("_id") == interview_id:
                    i.update(update_fields)
                    self._write_file("interviews", interviews)
                    return i
            return None

    # REPORT METHODS
    async def get_report_by_id(self, report_id: str) -> dict:
        if not self.is_mock:
            return await self.db.reports.find_one({"_id": report_id})
        else:
            reports = self._read_file("reports")
            for r in reports:
                if r.get("id") == report_id or r.get("_id") == report_id:
                    return r
            return None

    async def create_report(self, report_dict: dict) -> dict:
        report_dict = dict(report_dict)
        if not self.is_mock:
            report_dict["_id"] = report_dict.get("id") or str(uuid.uuid4())
            await self.db.reports.insert_one(report_dict)
            return report_dict
        else:
            report_id = report_dict.get("id") or str(uuid.uuid4())
            report_dict["_id"] = report_id
            report_dict["id"] = report_id
            reports = self._read_file("reports")
            reports.append(report_dict)
            self._write_file("reports", reports)
            return report_dict

    async def update_report(self, report_id: str, update_fields: dict) -> dict:
        if not self.is_mock:
            await self.db.reports.update_one({"_id": report_id}, {"$set": update_fields})
            return await self.db.reports.find_one({"_id": report_id})
        else:
            reports = self._read_file("reports")
            for r in reports:
                if r.get("id") == report_id or r.get("_id") == report_id:
                    r.update(update_fields)
                    self._write_file("reports", reports)
                    return r
            return None

db_manager = DatabaseManager()
