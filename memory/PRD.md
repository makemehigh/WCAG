# AccessLens — Product Requirements

## Original Problem Statement
Build an app where people with disabilities (color blindness, low vision, etc.) can
scan printed text on labels and boards to help them read and make the content
accessible, adhering strictly to global accessibility norms (WCAG).

## Stack
- **Frontend**: React + Tailwind, Neo-Brutalist accessible UI (high contrast, large fonts, keyboard nav, SVG color-blind filters)
- **Backend**: FastAPI + MongoDB
- **Integrations** (all via `emergentintegrations` + Emergent LLM Key):
  - OpenAI GPT-5.2 — image OCR / text extraction
  - OpenAI TTS (`tts-1`) — text-to-speech

## Implemented Features
### MVP (prior session)
- Camera capture & file upload of label/board images (`Scanner.js`)
- GPT-5.2 OCR extraction (`POST /api/scan`) with MongoDB persistence
- OpenAI TTS playback (`POST /api/text-to-speech`)
- Scan history list with delete (`GET/DELETE /api/scans`, `HistoryList.js`)
- Result view: copy / download / play audio (`ResultsDisplay.js`)
- Accessibility settings: font size, high contrast, color-blind filters (Protanopia / Deuteranopia / Tritanopia / Achromatopsia)
- Settings persistence in MongoDB (`/api/settings`) auto-applied via `AccessibilityContext`

### This session — Feb 2026 (P1: User TTS Preferences)
- Added `tts_voice` (alloy / echo / fable / onyx / nova / shimmer) and `tts_speed` (0.25–4.0) to settings model
- Backend validates voice + speed at `/api/text-to-speech` (400 on invalid)
- `GET /api/settings` backfills defaults so older docs stay compatible
- New "Reading Voice" picker (6 voices) and "Reading Speed" slider + presets (0.75/1.0/1.25/1.5/2.0) in Settings page
- `ResultsDisplay` now reads voice/speed from `AccessibilityContext` so saved prefs auto-apply on every Play Audio
- pytest suite at `/app/backend/tests/backend_test.py` (13 cases, 100% pass)

## Backlog
- **P2**: Per-scan language detection + multilingual TTS voice mapping
- **P2**: Real-time audio streaming for long extractions (currently buffered)
- **P2**: Optional sign-in (Emergent Google Auth) so prefs/history sync across devices
- **P3 (cleanup)**: Use `replace_one(..., upsert=True)` for settings to keep a stable singleton id; revoke previous TTS object URL in `ResultsDisplay` to avoid minor memory leak

## Key Files
- `/app/backend/server.py`
- `/app/backend/tests/backend_test.py`
- `/app/frontend/src/contexts/AccessibilityContext.js`
- `/app/frontend/src/components/SettingsPanel.js`
- `/app/frontend/src/components/ResultsDisplay.js`
- `/app/frontend/src/components/Scanner.js`
- `/app/frontend/src/components/HistoryList.js`

## Test Reports
- `/app/test_reports/iteration_1.json` (MVP)
- `/app/test_reports/iteration_2.json` (P1 TTS prefs — 100% pass)
