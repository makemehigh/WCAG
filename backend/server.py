from fastapi import FastAPI, APIRouter, UploadFile, File, HTTPException
from fastapi.responses import Response
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import base64
from io import BytesIO
from PIL import Image
from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent
from emergentintegrations.llm.openai import OpenAITextToSpeech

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

# LLM API Key
LLM_API_KEY = os.getenv("EMERGENT_LLM_KEY", "")

# Define Models
class ScanCreate(BaseModel):
    image_base64: str
    settings: Optional[dict] = {}

class Scan(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    extracted_text: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    settings: dict = {}

class TextToSpeechRequest(BaseModel):
    text: str
    voice: str = "alloy"
    speed: float = 1.0

class SimplifyRequest(BaseModel):
    text: str

class SettingsModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    font_size: str = "base"  # base, lg, xl
    high_contrast: bool = False
    color_blind_mode: Optional[str] = None  # protanopia, deuteranopia, tritanopia, achromatopsia
    tts_voice: str = "alloy"  # alloy, echo, fable, onyx, nova, shimmer
    tts_speed: float = 1.0  # 0.25 - 4.0
    dyslexia_mode: bool = False

class SettingsCreate(BaseModel):
    font_size: str = "base"
    high_contrast: bool = False
    color_blind_mode: Optional[str] = None
    tts_voice: str = "alloy"
    tts_speed: float = 1.0
    dyslexia_mode: bool = False

# Routes
@api_router.get("/")
async def root():
    return {"message": "AccessLens API"}

@api_router.post("/scan", response_model=Scan)
async def create_scan(scan_input: ScanCreate):
    # Validate base64 image
    if not scan_input.image_base64:
        raise HTTPException(status_code=400, detail="Image is required")
    
    try:
        
        # Create LLM chat instance
        chat = LlmChat(
            api_key=LLM_API_KEY,
            session_id=str(uuid.uuid4()),
            system_message="You are an OCR assistant. Extract ALL visible text from images with high accuracy. Preserve formatting, line breaks, and structure. If no text is found, respond with 'No text detected.'"
        )
        chat.with_model("openai", "gpt-5.2")
        
        # Create image content from base64
        image_content = ImageContent(image_base64=scan_input.image_base64)
        
        # Create user message with image
        user_message = UserMessage(
            text="Please extract and return all text visible in this image. Maintain the original formatting and structure.",
            file_contents=[image_content]
        )
        
        # Get text extraction
        extracted_text = await chat.send_message(user_message)
        
        # Create scan object
        scan_obj = Scan(
            extracted_text=extracted_text,
            settings=scan_input.settings or {}
        )
        
        # Save to database
        doc = scan_obj.model_dump()
        doc['timestamp'] = doc['timestamp'].isoformat()
        await db.scans.insert_one(doc)
        
        return scan_obj
        
    except Exception as e:
        logging.error(f"Error in scan: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to process image: {str(e)}")

@api_router.post("/text-to-speech")
async def text_to_speech(request: TextToSpeechRequest):
    # Validate text
    if not request.text:
        raise HTTPException(status_code=400, detail="Text is required")
    
    # Limit text length
    if len(request.text) > 4096:
        raise HTTPException(status_code=400, detail="Text too long (max 4096 characters)")
    
    # Validate voice
    allowed_voices = {"alloy", "echo", "fable", "onyx", "nova", "shimmer"}
    if request.voice not in allowed_voices:
        raise HTTPException(status_code=400, detail=f"Invalid voice. Must be one of: {sorted(allowed_voices)}")
    
    # Validate speed
    if not (0.25 <= request.speed <= 4.0):
        raise HTTPException(status_code=400, detail="Speed must be between 0.25 and 4.0")
    
    try:
        
        # Initialize TTS
        tts = OpenAITextToSpeech(api_key=LLM_API_KEY)
        
        # Generate speech
        audio_bytes = await tts.generate_speech(
            text=request.text,
            model="tts-1",
            voice=request.voice,
            speed=request.speed
        )
        
        # Return audio as response
        return Response(content=audio_bytes, media_type="audio/mpeg")
        
    except Exception as e:
        logging.error(f"Error in TTS: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate speech: {str(e)}")

@api_router.get("/scans", response_model=List[Scan])
async def get_scans():
    try:
        scans = await db.scans.find({}, {"_id": 0}).sort("timestamp", -1).limit(50).to_list(50)
        
        # Convert ISO string timestamps back to datetime
        for scan in scans:
            if isinstance(scan['timestamp'], str):
                scan['timestamp'] = datetime.fromisoformat(scan['timestamp'])
        
        return scans
    except Exception as e:
        logging.error(f"Error getting scans: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve scans")

@api_router.delete("/scans/{scan_id}")
async def delete_scan(scan_id: str):
    try:
        result = await db.scans.delete_one({"id": scan_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Scan not found")
        return {"message": "Scan deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error deleting scan: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete scan")

@api_router.post("/simplify")
async def simplify_text(request: SimplifyRequest):
    if not request.text or not request.text.strip():
        raise HTTPException(status_code=400, detail="Text is required")
    if len(request.text) > 8000:
        raise HTTPException(status_code=400, detail="Text too long (max 8000 characters)")

    try:
        chat = LlmChat(
            api_key=LLM_API_KEY,
            session_id=str(uuid.uuid4()),
            system_message=(
                "You are a plain-language assistant for users with cognitive or reading difficulties (dyslexia, low literacy). "
                "Rewrite the given text in simple, clear English. "
                "Use short sentences (under 15 words). Use common words. Keep ALL essential information "
                "(numbers, dosages, warnings, instructions, dates, names). "
                "Use bullet points when there is a list. Do not add commentary — return ONLY the rewritten text."
            ),
        )
        chat.with_model("openai", "gpt-5.2")
        user_message = UserMessage(text=request.text)
        simplified = await chat.send_message(user_message)
        return {"simplified_text": simplified.strip() if isinstance(simplified, str) else str(simplified)}
    except Exception as e:
        logging.error(f"Error simplifying text: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to simplify text")

@api_router.post("/settings", response_model=SettingsModel)
async def save_settings(settings_input: SettingsCreate):
    try:
        settings_obj = SettingsModel(**settings_input.model_dump())
        
        doc = settings_obj.model_dump()
        
        # Upsert settings (replace existing or create new)
        await db.settings.delete_many({})  # Simple approach: one settings doc
        await db.settings.insert_one(doc)
        
        return settings_obj
    except Exception as e:
        logging.error(f"Error saving settings: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to save settings")

@api_router.get("/settings")
async def get_settings():
    try:
        settings = await db.settings.find_one({}, {"_id": 0})
        if not settings:
            # Return default settings
            return {
                "id": str(uuid.uuid4()),
                "font_size": "base",
                "high_contrast": False,
                "color_blind_mode": None,
                "tts_voice": "alloy",
                "tts_speed": 1.0,
                "dyslexia_mode": False
            }
        # Backfill missing fields for older settings docs
        settings.setdefault("tts_voice", "alloy")
        settings.setdefault("tts_speed", 1.0)
        settings.setdefault("dyslexia_mode", False)
        return settings
    except Exception as e:
        logging.error(f"Error getting settings: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to retrieve settings")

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