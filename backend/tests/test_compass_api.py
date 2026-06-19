"""Backend tests for Compass API."""
import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://becoming-compass.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"

# Generous timeout for LLM calls (Claude Sonnet 4.5 can take 5-30s)
LLM_TIMEOUT = 90


@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def valid_payload():
    return {
        "achieving": "Launching a small AI-powered writing tool while keeping my day job.",
        "recent_decision": "Quit a long freelance contract to free up two evenings a week to build.",
        "struggling_with": "Whether to charge for the early beta or keep it free to learn faster.",
        "greatest_strength": "I keep showing up when nobody is watching.",
        "challenge": "I overthink scope and end up shipping later than I planned."
    }


# ---------- Health ----------
class TestHealth:
    def test_root_status(self, session):
        r = session.get(f"{API}/", timeout=15)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data.get("status") == "ok"
        assert "Compass" in data.get("message", "")


# ---------- Compass Generation ----------
class TestCompassGenerate:
    def test_generate_returns_full_response(self, session, valid_payload):
        payload_with_mcq = {
            **valid_payload,
            "mcq_under_pressure": "Focus narrows and I move",
            "mcq_regret_pattern": "Waited too long to act",
            "mcq_failure_response": "Quietly debrief, then try again",
            "mcq_best_decisions": "A conversation with someone honest",
            "mcq_risk_relationship": "I lean in when stakes feel meaningful",
        }
        r = session.post(f"{API}/compass/generate", json=payload_with_mcq, timeout=LLM_TIMEOUT)
        assert r.status_code == 200, r.text
        data = r.json()

        # IDs and timestamps
        assert isinstance(data.get("id"), str) and len(data["id"]) >= 8
        assert isinstance(data.get("session_id"), str) and len(data["session_id"]) >= 8
        assert isinstance(data.get("created_at"), str)

        # Lists
        assert isinstance(data.get("strengths"), list) and len(data["strengths"]) == 3
        assert isinstance(data.get("blind_spots"), list) and len(data["blind_spots"]) == 3
        assert isinstance(data.get("growth_opportunities"), list) and len(data["growth_opportunities"]) == 3

        # Strings
        assert isinstance(data.get("decision_style"), str) and len(data["decision_style"]) > 5
        assert isinstance(data.get("suggested_next_step"), str) and len(data["suggested_next_step"]) > 5
        assert isinstance(data.get("future_letter"), str) and len(data["future_letter"]) > 50

        # Operating manual
        om = data.get("operating_manual")
        assert isinstance(om, dict)
        for key in ("performs_best_when", "struggles_when", "hidden_strengths", "decision_patterns"):
            assert key in om, f"missing operating_manual.{key}"
            assert isinstance(om[key], list) and len(om[key]) >= 1

        # ---- Rich map fields ----
        assert isinstance(data.get("headline"), str) and len(data["headline"]) > 3
        assert isinstance(data.get("decision_climate"), str) and len(data["decision_climate"]) > 3

        dm = data.get("decision_metrics")
        assert isinstance(dm, dict)
        for k in ("clarity", "courage", "reflection", "openness", "conviction"):
            assert k in dm, f"missing decision_metrics.{k}"
            assert isinstance(dm[k], int) and 0 <= dm[k] <= 100

        cd = data.get("category_distribution")
        assert isinstance(cd, list) and len(cd) == 5
        for item in cd:
            assert "name" in item and "weight" in item
            assert isinstance(item["weight"], int)

        st = data.get("strength_trajectory")
        assert isinstance(st, list) and len(st) == 4
        for item in st:
            assert "label" in item and "current" in item
            assert isinstance(item["current"], int)

        ga = data.get("growth_arc")
        assert isinstance(ga, list) and len(ga) == 5
        for item in ga:
            assert "label" in item and "value" in item

        co = data.get("constellation")
        assert isinstance(co, list) and len(co) == 10
        kinds = {item["kind"] for item in co}
        assert kinds.issubset({"strength", "blind", "pattern"})

        # store for later tests
        pytest.compass_record = data

    def test_generate_without_mcq_still_succeeds(self, session, valid_payload):
        """MCQ fields are optional — payload without them must still return rich response."""
        r = session.post(f"{API}/compass/generate", json=valid_payload, timeout=LLM_TIMEOUT)
        assert r.status_code == 200, r.text
        data = r.json()
        assert isinstance(data.get("headline"), str)
        assert isinstance(data.get("decision_metrics"), dict)
        assert isinstance(data.get("constellation"), list) and len(data["constellation"]) == 10

    def test_get_by_id_returns_same_record(self, session):
        record = getattr(pytest, "compass_record", None)
        assert record is not None, "previous generate test must run first"
        r = session.get(f"{API}/compass/{record['id']}", timeout=30)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["id"] == record["id"]
        assert data["session_id"] == record["session_id"]
        assert data["strengths"] == record["strengths"]
        assert data["future_letter"] == record["future_letter"]
        # operating manual preserved
        assert data["operating_manual"] == record["operating_manual"]

    def test_get_nonexistent_returns_404(self, session):
        import uuid
        r = session.get(f"{API}/compass/{uuid.uuid4()}", timeout=15)
        assert r.status_code == 404

    def test_session_id_is_stable_across_calls(self, session, valid_payload):
        first = getattr(pytest, "compass_record", None)
        assert first is not None
        sid = first["session_id"]
        payload = {**valid_payload, "session_id": sid}
        r = session.post(f"{API}/compass/generate", json=payload, timeout=LLM_TIMEOUT)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["session_id"] == sid, f"expected session_id {sid}, got {data['session_id']}"
        # but the record id should be unique
        assert data["id"] != first["id"]

    def test_validation_missing_fields_returns_422(self, session):
        r = session.post(f"{API}/compass/generate", json={"achieving": "only this"}, timeout=15)
        assert r.status_code == 422
