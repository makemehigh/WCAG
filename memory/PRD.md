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

## Implemented Features

### MVP (prior session)
- Capture (camera) + upload of label images (`Scanner.js`)
- GPT-5.2 OCR (`POST /api/scan`) with MongoDB persistence
- OpenAI TTS playback (`POST /api/text-to-speech`)
- Scan history list (`GET/DELETE /api/scans`)
- Settings persistence: font size, high contrast, colorblind filters

### Feb 2026 — Iteration 2: TTS Preferences
- Added `tts_voice` (6 voices) + `tts_speed` to settings model
- Voice picker and speed slider in Settings; auto-applied in Play Audio

### Feb 2026 — Iteration 3: Senior-Designer UI Refinement
- **Calm dark theme** (WCAG AAA bg/foreground 18.5:1), one cyan accent (`#22D3EE`)
- Removed all neo-brutalist 2px borders + offset shadows; replaced with subtle
  `border-border` 1px + soft elevations
- **Atkinson Hyperlegible** as default body/heading font; **Lexend** as dyslexia mode font
- **Scan screen**: SVG focus frame with cyan corner brackets, "Point camera at text"
  guidance, scanning sweep animation, cleaner cyan primary + outlined secondary CTAs
- **Results screen**: 3-mode tab switcher
  - **Listen** — large play/pause CTA, shows current voice + speed
  - **Read** — high-contrast extracted text with adjustable size
  - **Simplify** — plain-language rewrite via new `POST /api/simplify` (uses GPT-5.2),
    rendered in Lexend for cognitive accessibility
  - Copy/Download moved to secondary action bar
- **Settings**: 4 one-tap **Accessibility Profiles** (Blind / Low vision / Dyslexia /
  Colorblind) that apply preset bundles; granular controls grouped below
  (Text size / Display toggles / Colorblind filter / Voice / Speed)
- New `dyslexia_mode` setting persisted in MongoDB; applies Lexend + extra spacing
- `prefers-reduced-motion` honored globally
- All interactive elements keep `data-testid` and `:focus-visible` cyan ring
- Fixed nested-button a11y warning in HistoryList (semantic `role="button"` div with keyboard handlers)

### Tests
- 20/20 backend pytest cases pass (`/app/backend/tests/backend_test.py`):
  Simplify (4 cases), Settings + dyslexia_mode (3 cases), TTS validation, scan CRUD
- Frontend testing-agent run: dark theme, all profiles, dyslexia toggle, colorblind
  filters, 3-mode switcher, TTS payload propagation — all PASS

## Color Tokens
| Token | Hex | Notes |
|---|---|---|
| bg-primary | #09090B | App bg (AAA 18.5:1) |
| bg-secondary (card) | #18181B | Cards/sections |
| bg-elevated (popover) | #27272A | Hover/elevated |
| text-primary | #FAFAFA | Headings/body |
| text-secondary | #A1A1AA | Subtitles (AAA large, AA normal) |
| accent | #22D3EE | CTAs / active states |
| accent-foreground | #083344 | Text on accent |
| success | #4ADE80 | — |
| warning | #FBBF24 | — |
| error | #F87171 | Destructive |
| ring | #22D3EE | Focus outline |

## Backlog
- **P2**: Per-scan language detection + multilingual TTS voice mapping
- **P2**: Real-time audio streaming for long extractions
- **P2**: Optional Emergent Google Auth so prefs/history sync across devices
- **P3**: Use `replace_one(upsert=True)` for stable settings doc id
- **P3**: Persist backfilled defaults on read (not just response shaping)

## Key Files
- `/app/backend/server.py`
- `/app/backend/tests/backend_test.py`
- `/app/frontend/src/index.css` — theme tokens, fonts, a11y classes
- `/app/frontend/src/App.css` — scan-frame, sweep, fade-in
- `/app/frontend/tailwind.config.js`
- `/app/frontend/src/App.js`
- `/app/frontend/src/components/Scanner.js`
- `/app/frontend/src/components/ResultsDisplay.js`
- `/app/frontend/src/components/SettingsPanel.js`
- `/app/frontend/src/components/HistoryList.js`
- `/app/frontend/src/contexts/AccessibilityContext.js`
- `/app/design_guidelines.json`

## Test Reports
- `/app/test_reports/iteration_1.json` (MVP)
- `/app/test_reports/iteration_2.json` (TTS prefs — 100%)
- `/app/test_reports/iteration_3.json` (UI refinement — 100%, 1 medium fixed)
