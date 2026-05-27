# AccessLens — Product Requirements

## Original Problem Statement
Build an app where people with disabilities (color blindness, low vision, dyslexia,
blindness) can scan printed text on labels and boards to help them read and make
the content accessible, adhering strictly to global accessibility norms (WCAG).

## Stack
- **Frontend**: React + Tailwind, dark WCAG AA/AAA theme, Atkinson Hyperlegible + Lexend fonts
- **Backend**: FastAPI + MongoDB
- **Integrations** (all via `emergentintegrations` + Emergent LLM Key):
  - OpenAI GPT-5.2 — image OCR + plain-language Simplify
  - OpenAI TTS (`tts-1`) — text-to-speech with 6 voices & adjustable speed

## Production
- Deployed at https://wcag-scan.emergent.host (Feb 2026)

## Implemented Features

### MVP — prior session
- Camera capture + file upload (`Scanner.js`)
- GPT-5.2 OCR (`POST /api/scan`) with MongoDB persistence
- OpenAI TTS playback (`POST /api/text-to-speech`)
- Scan history list with delete (`GET/DELETE /api/scans`)
- Settings persistence: font size, high contrast, colorblind filters

### Feb 2026 — Iteration 2: TTS Preferences
- `tts_voice` (6 voices) + `tts_speed` in settings; auto-applied in Play Audio

### Feb 2026 — Iteration 3: Senior-Designer UI Refinement
- Calm dark WCAG AAA theme, single cyan accent
- Atkinson Hyperlegible (UI) + Lexend (dyslexia mode)
- Scan focus frame with corner brackets + "Point camera at text" guidance
- Results screen: 3-mode switcher **Listen / Read / Simplify** (Simplify via new
  `POST /api/simplify`, rendered in Lexend)
- 4 one-tap **Accessibility Profiles** in Settings (Blind / Low vision / Dyslexia / Colorblind)
- New `dyslexia_mode` setting persisted in MongoDB
- `prefers-reduced-motion` honored globally
- Fixed nested-button a11y warning in HistoryList

### Feb 2026 — Iteration 4: Linear/Raycast-grade Polish
- Accent shifted from cyan to a calmer **teal `#2DD4BF`** (HSL 172 66 50, AAA on bg)
- Header simplified to plain "AccessLens" wordmark (no logo box)
- Bottom nav reduced to **icon-only with a tiny active dot indicator**
- Scan screen made **frame-first** (no dashboard heading); microcopy: "Point your camera at any printed text."; upload CTA → "Choose from library"
- All 4 corner brackets on scan frame; aspect ratio 3:4 for immersion
- Results mode switcher → pill style; secondary actions (Copy/Save) made quieter
- Settings sections use small uppercase labels; toggles grouped in a divided card
- History items now in single divided card with **relative timestamps** ('5m ago', 'just now')
- `aria-pressed` added to all pill/profile/voice/speed/colorblind buttons (screen-reader feedback)
- `pb-28` on main wrapper to keep last setting row clear of bottom nav

### Tests
- 20/20 backend pytest pass (`/app/backend/tests/backend_test.py`)
- iteration_4.json: 100% backend + 100% frontend visual flows; no console errors

## Color Tokens (current, iteration 4)
| Token | Hex | Notes |
|---|---|---|
| bg | #09090B | App bg (AAA 18.5:1) |
| card | #161618 | Cards/sections (slightly darker than v3) |
| popover | #232325 | Hover / elevated |
| text | #FAFAFA | Primary text |
| text-muted | #B0B0B5 | Lifted from v3 #A1A1AA for better readability |
| accent | #2DD4BF | TEAL — CTAs / active (AAA on bg) |
| accent-foreground | #042F2E | Text on teal |
| border | #29292D | Subtle |
| destructive | #F87171 | Delete actions |
| ring | #2DD4BF | Focus outline |

## Backlog
- **P2**: Per-scan language detection + multilingual TTS voice mapping
- **P2**: Real-time streaming audio for long extractions
- **P2**: Optional Emergent Google Auth for cross-device sync of prefs/history
- **P3**: `replace_one(upsert=True)` for stable settings doc id
- **P3**: PWA support (installable + offline shell) — would make AccessLens a true mobile companion

## Key Files
- `/app/backend/server.py` · `/app/backend/tests/backend_test.py`
- `/app/frontend/src/index.css` · `App.css` · `tailwind.config.js`
- `/app/frontend/src/App.js`
- `/app/frontend/src/components/{Scanner,ResultsDisplay,SettingsPanel,HistoryList}.js`
- `/app/frontend/src/contexts/AccessibilityContext.js`
- `/app/design_guidelines.json`

## Test Reports
- `/app/test_reports/iteration_1.json` (MVP)
- `/app/test_reports/iteration_2.json` (TTS prefs)
- `/app/test_reports/iteration_3.json` (Senior-designer refinement)
- `/app/test_reports/iteration_4.json` (Linear/Raycast polish — 100%)
