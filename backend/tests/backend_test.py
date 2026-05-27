"""Backend tests for AccessLens — settings (TTS prefs), text-to-speech validation, scan CRUD."""
import os
import io
import base64
import pytest
import requests
from PIL import Image

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
if not BASE_URL:
    # fallback to read from frontend/.env
    try:
        with open('/app/frontend/.env') as f:
            for line in f:
                if line.startswith('REACT_APP_BACKEND_URL='):
                    BASE_URL = line.split('=', 1)[1].strip().rstrip('/')
                    break
    except Exception:
        pass

API = f"{BASE_URL}/api"


@pytest.fixture(scope="module")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


def _small_png_b64():
    img = Image.new("RGB", (32, 32), color=(255, 255, 255))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return base64.b64encode(buf.getvalue()).decode("utf-8")


# ---------------- Settings ----------------
class TestSettings:
    def test_root(self, client):
        r = client.get(f"{API}/")
        assert r.status_code == 200
        assert r.json().get("message") == "AccessLens API"

    def test_get_settings_defaults_include_tts(self, client):
        # ensure clean state by deleting via endpoint behavior is not exposed; rely on backend defaults
        r = client.get(f"{API}/settings")
        assert r.status_code == 200
        data = r.json()
        # must have new fields with defaults
        assert "tts_voice" in data
        assert "tts_speed" in data
        # If no settings stored, defaults should be alloy / 1.0
        # We can't guarantee empty DB, but values should at least be valid
        assert data["tts_voice"] in {"alloy", "echo", "fable", "onyx", "nova", "shimmer"}
        assert 0.25 <= float(data["tts_speed"]) <= 4.0

    def test_post_settings_persists_tts(self, client):
        payload = {
            "font_size": "lg",
            "high_contrast": True,
            "color_blind_mode": "deuteranopia",
            "tts_voice": "nova",
            "tts_speed": 1.5,
        }
        r = client.post(f"{API}/settings", json=payload)
        assert r.status_code == 200
        body = r.json()
        assert body["tts_voice"] == "nova"
        assert float(body["tts_speed"]) == 1.5
        assert body["font_size"] == "lg"
        assert body["high_contrast"] is True
        assert body["color_blind_mode"] == "deuteranopia"

        # GET should return same
        g = client.get(f"{API}/settings")
        assert g.status_code == 200
        gb = g.json()
        assert gb["tts_voice"] == "nova"
        assert float(gb["tts_speed"]) == 1.5
        assert gb["font_size"] == "lg"

    def test_post_settings_minimal_payload_uses_defaults(self, client):
        # Only send font_size; tts fields should default
        r = client.post(f"{API}/settings", json={"font_size": "base"})
        assert r.status_code == 200
        body = r.json()
        assert body["tts_voice"] == "alloy"
        assert float(body["tts_speed"]) == 1.0
        # dyslexia_mode should default to False
        assert body.get("dyslexia_mode") is False

    def test_get_settings_includes_dyslexia_mode_default(self, client):
        # Reset to minimal payload to remove any prior persisted dyslexia_mode override
        client.post(f"{API}/settings", json={"font_size": "base"})
        r = client.get(f"{API}/settings")
        assert r.status_code == 200
        data = r.json()
        assert "dyslexia_mode" in data, "GET /api/settings must include dyslexia_mode (backfill)"
        assert data["dyslexia_mode"] is False

    def test_post_settings_persists_dyslexia_mode_true(self, client):
        payload = {
            "font_size": "lg",
            "high_contrast": False,
            "color_blind_mode": None,
            "tts_voice": "fable",
            "tts_speed": 0.9,
            "dyslexia_mode": True,
        }
        r = client.post(f"{API}/settings", json=payload)
        assert r.status_code == 200
        body = r.json()
        assert body["dyslexia_mode"] is True
        assert body["tts_voice"] == "fable"

        g = client.get(f"{API}/settings")
        assert g.status_code == 200
        gb = g.json()
        assert gb["dyslexia_mode"] is True
        assert gb["tts_voice"] == "fable"
        assert float(gb["tts_speed"]) == 0.9

    def test_post_settings_persists_dyslexia_mode_false(self, client):
        payload = {
            "font_size": "base",
            "dyslexia_mode": False,
        }
        r = client.post(f"{API}/settings", json=payload)
        assert r.status_code == 200
        assert r.json()["dyslexia_mode"] is False
        g = client.get(f"{API}/settings")
        assert g.json()["dyslexia_mode"] is False


# ---------------- Simplify ----------------
class TestSimplify:
    def test_simplify_empty_text_400(self, client):
        r = client.post(f"{API}/simplify", json={"text": ""})
        assert r.status_code == 400
        assert "Text is required" in r.json().get("detail", "")

    def test_simplify_whitespace_only_400(self, client):
        r = client.post(f"{API}/simplify", json={"text": "   \n\t  "})
        assert r.status_code == 400

    def test_simplify_too_long_400(self, client):
        long_text = "a" * 8001
        r = client.post(f"{API}/simplify", json={"text": long_text})
        assert r.status_code == 400
        assert "too long" in r.json().get("detail", "").lower()

    def test_simplify_returns_simplified_text(self, client):
        text = (
            "Notwithstanding the aforementioned terms, the patient is required "
            "to administer 200 milligrams of the prescribed medication twice daily, "
            "preferably subsequent to the consumption of food, in order to mitigate "
            "potential gastrointestinal discomfort."
        )
        r = client.post(f"{API}/simplify", json={"text": text}, timeout=60)
        assert r.status_code == 200, f"Unexpected: {r.status_code} {r.text[:300]}"
        body = r.json()
        assert "simplified_text" in body
        assert isinstance(body["simplified_text"], str)
        assert len(body["simplified_text"].strip()) > 0


# ---------------- TTS validation ----------------
class TestTextToSpeechValidation:
    def test_invalid_voice_returns_400(self, client):
        r = client.post(f"{API}/text-to-speech", json={"text": "hello", "voice": "badvoice", "speed": 1.0})
        assert r.status_code == 400
        body = r.json()
        detail = body.get("detail", "")
        assert "Invalid voice" in detail
        # Should list allowed voices
        for v in ["alloy", "echo", "fable", "onyx", "nova", "shimmer"]:
            assert v in detail

    def test_speed_too_high_returns_400(self, client):
        r = client.post(f"{API}/text-to-speech", json={"text": "hello", "voice": "alloy", "speed": 10.0})
        assert r.status_code == 400
        assert "Speed" in r.json().get("detail", "")

    def test_speed_too_low_returns_400(self, client):
        r = client.post(f"{API}/text-to-speech", json={"text": "hello", "voice": "alloy", "speed": 0.1})
        assert r.status_code == 400
        assert "Speed" in r.json().get("detail", "")

    def test_empty_text_returns_400(self, client):
        r = client.post(f"{API}/text-to-speech", json={"text": "", "voice": "alloy", "speed": 1.0})
        assert r.status_code == 400

    def test_valid_tts_returns_audio(self, client):
        r = client.post(f"{API}/text-to-speech", json={"text": "Hello world", "voice": "nova", "speed": 1.5}, timeout=60)
        # If LLM not reachable, allow 500 but flag as flaky; primary expectation is 200
        assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text[:200]}"
        assert r.headers.get("content-type", "").startswith("audio/mpeg")
        assert len(r.content) > 100


# ---------------- Scan CRUD ----------------
class TestScans:
    created_id = None

    def test_get_scans_excludes_id(self, client):
        r = client.get(f"{API}/scans")
        assert r.status_code == 200
        for s in r.json():
            assert "_id" not in s

    def test_create_scan_persists(self, client):
        b64 = _small_png_b64()
        r = client.post(f"{API}/scan", json={"image_base64": b64, "settings": {}}, timeout=120)
        assert r.status_code == 200, f"scan failed: {r.status_code} {r.text[:300]}"
        body = r.json()
        assert "id" in body
        assert "extracted_text" in body
        assert isinstance(body["extracted_text"], str)
        TestScans.created_id = body["id"]

        # Verify it appears in list
        g = client.get(f"{API}/scans")
        assert g.status_code == 200
        ids = [s["id"] for s in g.json()]
        assert TestScans.created_id in ids

    def test_delete_scan(self, client):
        if not TestScans.created_id:
            pytest.skip("No scan created")
        r = client.delete(f"{API}/scans/{TestScans.created_id}")
        assert r.status_code == 200
        # Verify removal
        g = client.get(f"{API}/scans")
        ids = [s["id"] for s in g.json()]
        assert TestScans.created_id not in ids

    def test_delete_unknown_scan_404(self, client):
        r = client.delete(f"{API}/scans/nonexistent-id-xyz")
        assert r.status_code == 404
