import base64
import io
import os
import re
import time
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any, Dict, List, Optional

import requests
from dotenv import load_dotenv
from sqlalchemy.orm import Session

from ..config import settings
from ..models import CropRecord, Farm, User
from .weather_service import weather_service


SARVAM_LANG_MAP = {
    "hi": "hi-IN",
    "en": "en-IN",
    "gu": "gu-IN",
    "pa": "pa-IN",
    "mr": "mr-IN",
    "ta": "ta-IN",
    "te": "te-IN",
    "bn": "bn-IN",
    "kn": "kn-IN",
    "ml": "ml-IN",
    "or": "od-IN",
}


BULBUL_V3_SPEAKERS = {
    "shubh", "aditya", "ritu", "ashutosh", "priya", "neha", "rahul", "pooja",
    "rohan", "simran", "kavya", "amit", "dev", "ishita", "shreya", "ratan",
    "varun", "manan", "sumit", "roopa", "kabir", "aayan", "advait", "amelia", "sophia"
}


class VoiceAssistantService:
    """
    Multilingual Indian Voice Service powered by Sarvam AI (Bulbul TTS & Saarika STT)
    and Google Gemini API (Agronomic Reasoning & Multimodal Audio Understanding).
    """

    def __init__(self):
        self.sarvam_base_url = "https://api.sarvam.ai"

    def _is_valid_key(self, val: Optional[str]) -> bool:
        if not val:
            return False
        v = val.strip()
        if len(v) < 10:
            return False
        lowered = v.lower()
        return not any(p in lowered for p in ("your_", "placeholder"))

    def _ensure_env_loaded(self) -> None:
        """Lazily loads backend/.env and repo root .env if API keys are missing from process env."""
        if not os.getenv("SARVAM_API_KEY") or not (os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")):
            services_dir = Path(__file__).resolve().parent
            backend_dir = services_dir.parent.parent
            root_dir = backend_dir.parent
            load_dotenv(backend_dir / ".env", override=False)
            load_dotenv(root_dir / ".env", override=False)

    def _resolve_sarvam_key(self, override_key: Optional[str] = None) -> Optional[str]:
        if self._is_valid_key(override_key):
            return override_key.strip()
        self._ensure_env_loaded()
        candidate = os.getenv("SARVAM_API_KEY") or settings.SARVAM_API_KEY
        return candidate.strip() if self._is_valid_key(candidate) else None

    def _resolve_gemini_key(self, override_key: Optional[str] = None) -> Optional[str]:
        if self._is_valid_key(override_key):
            return override_key.strip()
        self._ensure_env_loaded()
        candidate = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or settings.GEMINI_API_KEY
        return candidate.strip() if self._is_valid_key(candidate) else None

    def get_config(self) -> Dict[str, Any]:
        """Returns safe provider readiness status without exposing secret keys."""
        gemini_key = self._resolve_gemini_key()
        sarvam_key = self._resolve_sarvam_key()

        has_gemini = self._is_valid_key(gemini_key)
        has_sarvam = self._is_valid_key(sarvam_key)

        return {
            "has_gemini": has_gemini,
            "has_sarvam": has_sarvam,
            "voice_provider": "sarvam_ai" if has_sarvam else "browser_neural",
            "ai_provider": "gemini" if has_gemini else ("sarvam_m" if has_sarvam else "icar_hybrid"),
            "default_speaker": settings.SARVAM_VOICE_SPEAKER or "shubh",
            "multilingual_supported": True,
            "languages": [
                {"code": "hi", "bcp47": "hi-IN", "name": "Hindi (हिंदी)"},
                {"code": "en", "bcp47": "en-IN", "name": "English (Indian)"},
                {"code": "gu", "bcp47": "gu-IN", "name": "Gujarati (ગુજરાતી)"},
                {"code": "pa", "bcp47": "pa-IN", "name": "Punjabi (ਪੰਜਾਬੀ)"},
                {"code": "mr", "bcp47": "mr-IN", "name": "Marathi (मराठी)"},
                {"code": "ta", "bcp47": "ta-IN", "name": "Tamil (தமிழ்)"},
                {"code": "te", "bcp47": "te-IN", "name": "Telugu (తెలుగు)"},
                {"code": "bn", "bcp47": "bn-IN", "name": "Bengali (বাংলা)"},
                {"code": "kn", "bcp47": "kn-IN", "name": "Kannada (ಕನ್ನಡ)"},
            ],
        }

    def get_farmer_context(
        self,
        db: Session,
        user: Optional[User],
        location_name: Optional[str] = None,
        lat: Optional[float] = None,
        lon: Optional[float] = None,
    ) -> Dict[str, Any]:
        """Builds live agricultural & weather telemetry context for Voice Copilot."""
        farmer_name = user.name if user else "Ramesh Patel"
        user_id = user.id if user else 1

        farms = db.query(Farm).filter(Farm.owner_id == user_id).all() if user else []
        farm_ids = [f.id for f in farms]
        crops = db.query(CropRecord).filter(CropRecord.farm_id.in_(farm_ids)).all() if farm_ids else []

        farm_loc = location_name or (farms[0].location if farms else "Meerut, Uttar Pradesh")
        farm_soil = farms[0].soil_type if farms else "Alluvial Loam"
        farm_area = sum(f.area for f in farms) if farms else 18.5

        active_crop_names = [f"{c.crop_name} ({c.growth_stage})" for c in crops if c.status == "ACTIVE"]
        if not active_crop_names:
            active_crop_names = ["Seasonal Regional Crops"]

        resolved_lat = lat if lat is not None else 28.9845
        resolved_lon = lon if lon is not None else 77.7064
        weather_info = weather_service.get_weather(lat=resolved_lat, lon=resolved_lon, location_name=farm_loc)

        return {
            "farmer_name": farmer_name,
            "location": farm_loc,
            "latitude": resolved_lat,
            "longitude": resolved_lon,
            "soil_type": farm_soil,
            "total_area_acres": farm_area,
            "standing_crops": active_crop_names,
            "current_temperature": weather_info.get("temperature", 26.5),
            "current_humidity": weather_info.get("humidity", 65.0),
            "weather_condition": weather_info.get("condition", "Clear"),
            "dynamic_variables": {
                "farmer_name": farmer_name,
                "location": farm_loc,
                "primary_crops": ", ".join(active_crop_names[:2]),
                "temperature": f"{weather_info.get('temperature', 26.5)}°C",
                "soil_type": farm_soil,
            },
        }

    def _post_with_retry(self, url: str, attempts: int = 2, **kwargs) -> requests.Response:
        """Executes HTTP POST with a brief retry on transient DNS, socket, or rate-limit failures."""
        last_exc: Optional[Exception] = None
        last_resp: Optional[requests.Response] = None
        for attempt in range(attempts):
            try:
                resp = requests.post(url, **kwargs)
                last_resp = resp
                if resp.status_code in (429, 502, 503, 504) and attempt + 1 < attempts:
                    time.sleep(0.45)
                    continue
                return resp
            except (requests.exceptions.ConnectionError, requests.exceptions.Timeout) as exc:
                last_exc = exc
                if attempt + 1 < attempts:
                    time.sleep(0.35)
        if last_resp is not None:
            return last_resp
        raise last_exc

    def _clean_text_for_speech(self, text: str) -> str:
        """Converts Markdown-formatted AI responses into clean, natural spoken prose."""
        cleaned = text or ""
        cleaned = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", cleaned)
        cleaned = re.sub(r"https?://\S+", "", cleaned)
        cleaned = re.sub(r"[|]+", ", ", cleaned)
        cleaned = re.sub(r"[*#`_~•]+", " ", cleaned)
        cleaned = re.sub(r"\s*\n+\s*", ". ", cleaned)
        cleaned = re.sub(r"\.\s*\.", ".", cleaned)
        return " ".join(cleaned.split()).strip()

    def _split_text_chunks(self, text: str, max_chars: int = 440) -> List[str]:
        """Splits long responses on sentence or word boundaries so no text is truncated."""
        if not text:
            return []
        if len(text) <= max_chars:
            return [text]

        sentences = [s.strip() for s in re.split(r"(?<=[.।!?])\s+", text) if s.strip()]
        chunks: List[str] = []
        current = ""

        for sentence in sentences:
            if len(sentence) > max_chars:
                if current:
                    chunks.append(current)
                    current = ""
                remaining = sentence
                while len(remaining) > max_chars:
                    cut = remaining[:max_chars]
                    split_at = max(cut.rfind(", "), cut.rfind("; "), cut.rfind(" "))
                    if split_at < max_chars // 3:
                        split_at = max_chars
                    chunks.append(remaining[:split_at].strip())
                    remaining = remaining[split_at:].strip()
                if remaining:
                    current = remaining
            elif not current:
                current = sentence
            elif len(current) + 1 + len(sentence) <= max_chars:
                current = f"{current} {sentence}"
            else:
                chunks.append(current)
                current = sentence

        if current:
            chunks.append(current)
        return [c for c in chunks if c]

    def _stitch_wav_chunks(self, wav_chunks: List[bytes]) -> bytes:
        """Concatenates PCM WAV chunks seamlessly with brief pauses between sentences."""
        if len(wav_chunks) == 1:
            return wav_chunks[0]

        out_buf = io.BytesIO()
        base_params = None
        pause_frames = b""

        with wave.open(out_buf, "wb") as out_wav:
            for idx, wav_bytes in enumerate(wav_chunks):
                with wave.open(io.BytesIO(wav_bytes), "rb") as in_wav:
                    params = in_wav.getparams()
                    frames = in_wav.readframes(in_wav.getnframes())
                    if base_params is None:
                        base_params = params
                        out_wav.setnchannels(params.nchannels)
                        out_wav.setsampwidth(params.sampwidth)
                        out_wav.setframerate(params.framerate)
                        pause_samples = int(params.framerate * 0.08)
                        pause_frames = b"\x00" * (pause_samples * params.nchannels * params.sampwidth)
                    if idx > 0 and pause_frames:
                        out_wav.writeframes(pause_frames)
                    if (
                        params.nchannels == base_params.nchannels
                        and params.sampwidth == base_params.sampwidth
                        and params.framerate == base_params.framerate
                    ):
                        out_wav.writeframes(frames)
        return out_buf.getvalue()

    def text_to_speech(
        self,
        text: str,
        language: str = "hi",
        speaker: Optional[str] = None,
        sarvam_api_key: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Synthesizes complete natural Indian speech using Sarvam AI Bulbul v3 TTS.
        Chunks long responses cleanly and stitches WAV audio so full AI answers are read aloud.
        """
        api_key = self._resolve_sarvam_key(sarvam_api_key)
        if not self._is_valid_key(api_key):
            return {
                "success": False,
                "requires_setup": True,
                "error": "SARVAM_API_KEY not configured. Using browser speech synthesis.",
            }

        has_devanagari = bool(re.search(r"[\u0900-\u097F]", text or ""))
        if has_devanagari:
            target_lang = "hi-IN"
        elif language in ("hi", "en"):
            target_lang = "en-IN"
        else:
            target_lang = SARVAM_LANG_MAP.get(language, language if "-" in language else "en-IN")

        requested_speaker = (speaker or settings.SARVAM_VOICE_SPEAKER or "shubh").strip().lower()
        chosen_speaker = requested_speaker if requested_speaker in BULBUL_V3_SPEAKERS else "shubh"

        raw_clean = self._clean_text_for_speech(text)
        if not raw_clean:
            return {"success": False, "error": "Empty text"}

        chunks = self._split_text_chunks(raw_clean, max_chars=440)

        def synthesize_chunk(chunk_text: str) -> bytes:
            resp = self._post_with_retry(
                f"{self.sarvam_base_url}/text-to-speech",
                headers={
                    "api-subscription-key": api_key,
                    "Content-Type": "application/json",
                },
                json={
                    "inputs": [chunk_text],
                    "target_language_code": target_lang,
                    "speaker": chosen_speaker,
                    "pace": 1.0,
                    "speech_sample_rate": 22050,
                    "enable_preprocessing": True,
                    "model": "bulbul:v3",
                },
                timeout=15,
            )
            if resp.status_code != 200:
                raise RuntimeError(f"Sarvam TTS HTTP {resp.status_code}: {resp.text[:200]}")
            audios = resp.json().get("audios", [])
            if not audios:
                raise RuntimeError("Sarvam TTS returned empty audio payload.")
            return base64.b64decode(audios[0])

        try:
            if len(chunks) == 1:
                wav_list = [synthesize_chunk(chunks[0])]
            else:
                with ThreadPoolExecutor(max_workers=min(3, len(chunks))) as executor:
                    wav_list = list(executor.map(synthesize_chunk, chunks))

            combined_wav = self._stitch_wav_chunks(wav_list)
            combined_b64 = base64.b64encode(combined_wav).decode("utf-8")
            return {
                "success": True,
                "provider": "sarvam_ai",
                "audio_base64": f"data:audio/wav;base64,{combined_b64}",
                "format": "wav",
                "language_code": target_lang,
                "speaker": chosen_speaker,
                "chunks_count": len(chunks),
            }
        except RuntimeError as err:
            return {"success": False, "error": str(err)}
        except Exception as e:
            print(f"Sarvam TTS error: {e}")
            return {"success": False, "network_error": True, "error": "Sarvam TTS temporarily unreachable."}

    def speech_to_text(
        self,
        audio_bytes: bytes,
        filename: str = "recording.webm",
        content_type: str = "audio/webm",
        language: str = "hi",
        sarvam_api_key: Optional[str] = None,
        gemini_api_key: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Transcribes farmer voice audio using Sarvam AI Saarika STT first,
        or Google Gemini multimodal audio understanding if Gemini key is available.
        """
        s_key = self._resolve_sarvam_key(sarvam_api_key)
        g_key = self._resolve_gemini_key(gemini_api_key)

        if not self._is_valid_key(s_key) and not self._is_valid_key(g_key):
            return {
                "success": False,
                "requires_setup": True,
                "error": "Neither SARVAM_API_KEY nor GEMINI_API_KEY is configured for server-side audio transcription.",
            }

        if not audio_bytes:
            return {
                "success": False,
                "requires_setup": False,
                "empty_transcript": True,
                "error": "No audio was captured. Please hold or tap the mic and speak clearly.",
            }

        target_lang = SARVAM_LANG_MAP.get(language, "hi-IN")
        saw_empty_transcript = False
        network_error = False
        last_error: Optional[str] = None

        # 1. Try Sarvam Saaras v3 STT (use 'unknown' for hi/en so mixed/Hindi/English auto-detects accurately)
        stt_lang = "unknown" if language in ("hi", "en", "auto", None, "") else target_lang
        if self._is_valid_key(s_key):
            try:
                resp = self._post_with_retry(
                    f"{self.sarvam_base_url}/speech-to-text",
                    headers={"api-subscription-key": s_key},
                    files={"file": (filename, audio_bytes, content_type)},
                    data={"model": "saaras:v3", "language_code": stt_lang},
                    timeout=15,
                )
                if resp.status_code == 200:
                    data = resp.json()
                    transcript = (data.get("transcript") or "").strip()
                    if transcript:
                        return {
                            "success": True,
                            "provider": "sarvam_ai",
                            "transcript": transcript,
                            "language_code": data.get("language_code"),
                        }
                    saw_empty_transcript = True
                else:
                    last_error = f"Sarvam STT HTTP {resp.status_code}: {resp.text[:160]}"
                    print(last_error)
            except Exception as e:
                network_error = True
                last_error = f"Sarvam STT connection error: {e}"
                print(f"Sarvam STT notice: {e}")

        # 2. Fallback to Gemini Audio Transcription (AI Studio keys only; AQ. Express keys require Vertex IAM)
        if self._is_valid_key(g_key):
            try:
                audio_b64 = base64.b64encode(audio_bytes).decode("utf-8")
                mime = content_type.split(";")[0] if content_type else "audio/webm"
                resp = self._post_with_retry(
                    f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={g_key}",
                    json={
                        "contents": [
                            {
                                "parts": [
                                    {"text": "Transcribe the exact spoken agricultural question accurately in its spoken language (Hindi/English/regional). Return only the transcript text."},
                                    {"inline_data": {"mime_type": mime, "data": audio_b64}},
                                ]
                            }
                        ]
                    },
                    timeout=15,
                )
                if resp.status_code == 200:
                    candidates = resp.json().get("candidates", [])
                    if candidates:
                        parts = candidates[0].get("content", {}).get("parts", [])
                        transcript = "".join(p.get("text", "") for p in parts).strip()
                        if transcript:
                            return {"success": True, "provider": "gemini", "transcript": transcript}
                        saw_empty_transcript = True
                elif not saw_empty_transcript and not last_error:
                    last_error = f"Gemini STT HTTP {resp.status_code}: {resp.text[:160]}"
            except Exception as e:
                if not saw_empty_transcript and not last_error:
                    network_error = True
                    last_error = f"Gemini STT connection error: {e}"
                print(f"Gemini STT notice: {e}")

        if saw_empty_transcript:
            return {
                "success": False,
                "requires_setup": False,
                "empty_transcript": True,
                "error": "No speech was detected in the recording. Please speak clearly into the microphone and try again.",
            }

        if network_error:
            return {
                "success": False,
                "requires_setup": False,
                "network_error": True,
                "error": "Could not reach Sarvam AI speech server (DNS/network timeout). Check internet connection or use browser speech/text.",
            }

        return {
            "success": False,
            "requires_setup": False,
            "network_error": False,
            "error": last_error or "Audio transcription failed. Please try again or type your question.",
        }


voice_service = VoiceAssistantService()
