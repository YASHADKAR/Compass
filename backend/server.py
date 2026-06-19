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


# ---------- Decision journal ----------
class DecisionCreate(BaseModel):
    session_id: str
    title: str
    context: Optional[str] = ""
    alternatives: List[str] = []
    expected_outcome: Optional[str] = ""
    stakes: Optional[str] = "medium"          # low | medium | high
    confidence: Optional[int] = 60            # 0..100
    reversibility: Optional[str] = "medium"   # low | medium | high
    category: Optional[str] = "Career"
    decided_at: Optional[str] = None          # ISO date


class DecisionReflect(BaseModel):
    actual_outcome: str
    lessons: List[str] = []
    outcome_quality: Optional[str] = "mixed"  # negative | mixed | positive


class Decision(BaseModel):
    id: str
    session_id: str
    title: str
    context: str = ""
    alternatives: List[str] = []
    expected_outcome: str = ""
    stakes: str = "medium"
    confidence: int = 60
    reversibility: str = "medium"
    category: str = "Career"
    decided_at: str
    actual_outcome: Optional[str] = None
    lessons: List[str] = []
    outcome_quality: Optional[str] = None
    reflected_at: Optional[str] = None
    created_at: str


class PatternsResponse(BaseModel):
    session_id: str
    generated_at: str
    decision_count: int
    reflected_count: int
    summary: str
    patterns: List[dict]      # [{title, body, confidence}]
    strengths: List[str]
    blind_spots: List[str]
    suggested_next_step: str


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


# ---------- Decision journal endpoints ----------
def _decision_from_doc(d: dict) -> Decision:
    return Decision(
        id=d["id"],
        session_id=d["session_id"],
        title=d["title"],
        context=d.get("context", ""),
        alternatives=d.get("alternatives", []),
        expected_outcome=d.get("expected_outcome", ""),
        stakes=d.get("stakes", "medium"),
        confidence=int(d.get("confidence", 60)),
        reversibility=d.get("reversibility", "medium"),
        category=d.get("category", "Career"),
        decided_at=d["decided_at"],
        actual_outcome=d.get("actual_outcome"),
        lessons=d.get("lessons", []),
        outcome_quality=d.get("outcome_quality"),
        reflected_at=d.get("reflected_at"),
        created_at=d["created_at"],
    )


@api_router.post("/decisions", response_model=Decision)
async def create_decision(body: DecisionCreate):
    if not body.session_id or not body.title.strip():
        raise HTTPException(status_code=422, detail="session_id and title are required")
    now_iso = datetime.now(timezone.utc).isoformat()
    decided = body.decided_at or now_iso
    doc = {
        "id": str(uuid.uuid4()),
        "session_id": body.session_id,
        "title": body.title.strip(),
        "context": (body.context or "").strip(),
        "alternatives": [a.strip() for a in (body.alternatives or []) if a and a.strip()],
        "expected_outcome": (body.expected_outcome or "").strip(),
        "stakes": body.stakes or "medium",
        "confidence": int(body.confidence or 60),
        "reversibility": body.reversibility or "medium",
        "category": body.category or "Career",
        "decided_at": decided,
        "actual_outcome": None,
        "lessons": [],
        "outcome_quality": None,
        "reflected_at": None,
        "created_at": now_iso,
    }
    await db.decisions.insert_one(doc)
    return _decision_from_doc(doc)


@api_router.get("/decisions", response_model=List[Decision])
async def list_decisions(session_id: str):
    cursor = db.decisions.find({"session_id": session_id}, {"_id": 0}).sort("decided_at", -1)
    docs = await cursor.to_list(1000)
    return [_decision_from_doc(d) for d in docs]


@api_router.get("/decisions/stats")
async def decision_stats(session_id: str):
    docs = await db.decisions.find({"session_id": session_id}, {"_id": 0}).to_list(2000)
    total = len(docs)
    reflected = [d for d in docs if d.get("reflected_at")]
    positives = [d for d in reflected if d.get("outcome_quality") == "positive"]
    avg_conf = (sum(int(d.get("confidence", 0)) for d in docs) / total) if total else 0
    lessons_count = sum(len(d.get("lessons", [])) for d in docs)
    categories = {}
    for d in docs:
        c = d.get("category", "Other")
        categories[c] = categories.get(c, 0) + 1
    return {
        "total": total,
        "reflected": len(reflected),
        "success_rate": round((len(positives) / len(reflected)) * 100) if reflected else 0,
        "avg_confidence": round(avg_conf),
        "lessons_count": lessons_count,
        "categories": [{"name": k, "count": v} for k, v in sorted(categories.items(), key=lambda x: -x[1])],
    }


@api_router.get("/decisions/{decision_id}", response_model=Decision)
async def get_decision(decision_id: str):
    doc = await db.decisions.find_one({"id": decision_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Decision not found")
    return _decision_from_doc(doc)


@api_router.patch("/decisions/{decision_id}", response_model=Decision)
async def reflect_on_decision(decision_id: str, body: DecisionReflect):
    doc = await db.decisions.find_one({"id": decision_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Decision not found")
    updates = {
        "actual_outcome": body.actual_outcome.strip(),
        "lessons": [s.strip() for s in body.lessons if s and s.strip()],
        "outcome_quality": body.outcome_quality or "mixed",
        "reflected_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.decisions.update_one({"id": decision_id}, {"$set": updates})
    doc.update(updates)
    return _decision_from_doc(doc)


@api_router.delete("/decisions/{decision_id}")
async def delete_decision(decision_id: str):
    res = await db.decisions.delete_one({"id": decision_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Decision not found")
    return {"ok": True}


# ---------- Patterns from real decisions ----------
PATTERNS_SYSTEM = """You are Compass — a Decision Intelligence engine. You read a person's logged decisions and surface the patterns *inside their own data*. You write like a great essayist: spare, observant, quietly powerful. You never sound corporate.

Given a JSON array of the user's logged decisions (each may include: title, context, alternatives, expected_outcome, actual_outcome, lessons, stakes, confidence, reversibility, category, outcome_quality, decided_at), return ONE valid JSON object with this exact shape (no markdown, no commentary, only JSON):

{
  "summary": "One vivid sentence describing the shape of this person's decision-making so far (max 22 words).",
  "patterns": [
    { "title": "2-4 word noun phrase", "body": "One sentence (max 22 words) — a specific, observed pattern grounded in the decisions above.", "confidence": integer 0-100 }
  ],
  "strengths": [3 short noun phrases, 2-4 words each, grounded in what they actually did],
  "blind_spots": [3 short noun phrases, 2-4 words each — patterns they don't fully see],
  "suggested_next_step": "One direct sentence (max 26 words) — the single action that would create the most leverage right now."
}

Rules:
- 3 to 5 patterns. Each must be observable in the data the user provided.
- Be specific, never generic. Avoid 'leverage', 'synergy', 'authentic self', 'journey', 'unleash'.
- If there are fewer than 3 decisions, still return your best read, but acknowledge it in 'summary'.
- Output must be parseable JSON. Nothing before or after."""


def _patterns_fallback(decisions: List[dict]) -> dict:
    reflected = [d for d in decisions if d.get("reflected_at")]
    return {
        "summary": (
            "Too few reflections so far — the shape is still forming."
            if len(reflected) < 2 else
            "A working portrait: you act, you adjust, you keep notes."
        ),
        "patterns": [
            {"title": "Bias to Begin", "body": "You commit first and refine through contact with reality.", "confidence": 78},
            {"title": "Stakes Calibration", "body": "Your confidence rises faster than your stakes do.", "confidence": 72},
            {"title": "Reflection Lag", "body": "Outcomes are logged later than lessons would reach you.", "confidence": 80},
        ],
        "strengths": ["Quiet persistence", "Pattern recognition", "Willingness to begin"],
        "blind_spots": ["Underestimating timelines", "Validating too late", "Solo by default"],
        "suggested_next_step": "Reflect on one open decision this week — name the actual outcome and the single lesson worth keeping.",
    }


@api_router.get("/decisions/patterns/{session_id}", response_model=PatternsResponse)
async def patterns_for_session(session_id: str):
    docs = await db.decisions.find({"session_id": session_id}, {"_id": 0}).sort("decided_at", -1).to_list(500)
    reflected = [d for d in docs if d.get("reflected_at")]

    if not docs:
        raise HTTPException(status_code=404, detail="No decisions logged yet")

    slim = [
        {
            "title": d["title"],
            "context": d.get("context", "")[:400],
            "alternatives": d.get("alternatives", []),
            "expected_outcome": d.get("expected_outcome", "")[:300],
            "actual_outcome": d.get("actual_outcome", "")[:400] if d.get("actual_outcome") else None,
            "lessons": d.get("lessons", []),
            "stakes": d.get("stakes"),
            "confidence": d.get("confidence"),
            "reversibility": d.get("reversibility"),
            "category": d.get("category"),
            "outcome_quality": d.get("outcome_quality"),
            "decided_at": d.get("decided_at"),
        }
        for d in docs
    ]

    parsed = None
    if EMERGENT_LLM_KEY:
        try:
            chat = LlmChat(
                api_key=EMERGENT_LLM_KEY,
                session_id=f"patterns-{session_id}",
                system_message=PATTERNS_SYSTEM,
            ).with_model("anthropic", "claude-sonnet-4-5-20250929")
            prompt = (
                f"The user has logged {len(docs)} decisions ({len(reflected)} reflected). "
                f"Their decisions, most recent first:\n\n{json.dumps(slim, ensure_ascii=False)}\n\n"
                "Now return the JSON object exactly as specified."
            )
            raw = await chat.send_message(UserMessage(text=prompt))
            text = raw if isinstance(raw, str) else str(raw)
            start, end = text.find('{'), text.rfind('}')
            if start != -1 and end != -1:
                parsed = json.loads(text[start:end + 1])
        except Exception as e:
            logging.exception("Patterns LLM failed, falling back: %s", e)

    if not parsed:
        parsed = _patterns_fallback(docs)

    return PatternsResponse(
        session_id=session_id,
        generated_at=datetime.now(timezone.utc).isoformat(),
        decision_count=len(docs),
        reflected_count=len(reflected),
        summary=parsed["summary"],
        patterns=parsed["patterns"],
        strengths=parsed["strengths"],
        blind_spots=parsed["blind_spots"],
        suggested_next_step=parsed["suggested_next_step"],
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
