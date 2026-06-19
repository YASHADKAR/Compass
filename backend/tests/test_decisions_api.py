"""Backend tests for Decision Journal API (Compass)."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')
API = f"{BASE_URL}/api"

LLM_TIMEOUT = 120  # patterns endpoint can take 5-30s

SESSION_ID = f"TEST_{uuid.uuid4()}"
SESSION_ID_EMPTY = f"TEST_{uuid.uuid4()}"  # never gets any decisions


@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def created_ids():
    return []


# ---------- Decision CRUD ----------
class TestDecisionCRUD:
    def test_create_decision_minimal(self, session, created_ids):
        payload = {
            "session_id": SESSION_ID,
            "title": "TEST_Decide to ship the v0",
            "context": "I have been delaying the launch for two weeks.",
            "alternatives": ["Wait two more weeks", "Ship now to 5 friends", "Cancel"],
            "expected_outcome": "5 friends will give honest feedback within 48 hours.",
            "stakes": "high",
            "confidence": 72,
            "reversibility": "high",
            "category": "Career",
        }
        r = session.post(f"{API}/decisions", json=payload, timeout=30)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["id"] and isinstance(d["id"], str)
        assert d["session_id"] == SESSION_ID
        assert d["title"] == payload["title"]
        assert d["alternatives"] == payload["alternatives"]
        assert d["stakes"] == "high"
        assert d["confidence"] == 72
        assert d["reversibility"] == "high"
        assert d["category"] == "Career"
        assert d["actual_outcome"] is None
        assert d["reflected_at"] is None
        assert d["lessons"] == []
        assert d["created_at"]
        assert d["decided_at"]
        created_ids.append(d["id"])

        # GET to verify persistence
        g = session.get(f"{API}/decisions/{d['id']}", timeout=15)
        assert g.status_code == 200
        gd = g.json()
        assert gd["title"] == payload["title"]
        assert gd["alternatives"] == payload["alternatives"]

    def test_create_more_decisions_for_patterns(self, session, created_ids):
        decisions = [
            {
                "session_id": SESSION_ID,
                "title": "TEST_Take on a contract gig",
                "context": "Need cash to extend runway by 3 months.",
                "alternatives": ["Take the gig", "Raise prices on existing clients"],
                "expected_outcome": "Three months of runway added without burning out.",
                "stakes": "medium",
                "confidence": 65,
                "reversibility": "medium",
                "category": "Career",
            },
            {
                "session_id": SESSION_ID,
                "title": "TEST_Move to a smaller apartment",
                "context": "Rent is eating 45% of post-tax income.",
                "alternatives": ["Move now", "Wait for lease end"],
                "expected_outcome": "Cut fixed costs by 20% within two months.",
                "stakes": "high",
                "confidence": 55,
                "reversibility": "low",
                "category": "Life",
            },
        ]
        for p in decisions:
            r = session.post(f"{API}/decisions", json=p, timeout=30)
            assert r.status_code == 200, r.text
            created_ids.append(r.json()["id"])

    def test_create_missing_title_returns_422(self, session):
        r = session.post(f"{API}/decisions",
                         json={"session_id": SESSION_ID},
                         timeout=15)
        assert r.status_code == 422

    def test_create_missing_session_id_returns_422(self, session):
        r = session.post(f"{API}/decisions",
                         json={"title": "x"},
                         timeout=15)
        assert r.status_code == 422

    def test_create_empty_title_returns_422(self, session):
        r = session.post(f"{API}/decisions",
                         json={"session_id": SESSION_ID, "title": "   "},
                         timeout=15)
        assert r.status_code == 422

    def test_list_decisions_for_session(self, session, created_ids):
        r = session.get(f"{API}/decisions", params={"session_id": SESSION_ID}, timeout=15)
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list)
        assert len(items) >= 3
        # All in our session
        for it in items:
            assert it["session_id"] == SESSION_ID
        # Sorted by decided_at desc
        dates = [it["decided_at"] for it in items]
        assert dates == sorted(dates, reverse=True), "decisions should be sorted desc by decided_at"

    def test_list_decisions_session_scope(self, session):
        """A different session must not see any of the data."""
        other_session = f"TEST_other_{uuid.uuid4()}"
        r = session.get(f"{API}/decisions", params={"session_id": other_session}, timeout=15)
        assert r.status_code == 200
        assert r.json() == []

    def test_get_decision_by_id(self, session, created_ids):
        did = created_ids[0]
        r = session.get(f"{API}/decisions/{did}", timeout=15)
        assert r.status_code == 200
        d = r.json()
        assert d["id"] == did

    def test_get_nonexistent_decision_returns_404(self, session):
        r = session.get(f"{API}/decisions/{uuid.uuid4()}", timeout=15)
        assert r.status_code == 404


# ---------- Stats ----------
class TestDecisionStats:
    def test_stats_shape(self, session):
        r = session.get(f"{API}/decisions/stats",
                        params={"session_id": SESSION_ID}, timeout=15)
        assert r.status_code == 200
        s = r.json()
        for key in ("total", "reflected", "success_rate", "avg_confidence", "lessons_count", "categories"):
            assert key in s, f"missing stats key {key}"
        assert s["total"] >= 3
        assert isinstance(s["categories"], list)
        cats = {c["name"]: c["count"] for c in s["categories"]}
        assert "Career" in cats
        # avg_confidence is the mean of [72, 65, 55] = 64
        assert 50 <= s["avg_confidence"] <= 75

    def test_stats_empty_session(self, session):
        r = session.get(f"{API}/decisions/stats",
                        params={"session_id": SESSION_ID_EMPTY}, timeout=15)
        assert r.status_code == 200
        s = r.json()
        assert s["total"] == 0
        assert s["reflected"] == 0
        assert s["success_rate"] == 0
        assert s["avg_confidence"] == 0
        assert s["lessons_count"] == 0
        assert s["categories"] == []


# ---------- Reflect ----------
class TestDecisionReflect:
    def test_patch_reflects_and_persists(self, session, created_ids):
        did = created_ids[0]
        body = {
            "actual_outcome": "Shipped to 5 friends. 3 replied within a day.",
            "outcome_quality": "positive",
            "lessons": ["Shipping smaller helps.", "  ", "Pick 1 metric in advance."],
        }
        r = session.patch(f"{API}/decisions/{did}", json=body, timeout=30)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["actual_outcome"] == body["actual_outcome"]
        assert d["outcome_quality"] == "positive"
        # Empty/whitespace lesson is stripped
        assert d["lessons"] == ["Shipping smaller helps.", "Pick 1 metric in advance."]
        assert d["reflected_at"] is not None

        # GET verifies persistence
        g = session.get(f"{API}/decisions/{did}", timeout=15)
        assert g.status_code == 200
        gd = g.json()
        assert gd["reflected_at"] is not None
        assert gd["outcome_quality"] == "positive"
        assert gd["lessons"] == ["Shipping smaller helps.", "Pick 1 metric in advance."]

    def test_stats_reflect_recomputed(self, session):
        r = session.get(f"{API}/decisions/stats",
                        params={"session_id": SESSION_ID}, timeout=15)
        assert r.status_code == 200
        s = r.json()
        assert s["reflected"] >= 1
        assert s["lessons_count"] >= 2
        assert s["success_rate"] == 100  # only one reflected, and it's positive

    def test_patch_nonexistent_decision_404(self, session):
        r = session.patch(f"{API}/decisions/{uuid.uuid4()}",
                          json={"actual_outcome": "x"}, timeout=15)
        assert r.status_code == 404


# ---------- Patterns ----------
class TestPatterns:
    def test_patterns_empty_session_404(self, session):
        r = session.get(f"{API}/decisions/patterns/{SESSION_ID_EMPTY}", timeout=15)
        assert r.status_code == 404

    def test_patterns_returns_shape_from_real_data(self, session):
        r = session.get(f"{API}/decisions/patterns/{SESSION_ID}", timeout=LLM_TIMEOUT)
        assert r.status_code == 200, r.text
        p = r.json()
        assert p["session_id"] == SESSION_ID
        assert p["generated_at"]
        assert p["decision_count"] >= 3
        assert p["reflected_count"] >= 1
        assert isinstance(p["summary"], str) and len(p["summary"]) > 5
        assert isinstance(p["patterns"], list) and 3 <= len(p["patterns"]) <= 5
        for pat in p["patterns"]:
            assert "title" in pat and "body" in pat and "confidence" in pat
            assert 0 <= int(pat["confidence"]) <= 100
        assert isinstance(p["strengths"], list) and len(p["strengths"]) >= 3
        assert isinstance(p["blind_spots"], list) and len(p["blind_spots"]) >= 3
        assert isinstance(p["suggested_next_step"], str) and len(p["suggested_next_step"]) > 5


# ---------- Delete + cleanup ----------
class TestDecisionDelete:
    def test_delete_and_404_on_second_delete(self, session, created_ids):
        # delete the last one to leave others for patterns test if rerun
        did = created_ids[-1]
        r = session.delete(f"{API}/decisions/{did}", timeout=15)
        assert r.status_code == 200
        assert r.json().get("ok") is True
        r2 = session.delete(f"{API}/decisions/{did}", timeout=15)
        assert r2.status_code == 404

        # confirm it's gone via GET
        g = session.get(f"{API}/decisions/{did}", timeout=15)
        assert g.status_code == 404

        created_ids.pop()

    def test_cleanup_remaining_decisions(self, session, created_ids):
        """Cleanup all TEST_ decisions created in this run."""
        for did in list(created_ids):
            session.delete(f"{API}/decisions/{did}", timeout=15)
        # Confirm session is empty
        r = session.get(f"{API}/decisions", params={"session_id": SESSION_ID}, timeout=15)
        assert r.status_code == 200
        assert r.json() == []


# ---------- Existing endpoints unaffected ----------
class TestExistingEndpoints:
    def test_root_still_ok(self, session):
        r = session.get(f"{API}/", timeout=15)
        assert r.status_code == 200
        assert r.json().get("status") == "ok"

    def test_compass_get_nonexistent_still_404(self, session):
        r = session.get(f"{API}/compass/{uuid.uuid4()}", timeout=15)
        assert r.status_code == 404
