"""Tests for Emergent auth + daily check-in endpoints (iteration 4)."""
import os
import uuid
import asyncio
from datetime import datetime, timezone, timedelta

import pytest
import requests
from motor.motor_asyncio import AsyncIOMotorClient

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://becoming-compass.preview.emergentagent.com").rstrip("/")
MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.environ.get("DB_NAME", "test_database")


# ---------- Mongo helpers (run sync via asyncio) ----------
def _run(coro):
    return asyncio.get_event_loop().run_until_complete(coro)


@pytest.fixture(scope="module")
def event_loop():
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()


@pytest.fixture(scope="module")
def db():
    client = AsyncIOMotorClient(MONGO_URL)
    return client[DB_NAME]


@pytest.fixture(scope="module")
def seeded_user(db):
    uid = "user_test_" + uuid.uuid4().hex[:10]
    tok = "test_sess_" + uuid.uuid4().hex[:16]
    email = f"test.{uid}@example.com"
    _run(db.users.insert_one({
        "user_id": uid, "email": email, "name": "Test User",
        "picture": None, "created_at": datetime.now(timezone.utc).isoformat(),
    }))
    _run(db.user_sessions.insert_one({
        "session_token": tok, "user_id": uid,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc),
    }))
    yield {"user_id": uid, "token": tok, "email": email}
    # cleanup
    _run(db.users.delete_one({"user_id": uid}))
    _run(db.user_sessions.delete_one({"session_token": tok}))
    _run(db.check_ins.delete_many({"session_id": uid}))
    _run(db.decisions.delete_many({"session_id": uid}))


# ---------- Auth ----------
class TestAuth:
    def test_me_without_token_returns_401(self):
        r = requests.get(f"{BASE_URL}/api/auth/me")
        assert r.status_code == 401

    def test_me_with_bearer_token(self, seeded_user):
        r = requests.get(
            f"{BASE_URL}/api/auth/me",
            headers={"Authorization": f"Bearer {seeded_user['token']}"},
        )
        assert r.status_code == 200
        data = r.json()
        assert data["user_id"] == seeded_user["user_id"]
        assert data["email"] == seeded_user["email"]
        assert data["name"] == "Test User"
        assert "created_at" in data
        assert "picture" in data

    def test_me_with_cookie(self, seeded_user):
        r = requests.get(
            f"{BASE_URL}/api/auth/me",
            cookies={"session_token": seeded_user["token"]},
        )
        assert r.status_code == 200
        assert r.json()["user_id"] == seeded_user["user_id"]

    def test_session_with_bogus_id_returns_401(self):
        r = requests.post(
            f"{BASE_URL}/api/auth/session",
            json={"session_id": "totally-fake-" + uuid.uuid4().hex},
        )
        assert r.status_code == 401

    def test_session_empty_body_400(self):
        r = requests.post(f"{BASE_URL}/api/auth/session", json={"session_id": ""})
        assert r.status_code == 400

    def test_logout_deletes_session(self, db):
        # Seed a throwaway session just for logout
        uid = "user_logout_" + uuid.uuid4().hex[:8]
        tok = "test_sess_logout_" + uuid.uuid4().hex[:10]
        _run(db.users.insert_one({
            "user_id": uid, "email": f"test.{uid}@e.com", "name": "L",
            "picture": None, "created_at": datetime.now(timezone.utc).isoformat(),
        }))
        _run(db.user_sessions.insert_one({
            "session_token": tok, "user_id": uid,
            "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
            "created_at": datetime.now(timezone.utc),
        }))
        # confirm /me works first
        r0 = requests.get(f"{BASE_URL}/api/auth/me", headers={"Authorization": f"Bearer {tok}"})
        assert r0.status_code == 200
        # logout
        r1 = requests.post(f"{BASE_URL}/api/auth/logout", headers={"Authorization": f"Bearer {tok}"})
        assert r1.status_code == 200
        assert r1.json().get("ok") is True
        # /me should now 401
        r2 = requests.get(f"{BASE_URL}/api/auth/me", headers={"Authorization": f"Bearer {tok}"})
        assert r2.status_code == 401
        _run(db.users.delete_one({"user_id": uid}))


# ---------- Check-ins ----------
class TestCheckins:
    def test_questions_shape(self):
        r = requests.get(f"{BASE_URL}/api/checkins/questions")
        assert r.status_code == 200
        qs = r.json()["questions"]
        assert len(qs) == 3
        keys = [q["key"] for q in qs]
        assert keys == ["mood", "decision_pending", "reflection"]
        assert qs[0]["type"] == "mcq" and len(qs[0]["options"]) >= 4
        assert qs[1]["type"] == "mcq"
        assert qs[2]["type"] == "text"

    def test_today_completed_false_then_true(self, db):
        sid = "TEST_anon_" + uuid.uuid4().hex[:10]
        r0 = requests.get(f"{BASE_URL}/api/checkins/today", params={"session_id": sid})
        assert r0.status_code == 200
        assert r0.json()["completed"] is False

        r1 = requests.post(f"{BASE_URL}/api/checkins", json={
            "session_id": sid,
            "answers": {"mood": "Sharp.", "decision_pending": "No, just noise.", "reflection": "I noticed sunlight."},
            "skipped": False,
        })
        assert r1.status_code == 200
        data = r1.json()
        assert data["session_id"] == sid
        assert data["answers"]["mood"] == "Sharp."
        assert data["skipped"] is False

        r2 = requests.get(f"{BASE_URL}/api/checkins/today", params={"session_id": sid})
        assert r2.status_code == 200
        assert r2.json()["completed"] is True
        assert r2.json()["checkin"]["answers"]["mood"] == "Sharp."

        # Upsert behaviour: second post same day = no duplicate
        r3 = requests.post(f"{BASE_URL}/api/checkins", json={
            "session_id": sid,
            "answers": {"mood": "Steady.", "decision_pending": "Yes — a small one.", "reflection": "Updated note."},
            "skipped": False,
        })
        assert r3.status_code == 200
        count = _run(db.check_ins.count_documents({"session_id": sid}))
        assert count == 1, f"Expected upsert, got {count} check-ins"
        # Verify update persisted
        r4 = requests.get(f"{BASE_URL}/api/checkins/today", params={"session_id": sid})
        assert r4.json()["checkin"]["answers"]["mood"] == "Steady."

        # list endpoint
        r5 = requests.get(f"{BASE_URL}/api/checkins", params={"session_id": sid})
        assert r5.status_code == 200
        items = r5.json()["items"]
        assert len(items) == 1
        assert items[0]["session_id"] == sid

        _run(db.check_ins.delete_many({"session_id": sid}))

    def test_create_checkin_with_auth_sets_user_id(self, seeded_user, db):
        r = requests.post(
            f"{BASE_URL}/api/checkins",
            json={"session_id": seeded_user["user_id"], "answers": {"mood": "Steady."}, "skipped": False},
            headers={"Authorization": f"Bearer {seeded_user['token']}"},
        )
        assert r.status_code == 200
        doc = _run(db.check_ins.find_one({"session_id": seeded_user["user_id"]}, {"_id": 0}))
        assert doc is not None
        assert doc.get("user_id") == seeded_user["user_id"]


# ---------- Migration helper (direct Mongo) ----------
class TestMigration:
    def test_migrate_anon_data_moves_records(self, db):
        import sys, importlib
        sys.path.insert(0, "/app/backend")
        server = importlib.import_module("server")
        anon = "anon-" + uuid.uuid4().hex[:8]
        uid = "user_mig_" + uuid.uuid4().hex[:8]
        # Seed anonymous decision + compass + checkin
        _run(db.decisions.insert_one({"id": str(uuid.uuid4()), "session_id": anon, "title": "x", "decided_at": "2026-01-01", "created_at": "2026-01-01"}))
        _run(db.compass_results.insert_one({"id": str(uuid.uuid4()), "session_id": anon, "result": {}, "input": {}, "created_at": "2026-01-01"}))
        _run(db.check_ins.insert_one({"id": str(uuid.uuid4()), "session_id": anon, "date": "2026-01-01", "answers": {}, "skipped": False, "created_at": "2026-01-01"}))
        result = _run(server._migrate_anon_data(anon, uid))
        assert result["decisions"] == 1
        assert result["compass_results"] == 1
        assert result["check_ins"] == 1
        # Anon side cleared
        assert _run(db.decisions.count_documents({"session_id": anon})) == 0
        # User side populated
        assert _run(db.decisions.count_documents({"session_id": uid})) == 1
        # cleanup
        _run(db.decisions.delete_many({"session_id": uid}))
        _run(db.compass_results.delete_many({"session_id": uid}))
        _run(db.check_ins.delete_many({"session_id": uid}))

    def test_bogus_session_does_not_touch_decisions(self, db):
        anon = "anon-stable-" + uuid.uuid4().hex[:8]
        _run(db.decisions.insert_one({"id": str(uuid.uuid4()), "session_id": anon, "title": "stay", "decided_at": "2026-01-01", "created_at": "2026-01-01"}))
        r = requests.post(f"{BASE_URL}/api/auth/session", json={"session_id": "bogus-xyz", "anon_session_id": anon})
        assert r.status_code == 401
        # decision still scoped to anon
        assert _run(db.decisions.count_documents({"session_id": anon})) == 1
        _run(db.decisions.delete_many({"session_id": anon}))


# ---------- Regression: existing endpoints still work ----------
class TestRegression:
    def test_root(self):
        r = requests.get(f"{BASE_URL}/api/")
        assert r.status_code == 200
        assert r.json().get("status") == "ok"

    def test_decisions_crud(self):
        sid = "TEST_reg_" + uuid.uuid4().hex[:8]
        r = requests.post(f"{BASE_URL}/api/decisions", json={
            "session_id": sid, "title": "Regress decision", "context": "ctx",
            "stakes": "medium", "confidence": 70, "reversibility": "high", "category": "Career",
        })
        assert r.status_code == 200
        did = r.json()["id"]
        # List
        r2 = requests.get(f"{BASE_URL}/api/decisions", params={"session_id": sid})
        assert r2.status_code == 200 and len(r2.json()) == 1
        # Stats
        r3 = requests.get(f"{BASE_URL}/api/decisions/stats", params={"session_id": sid})
        assert r3.status_code == 200 and r3.json()["total"] == 1
        # Delete
        r4 = requests.delete(f"{BASE_URL}/api/decisions/{did}")
        assert r4.status_code == 200

    def test_patterns_endpoint_404_for_empty(self):
        r = requests.get(f"{BASE_URL}/api/decisions/patterns/no-such-session-{uuid.uuid4().hex[:6]}")
        assert r.status_code == 404
