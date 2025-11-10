from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Any, Dict
import uuid
from datetime import datetime, timezone
import json


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Upload directory
UPLOAD_DIR = Path("/app/backend/uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


# ===== MODELS =====

class Project(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    name: str
    description: Optional[str] = ""
    start_date: Optional[str] = None
    startDate: Optional[str] = None
    duration: Optional[str] = None
    location: Optional[str] = None
    status: Optional[str] = "pending"
    created_at: Optional[str] = None
    createdAt: Optional[str] = None
    updated_at: Optional[str] = None
    updatedAt: Optional[str] = None
    created_by: Optional[str] = "system"
    createdBy: Optional[str] = "system"


class Phase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    project_id: str
    name: str
    description: Optional[str] = ""
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    status: Optional[str] = "pending"
    progress: Optional[float] = 0
    budget: Optional[float] = 0
    actual_cost: Optional[float] = 0


class Task(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    project_id: str
    phase_id: Optional[str] = None
    title: str
    description: Optional[str] = ""
    status: Optional[str] = "pending"
    priority: Optional[str] = "medium"
    assigned_to: Optional[str] = None
    due_date: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    created_by: Optional[str] = "system"


class Risk(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    project_id: str
    title: str
    description: Optional[str] = ""
    category: Optional[str] = "operational"
    probability: Optional[int] = 3
    impact: Optional[int] = 3
    mitigation: Optional[str] = ""
    status: Optional[str] = "active"
    owner: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class Milestone(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    project_id: str
    name: str
    description: Optional[str] = ""
    due_date: str
    status: Optional[str] = "pending"
    progress: Optional[float] = 0


class Document(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    project_id: str
    name: str
    category: str
    file_path: str
    file_size: Optional[int] = 0
    uploaded_by: Optional[str] = "system"
    uploaded_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    project_id: str
    user_name: str
    message: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: Optional[str] = None
    role: Optional[str] = "user"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ===== ROUTES =====

@api_router.get("/")
async def root():
    return {"message": "Project Management API", "status": "running"}


# ----- PROJECT ROUTES -----

@api_router.get("/projects", response_model=List[Project])
async def get_projects():
    """Get all projects"""
    projects = await db.projects.find({}, {"_id": 0}).to_list(1000)
    return projects


@api_router.get("/projects/{project_id}", response_model=Project)
async def get_project(project_id: str):
    """Get a specific project"""
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@api_router.post("/projects", response_model=Project)
async def create_project(project: Project):
    """Create or update a project"""
    project_dict = project.model_dump()
    
    # Ensure timestamps
    if not project_dict.get('created_at') and not project_dict.get('createdAt'):
        project_dict['created_at'] = datetime.now(timezone.utc).isoformat()
        project_dict['createdAt'] = project_dict['created_at']
    
    project_dict['updated_at'] = datetime.now(timezone.utc).isoformat()
    project_dict['updatedAt'] = project_dict['updated_at']
    
    # Upsert the project
    await db.projects.update_one(
        {"id": project_dict['id']},
        {"$set": project_dict},
        upsert=True
    )
    return project


@api_router.put("/projects/{project_id}", response_model=Project)
async def update_project(project_id: str, project: Project):
    """Update a project"""
    project_dict = project.model_dump()
    project_dict['updated_at'] = datetime.now(timezone.utc).isoformat()
    project_dict['updatedAt'] = project_dict['updated_at']
    
    result = await db.projects.update_one(
        {"id": project_id},
        {"$set": project_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return project


@api_router.delete("/projects/{project_id}")
async def delete_project(project_id: str):
    """Delete a project"""
    result = await db.projects.delete_one({"id": project_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": "Project deleted successfully"}


# ----- PHASE ROUTES -----

@api_router.get("/projects/{project_id}/phases", response_model=List[Phase])
async def get_phases(project_id: str):
    """Get all phases for a project"""
    phases = await db.phases.find({"project_id": project_id}, {"_id": 0}).to_list(1000)
    return phases


@api_router.post("/projects/{project_id}/phases", response_model=Phase)
async def create_phase(project_id: str, phase: Phase):
    """Create a phase"""
    phase_dict = phase.model_dump()
    phase_dict['project_id'] = project_id
    await db.phases.insert_one(phase_dict)
    return phase


@api_router.put("/phases/{phase_id}", response_model=Phase)
async def update_phase(phase_id: str, phase: Phase):
    """Update a phase"""
    phase_dict = phase.model_dump()
    result = await db.phases.update_one(
        {"id": phase_id},
        {"$set": phase_dict}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Phase not found")
    return phase


# ----- TASK ROUTES -----

@api_router.get("/projects/{project_id}/tasks", response_model=List[Task])
async def get_tasks(project_id: str):
    """Get all tasks for a project"""
    tasks = await db.tasks.find({"project_id": project_id}, {"_id": 0}).to_list(1000)
    return tasks


@api_router.post("/projects/{project_id}/tasks", response_model=Task)
async def create_task(project_id: str, task: Task):
    """Create a task"""
    task_dict = task.model_dump()
    task_dict['project_id'] = project_id
    await db.tasks.insert_one(task_dict)
    return task


@api_router.put("/tasks/{task_id}", response_model=Task)
async def update_task(task_id: str, task: Task):
    """Update a task"""
    task_dict = task.model_dump()
    result = await db.tasks.update_one(
        {"id": task_id},
        {"$set": task_dict}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@api_router.delete("/tasks/{task_id}")
async def delete_task(task_id: str):
    """Delete a task"""
    result = await db.tasks.delete_one({"id": task_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted successfully"}


# ----- RISK ROUTES -----

@api_router.get("/projects/{project_id}/risks", response_model=List[Risk])
async def get_risks(project_id: str):
    """Get all risks for a project"""
    risks = await db.risks.find({"project_id": project_id}, {"_id": 0}).to_list(1000)
    return risks


@api_router.post("/projects/{project_id}/risks", response_model=Risk)
async def create_risk(project_id: str, risk: Risk):
    """Create a risk"""
    risk_dict = risk.model_dump()
    risk_dict['project_id'] = project_id
    await db.risks.insert_one(risk_dict)
    return risk


@api_router.put("/risks/{risk_id}", response_model=Risk)
async def update_risk(risk_id: str, risk: Risk):
    """Update a risk"""
    risk_dict = risk.model_dump()
    result = await db.risks.update_one(
        {"id": risk_id},
        {"$set": risk_dict}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Risk not found")
    return risk


@api_router.delete("/risks/{risk_id}")
async def delete_risk(risk_id: str):
    """Delete a risk"""
    result = await db.risks.delete_one({"id": risk_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Risk not found")
    return {"message": "Risk deleted successfully"}


# ----- MILESTONE ROUTES -----

@api_router.get("/projects/{project_id}/milestones", response_model=List[Milestone])
async def get_milestones(project_id: str):
    """Get all milestones for a project"""
    milestones = await db.milestones.find({"project_id": project_id}, {"_id": 0}).to_list(1000)
    return milestones


@api_router.post("/projects/{project_id}/milestones", response_model=Milestone)
async def create_milestone(project_id: str, milestone: Milestone):
    """Create a milestone"""
    milestone_dict = milestone.model_dump()
    milestone_dict['project_id'] = project_id
    await db.milestones.insert_one(milestone_dict)
    return milestone


@api_router.put("/milestones/{milestone_id}", response_model=Milestone)
async def update_milestone(milestone_id: str, milestone: Milestone):
    """Update a milestone"""
    milestone_dict = milestone.model_dump()
    result = await db.milestones.update_one(
        {"id": milestone_id},
        {"$set": milestone_dict}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Milestone not found")
    return milestone


# ----- DOCUMENT/FILE ROUTES -----

@api_router.get("/projects/{project_id}/documents", response_model=List[Document])
async def get_documents(project_id: str):
    """Get all documents for a project"""
    documents = await db.documents.find({"project_id": project_id}, {"_id": 0}).to_list(1000)
    return documents


@api_router.post("/projects/{project_id}/documents/upload")
async def upload_document(
    project_id: str,
    file: UploadFile = File(...),
    category: str = Form(...)
):
    """Upload a document"""
    # Create project-specific directory
    project_dir = UPLOAD_DIR / project_id
    project_dir.mkdir(exist_ok=True)
    
    # Save file
    file_path = project_dir / file.filename
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    # Create document record
    document = Document(
        project_id=project_id,
        name=file.filename,
        category=category,
        file_path=str(file_path),
        file_size=len(content)
    )
    
    doc_dict = document.model_dump()
    await db.documents.insert_one(doc_dict)
    
    return document


@api_router.get("/documents/{document_id}/download")
async def download_document(document_id: str):
    """Download a document"""
    document = await db.documents.find_one({"id": document_id}, {"_id": 0})
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    file_path = Path(document['file_path'])
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    return FileResponse(file_path, filename=document['name'])


@api_router.delete("/documents/{document_id}")
async def delete_document(document_id: str):
    """Delete a document"""
    document = await db.documents.find_one({"id": document_id}, {"_id": 0})
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Delete file
    file_path = Path(document['file_path'])
    if file_path.exists():
        file_path.unlink()
    
    # Delete record
    await db.documents.delete_one({"id": document_id})
    return {"message": "Document deleted successfully"}


@api_router.patch("/documents/{document_id}/rename")
async def rename_document(document_id: str, data: Dict[str, str]):
    """Rename a document"""
    document = await db.documents.find_one({"id": document_id}, {"_id": 0})
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    new_name = data.get('name')
    if not new_name:
        raise HTTPException(status_code=400, detail="New name is required")
    
    # Update document name in database
    result = await db.documents.update_one(
        {"id": document_id},
        {"$set": {"name": new_name}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return {"message": "Document renamed successfully", "name": new_name}


# ----- CHAT ROUTES -----

@api_router.get("/projects/{project_id}/chat", response_model=List[ChatMessage])
async def get_chat_messages(project_id: str):
    """Get all chat messages for a project"""
    messages = await db.chat_messages.find(
        {"project_id": project_id},
        {"_id": 0}
    ).sort("created_at", 1).to_list(1000)
    return messages


@api_router.post("/projects/{project_id}/chat", response_model=ChatMessage)
async def create_chat_message(project_id: str, message: ChatMessage):
    """Create a chat message"""
    message_dict = message.model_dump()
    message_dict['project_id'] = project_id
    await db.chat_messages.insert_one(message_dict)
    return message


# ----- USER/AUTH ROUTES (Simple version without real auth) -----

@api_router.get("/auth/user")
async def get_current_user():
    """Get current user (mock)"""
    return {
        "id": "default-user",
        "email": "user@example.com",
        "name": "Default User",
        "role": "admin"
    }


@api_router.post("/auth/login")
async def login(credentials: Dict[str, str]):
    """Login (mock)"""
    return {
        "user": {
            "id": "default-user",
            "email": credentials.get("email", "user@example.com"),
            "name": "Default User"
        },
        "session": {
            "access_token": "mock-token",
            "refresh_token": "mock-refresh-token"
        }
    }


@api_router.get("/auth/session")
async def get_session():
    """Get session (mock)"""
    return {
        "session": {
            "access_token": "mock-token",
            "user": {
                "id": "default-user",
                "email": "user@example.com"
            }
        }
    }


@api_router.get("/users", response_model=List[User])
async def get_users():
    """Get all users"""
    users = await db.users.find({}, {"_id": 0}).to_list(1000)
    if not users:
        # Return default user if none exist
        return [{
            "id": "default-user",
            "email": "user@example.com",
            "name": "Default User",
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        }]
    return users


# ----- GENERIC DATA STORAGE (for any other data) -----

@api_router.post("/data/{collection_name}")
async def save_data(collection_name: str, data: Dict[str, Any]):
    """Save arbitrary data to a collection"""
    if 'id' not in data:
        data['id'] = str(uuid.uuid4())
    
    collection = db[collection_name]
    await collection.update_one(
        {"id": data['id']},
        {"$set": data},
        upsert=True
    )
    return data


@api_router.get("/data/{collection_name}")
async def get_data(collection_name: str, project_id: Optional[str] = None):
    """Get data from a collection"""
    collection = db[collection_name]
    query = {"project_id": project_id} if project_id else {}
    data = await collection.find(query, {"_id": 0}).to_list(1000)
    return data


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
