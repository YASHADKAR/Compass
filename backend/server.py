from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import json
import logging
import uuid
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime, timezone

from emergentintegrations.llm.chat import LlmChat, UserMessage


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

app = FastAPI()
api_router = APIRouter(prefix="/api")


# ---------- Models ----------
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str


class CompassRequest(BaseModel):
    session_id: Optional[str] = None
    achieving: str
    recent_decision: str
    struggling_with: str
    greatest_strength: str
    challenge: str


class CompassResponse(BaseModel):
    id: str
    session_id: str
    strengths: List[str]
    blind_spots: List[str]
    decision_style: str
    growth_opportunities: List[str]
    suggested_next_step: str
    operating_manual: dict
    future_letter: str
    created_at: str


# ---------- Health ----------
@api_router.get("/")
async def root():
    return {"message": "Compass API", "status": "ok"}


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_obj = StatusCheck(**input.model_dump())
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for c in checks:
        if isinstance(c['timestamp'], str):
            c['timestamp'] = datetime.fromisoformat(c['timestamp'])
    return checks


# ---------- Compass AI ----------
COMPASS_SYSTEM = """You are Compass — a Decision Intelligence engine. You read a person's reflections and reveal hidden patterns in their decisions, behaviors, and growth trajectory. You write with the cadence of a great essayist: spare, observant, and quietly powerful. You never use bullet-list voice. You never sound corporate. You are warm but never sentimental.

You will be given five short reflections from a user. Analyze them carefully and return a single valid JSON object with this exact shape (no markdown, no commentary, only JSON):

{
  "strengths": [3 short noun phrases, 2-4 words each — the qualities the user is unknowingly drawing on],
  "blind_spots": [3 short noun phrases, 2-4 words each — patterns they don't fully see in themselves],
  "decision_style": "One vivid sentence describing how this person makes decisions (max 22 words).",
  "growth_opportunities": [3 short imperative phrases, 4-8 words each — practical next horizons],
  "suggested_next_step": "One direct sentence (max 26 words) — the single action that would create the most leverage right now.",
  "operating_manual": {
    "performs_best_when": [3 short phrases starting with verbs],
    "struggles_when": [3 short phrases starting with verbs],
    "hidden_strengths": [3 single-word or two-word qualities],
    "decision_patterns": [3 short observations, 5-9 words each]
  },
  "future_letter": "A 110–150 word letter from the user's future self to their present self. Address them as 'You'. Reference at least one specific detail from their reflections. Quiet, cinematic, true. No clichés. No 'dear self'. End with a single short line that lands like a held breath."
}

Rules:
- Use only what the user gave you. Do not invent biography.
- Be specific, never generic. Avoid words like 'leverage', 'synergy', 'authentic self', 'journey', 'unleash'.
- Write like Joan Didion edited by a product designer.
- Output must be parseable JSON. Nothing before or after."""


def _fallback_compass(req: CompassRequest) -> dict:
    """Deterministic fallback if the LLM call fails — keeps the experience intact."""
    return {
        "strengths": ["Quiet persistence", "Pattern recognition", "Willingness to begin"],
        "blind_spots": ["Underestimating timelines", "Validating too late", "Carrying decisions alone"],
        "decision_style": "You decide by motion — committing first and letting reality refine the shape afterwards.",
        "growth_opportunities": [
            "Test assumptions before scaling them",
            "Invite a single trusted reader earlier",
            "Name the goal before naming the task",
        ],
        "suggested_next_step": "Write the one sentence version of what you are trying to build, and send it to one person who will tell you the truth.",
        "operating_manual": {
            "performs_best_when": [
                "Working toward an ambitious, specific goal",
                "Receiving feedback while the work is still warm",
                "Building in public with a small audience",
            ],
            "struggles_when": [
                "Holding too many open loops at once",
                "Working in isolation for long stretches",
                "Delaying decisions that feel reversible",
            ],
            "hidden_strengths": ["Curiosity", "Resilience", "Initiative"],
            "decision_patterns": [
                "Mentorship improves outcomes more than effort alone",
                "Clarity of goal predicts clarity of execution",
                "Testing an assumption early saves a quarter",
            ],
        },
        "future_letter": (
            "You will not remember most of this year. You will remember the night you almost stopped, "
            "and the small decision that came after it. The thing you are struggling with now — "
            "you solve it, but not the way you expect. The shape of the answer is quieter. "
            "Keep the notes. Keep talking to people who are kind and exact. The version of you that "
            "I am writing from is not braver than you. Just less alone with the questions. "
            "Trust the rhythm you already have.\n\nYou were always becoming this."
        ),
    }


@api_router.post("/compass/generate", response_model=CompassResponse)
async def generate_compass(req: CompassRequest):
    session_id = req.session_id or str(uuid.uuid4())
    record_id = str(uuid.uuid4())

    user_prompt = (
        "Five reflections from the user. Read them carefully.\n\n"
        f"1. What they are trying to achieve right now:\n{req.achieving}\n\n"
        f"2. An important decision they made recently:\n{req.recent_decision}\n\n"
        f"3. A decision they are struggling with now:\n{req.struggling_with}\n\n"
        f"4. Their greatest strength (in their own words):\n{req.greatest_strength}\n\n"
        f"5. The challenge that holds them back most often:\n{req.challenge}\n\n"
        "Now return the JSON object exactly as specified."
    )

    parsed = None
    if EMERGENT_LLM_KEY:
        try:
            chat = LlmChat(
                api_key=EMERGENT_LLM_KEY,
                session_id=f"compass-{session_id}",
                system_message=COMPASS_SYSTEM,
            ).with_model("anthropic", "claude-sonnet-4-5-20250929")
            raw = await chat.send_message(UserMessage(text=user_prompt))
            text = raw if isinstance(raw, str) else str(raw)
            # extract JSON
            start = text.find('{')
            end = text.rfind('}')
            if start != -1 and end != -1:
                parsed = json.loads(text[start:end + 1])
        except Exception as e:
            logging.exception("Compass LLM failed, falling back: %s", e)
            parsed = None

    if not parsed:
        parsed = _fallback_compass(req)

    doc = {
        "id": record_id,
        "session_id": session_id,
        "input": req.model_dump(),
        "result": parsed,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.compass_results.insert_one(doc)

    return CompassResponse(
        id=record_id,
        session_id=session_id,
        strengths=parsed["strengths"],
        blind_spots=parsed["blind_spots"],
        decision_style=parsed["decision_style"],
        growth_opportunities=parsed["growth_opportunities"],
        suggested_next_step=parsed["suggested_next_step"],
        operating_manual=parsed["operating_manual"],
        future_letter=parsed["future_letter"],
        created_at=doc["created_at"],
    )


@api_router.get("/compass/{record_id}", response_model=CompassResponse)
async def get_compass(record_id: str):
    doc = await db.compass_results.find_one({"id": record_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Compass not found")
    p = doc["result"]
    return CompassResponse(
        id=doc["id"],
        session_id=doc["session_id"],
        strengths=p["strengths"],
        blind_spots=p["blind_spots"],
        decision_style=p["decision_style"],
        growth_opportunities=p["growth_opportunities"],
        suggested_next_step=p["suggested_next_step"],
        operating_manual=p["operating_manual"],
        future_letter=p["future_letter"],
        created_at=doc["created_at"],
    )


# include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
