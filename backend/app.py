from fastapi import FastAPI, UploadFile, File, HTTPException, Query, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from sqlalchemy import create_engine, Column, Integer, String, DateTime, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import os
import aiofiles
import json
from pathlib import Path

# Database setup
DB_DIR = Path("/app/db") if Path("/app").exists() else Path(__file__).parent.parent / "db"
DB_DIR.mkdir(parents=True, exist_ok=True)
DATABASE_URL = f"sqlite:///{DB_DIR}/promptdb.sqlite"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Database Models
class Prompt(Base):
    __tablename__ = "prompts"
    
    id = Column(Integer, primary_key=True, index=True)
    role = Column(String, nullable=False)
    task = Column(String, nullable=False)
    input_text = Column(String, nullable=False)
    output_format = Column(String, nullable=False)
    tone = Column(String, nullable=False)
    keywords_used = Column(JSON, default=list)
    uploaded_files = Column(JSON, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# Create tables
Base.metadata.create_all(bind=engine)

# Pydantic Models
class PromptCreate(BaseModel):
    role: str
    task: str
    input_text: str
    output_format: str
    tone: str
    keywords_used: List[str] = []
    uploaded_files: List[str] = []

class PromptResponse(BaseModel):
    id: int
    role: str
    task: str
    input_text: str
    output_format: str
    tone: str
    keywords_used: List[str]
    uploaded_files: List[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# FastAPI app
app = FastAPI(title="Prompt Builder API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Create uploads directory structure
DATA_DIR = Path("/app/data") if Path("/app").exists() else Path(__file__).parent.parent / "data"
UPLOAD_DIR = DATA_DIR / "uploads"
OUTPUT_DIR = DATA_DIR / "outputs"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

@app.get("/")
async def root():
    return {"message": "Prompt Builder API"}

@app.post("/api/prompts", response_model=PromptResponse)
async def create_prompt(prompt: PromptCreate, db: Session = Depends(get_db)):
    """Create a new prompt"""
    db_prompt = Prompt(
        role=prompt.role,
        task=prompt.task,
        input_text=prompt.input_text,
        output_format=prompt.output_format,
        tone=prompt.tone,
        keywords_used=prompt.keywords_used,
        uploaded_files=prompt.uploaded_files
    )
    db.add(db_prompt)
    db.commit()
    db.refresh(db_prompt)
    return db_prompt

@app.get("/api/prompts", response_model=List[PromptResponse])
async def get_prompts(
    search: Optional[str] = Query(None, description="Search term"),
    db: Session = Depends(get_db)
):
    """Get all prompts, optionally filtered by search term"""
    query = db.query(Prompt)
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Prompt.role.like(search_term)) |
            (Prompt.task.like(search_term)) |
            (Prompt.input_text.like(search_term)) |
            (Prompt.output_format.like(search_term)) |
            (Prompt.tone.like(search_term))
        )
    prompts = query.order_by(Prompt.created_at.desc()).all()
    return prompts

@app.get("/api/prompts/{prompt_id}", response_model=PromptResponse)
async def get_prompt(prompt_id: int, db: Session = Depends(get_db)):
    """Get a specific prompt by ID"""
    prompt = db.query(Prompt).filter(Prompt.id == prompt_id).first()
    if not prompt:
        raise HTTPException(status_code=404, detail="Prompt not found")
    return prompt

@app.delete("/api/prompts/{prompt_id}")
async def delete_prompt(prompt_id: int, db: Session = Depends(get_db)):
    """Delete a prompt by ID"""
    prompt = db.query(Prompt).filter(Prompt.id == prompt_id).first()
    if not prompt:
        raise HTTPException(status_code=404, detail="Prompt not found")
    db.delete(prompt)
    db.commit()
    return {"message": "Prompt deleted successfully"}

@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    """Upload a file (PDF, image, etc.)"""
    # Create date-based directory
    today = datetime.now().strftime("%Y-%m-%d")
    upload_path = UPLOAD_DIR / today
    upload_path.mkdir(parents=True, exist_ok=True)
    
    # Validate file type
    allowed_extensions = {'.pdf', '.png', '.jpg', '.jpeg', '.gif', '.webp'}
    file_ext = Path(file.filename).suffix.lower()
    if file_ext not in allowed_extensions:
        raise HTTPException(status_code=400, detail="File type not allowed")
    
    # Save file
    file_path = upload_path / file.filename
    async with aiofiles.open(file_path, 'wb') as f:
        content = await file.read()
        await f.write(content)
    
    # Return relative path for storage in database
    relative_path = f"uploads/{today}/{file.filename}"
    return {"filename": file.filename, "path": relative_path, "url": f"/api/files/{relative_path}"}

@app.get("/api/files/{file_path:path}")
async def get_file(file_path: str):
    """Serve uploaded files"""
    full_path = DATA_DIR / file_path
    if not full_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(full_path)

@app.post("/api/prompts/combine")
async def combine_prompt(prompt: PromptCreate):
    """Combine all inputs into a structured JSON object"""
    combined = {
        "ROLE": prompt.role,
        "TASK": prompt.task,
        "INPUT": prompt.input_text,
        "OUTPUT FORMAT": prompt.output_format,
        "TONE/STYLE": prompt.tone,
        "keywords_used": prompt.keywords_used,
        "uploaded_files": prompt.uploaded_files,
        "timestamp": datetime.utcnow().isoformat()
    }
    return combined

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

