import json
from typing import Optional
from fastapi import APIRouter, Depends, UploadFile, File, Form
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import ChatConversation, ChatMessage, User
from ..schemas import ChatQueryRequest, ChatQueryResponse, TranslateBatchRequest, TranslateBatchResponse
from ..services.rag_assistant import rag_service
from ..services.voice_service import voice_service
from ..auth import get_current_user, get_optional_current_user

router = APIRouter(prefix="/assistant", tags=["AI Farmer Assistant (RAG)"])

@router.post("/chat", response_model=ChatQueryResponse)
def chat_with_assistant(
    req: ChatQueryRequest,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    # Retrieve or create conversation if authenticated
    conv = None
    if current_user and req.conversation_id:
        conv = db.query(ChatConversation).filter(
            ChatConversation.id == req.conversation_id,
            ChatConversation.user_id == current_user.id
        ).first()

    if current_user and not conv:
        conv = ChatConversation(
            user_id=current_user.id,
            title=req.message[:50] + ("..." if len(req.message) > 50 else "")
        )
        db.add(conv)
        db.commit()
        db.refresh(conv)

    # Save user message if conversation exists
    if conv:
        user_msg = ChatMessage(
            conversation_id=conv.id,
            sender_role="user",
            content=req.message
        )
        db.add(user_msg)

    # Extract user, farm, and crop context to personalize RAG response
    farmer_context = None
    if current_user:
        from ..models import Farm, CropRecord
        farms = db.query(Farm).filter(Farm.owner_id == current_user.id).all()
        farm_names = [f"{f.farm_name} ({f.area} {f.area_unit}, Soil: {f.soil_type}, Loc: {f.location})" for f in farms]
        farm_ids = [f.id for f in farms]
        crops = db.query(CropRecord).filter(CropRecord.farm_id.in_(farm_ids)).all() if farm_ids else []
        crop_names = [f"{c.crop_name} (Variety: {c.crop_variety or 'Standard'}, Stage: {c.growth_stage}, Season: {c.season})" for c in crops]
        farmer_context = f"Farmer: {current_user.name}. Farms: {'; '.join(farm_names)}. Active Crops: {'; '.join(crop_names)}."
    elif req.active_crops:
        farmer_context = f"Active Crops: {', '.join(req.active_crops)}."

    # Build recent conversation history for follow-up context
    conv_history = list(req.history or [])
    if conv and not conv_history:
        recent_msgs = db.query(ChatMessage).filter(
            ChatMessage.conversation_id == conv.id
        ).order_by(ChatMessage.created_at.desc()).limit(6).all()
        conv_history = [
            {"sender_role": m.sender_role, "content": m.content}
            for m in reversed(recent_msgs)
            if m.content != req.message
        ]

    # RAG Search and generate with full farmer, location, language & history context
    rag_result = rag_service.search_and_generate(
        req.message,
        farmer_context=farmer_context,
        location_name=req.location,
        latitude=req.latitude,
        longitude=req.longitude,
        language=req.language,
        history=conv_history,
        llm_provider=req.llm_provider,
        llm_api_key=req.llm_api_key,
    )

    # Save assistant message with sources if conversation exists
    if conv:
        assistant_msg = ChatMessage(
            conversation_id=conv.id,
            sender_role="assistant",
            content=rag_result["response"],
            sources_json=json.dumps(rag_result["sources"])
        )
        db.add(assistant_msg)
        db.commit()

    return {
        "conversation_id": conv.id if conv else None,
        "response": rag_result["response"],
        "sources": rag_result["sources"],
        "disclaimer": rag_result["disclaimer"]
    }

@router.get("/status")
def get_assistant_status():
    """Returns whether a live Generative LLM (Gemini/Groq/OpenAI/OpenRouter/Ollama) is active."""
    return rag_service.get_llm_status()

@router.get("/conversations")
def get_user_conversations(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    convs = db.query(ChatConversation).filter(
        ChatConversation.user_id == current_user.id
    ).order_by(ChatConversation.created_at.desc()).limit(15).all()

    return [{"id": c.id, "title": c.title, "created_at": c.created_at.isoformat()} for c in convs]

@router.get("/conversations/{conversation_id}")
def get_conversation_messages(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    messages = db.query(ChatMessage).join(ChatConversation).filter(
        ChatConversation.id == conversation_id,
        ChatConversation.user_id == current_user.id
    ).order_by(ChatMessage.created_at.asc()).all()

    return [
        {
            "id": m.id,
            "sender_role": m.sender_role,
            "content": m.content,
            "sources": json.loads(m.sources_json) if m.sources_json else [],
            "created_at": m.created_at.isoformat()
        }
        for m in messages
    ]

@router.delete("/conversations/{conversation_id}")
def delete_user_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    conv = db.query(ChatConversation).filter(
        ChatConversation.id == conversation_id,
        ChatConversation.user_id == current_user.id
    ).first()
    if conv:
        db.query(ChatMessage).filter(ChatMessage.conversation_id == conv.id).delete()
        db.delete(conv)
        db.commit()
    return {"success": True}

@router.delete("/conversations")
def clear_all_user_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    convs = db.query(ChatConversation).filter(ChatConversation.user_id == current_user.id).all()
    conv_ids = [c.id for c in convs]
    if conv_ids:
        db.query(ChatMessage).filter(ChatMessage.conversation_id.in_(conv_ids)).delete(synchronize_session=False)
        db.query(ChatConversation).filter(ChatConversation.user_id == current_user.id).delete(synchronize_session=False)
        db.commit()
    return {"success": True}

# --- Gemini & Sarvam AI Multilingual Voice Assistant Endpoints ---

@router.get("/voice/config")
def get_voice_config():
    """Returns safe readiness status for Gemini AI and Sarvam AI Voice services."""
    return voice_service.get_config()


@router.get("/voice/context")
def get_voice_farmer_context(
    location: Optional[str] = "Meerut, Uttar Pradesh",
    lat: Optional[float] = None,
    lon: Optional[float] = None,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    """Synchronizes live weather, standing crops, and farm telemetry for Voice Copilot."""
    return voice_service.get_farmer_context(
        db=db, user=current_user, location_name=location, lat=lat, lon=lon
    )


@router.post("/voice/tts")
def synthesize_voice_speech(payload: dict):
    """Synthesizes natural Indian speech using Sarvam AI Bulbul TTS."""
    text = payload.get("text", "")
    language = payload.get("language", "hi")
    speaker = payload.get("speaker")
    sarvam_api_key = payload.get("sarvam_api_key")
    if not text:
        return {"success": False, "error": "No text provided"}
    return voice_service.text_to_speech(
        text=text, language=language, speaker=speaker, sarvam_api_key=sarvam_api_key
    )


@router.post("/voice/stt")
async def transcribe_voice_audio(
    file: UploadFile = File(...),
    language: str = Form("hi"),
    sarvam_api_key: Optional[str] = Form(None),
    gemini_api_key: Optional[str] = Form(None),
):
    """Transcribes farmer voice audio via Sarvam AI Saarika STT or Google Gemini Audio."""
    audio_bytes = await file.read()
    if not audio_bytes:
        return {"success": False, "error": "Empty audio file"}
    return voice_service.speech_to_text(
        audio_bytes=audio_bytes,
        filename=file.filename or "recording.webm",
        content_type=file.content_type or "audio/webm",
        language=language,
        sarvam_api_key=sarvam_api_key,
        gemini_api_key=gemini_api_key,
    )


@router.post("/translate", response_model=TranslateBatchResponse)
def translate_ui_batch(req: TranslateBatchRequest):
    """Batch-translates dynamic UI strings into the user's selected regional language."""
    return rag_service.translate_batch(
        texts=req.texts,
        target_lang=req.target_lang,
        target_lang_name=req.target_lang_name,
    )

