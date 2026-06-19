# Compass — Decision Intelligence Platform

## Original Problem Statement
Build "Compass" — a luxury cinematic interactive experience (Awwwards/Framer caliber) for an AI-powered Decision Intelligence Platform. Not a SaaS dashboard. Not a productivity app. A mirror.

Tagline: *Learn from your decisions. Discover who you're becoming.*

Color: #09090B / #111113 / #F8F7F4 / accent #C9A86A / highlight #4FD1FF.
Typography: Cormorant Garamond editorial headings + Outfit body + JetBrains Mono numerics.
Stack: FastAPI + MongoDB + React + Framer Motion. Claude Sonnet 4.5 via emergentintegrations universal key.

## Architecture

### Backend (`/app/backend/server.py`)
- `GET /api/` — health
- `POST /api/compass/generate` — accepts 5 reflections → calls Claude Sonnet 4.5 → returns CompassResponse (strengths, blind_spots, decision_style, growth_opportunities, suggested_next_step, operating_manual, future_letter). Includes deterministic fallback if LLM call fails.
- `GET /api/compass/{id}` — fetch a previously generated Compass.
- MongoDB collection: `compass_results` (id, session_id, input, result, created_at).

### Frontend
- `/` — Home: hero with animated decision network, 5 editorial scroll-storytelling sections (Forget, Generating Data, Patterns constellation, Personal Operating Manual dossier, Demo / Aarav Journey + Dashboard + Decision Detail), Future Self letter, footer.
- `/generate` — Cinematic 5-question wizard with progress hairline, autofocus, Enter-to-continue, and a blurred-radial "Compass · reading" analyzing overlay (rolling messages held ~5s).
- `/compass/:id` — Premium Result page: decision style quote, strengths/blind spots/growth columns, gold suggested-next-step block, mini operating manual grid, the personalized future letter (blur-to-focus reveal), regenerate / return CTAs.

### Visual System
- Cormorant Garamond (italic emphasis for the gold-accented phrases).
- Film grain overlay (`Grain` component, mix-blend overlay).
- Decision Network (custom canvas particle constellation, cyan + sparse gold nodes).
- Custom hairlines, eyebrow labels in JetBrains Mono uppercase, gold underline reveals, radial glows used sparingly.
- All sections use Framer Motion reveal (whileInView, viewport once, ease [0.16,1,0.3,1]).

## What's Implemented (Dec 2025)
- Full landing scroll experience (hero → 5 sections → demo → guest journey/dashboard/decision detail → future self)
- Generate My Compass 5-question wizard with cinematic AI analysis sequence
- Claude Sonnet 4.5 personalized analysis returning JSON (strengths, blind spots, decision style, growth, next step, mini operating manual, future letter)
- Session-anonymous persistence in Mongo, deep-linkable result pages
- Premium typography, color, motion system per design guidelines
- Decision Journal: log decisions with stakes/reversibility/confidence/category, return later to reflect with actual outcome + lessons, AI-surfaced patterns from the user's own logged data
- **Multi-page restructure (Iter 3):** Home is a focused landing with "Three doors". Long-scroll content is now split into routes: `/story/:chapter` (5 chapters with chapter rail, prev/next + arrow-key navigation, smooth blur-to-focus transitions) and `/guest` (Aarav case study).
- **MCQ flow (Iter 3):** Generate now has 10 steps — 5 open reflections + 5 multiple-choice signals (under-pressure, regret pattern, failure response, source of best decisions, relationship with risk). MCQs auto-advance.
- **Rich personalized map result (Iter 3):** `/compass/:id` now renders a full map: headline, decision climate, 5 decision metrics, growth arc chart, category distribution, strength trajectory, constellation viz, strengths/blind/growth columns, suggested next step, mini operating manual, future letter, and a heartfelt "A note from Yash".
- Tested end-to-end (Iter 3: backend 27/27, frontend 41/41 critical flows green)

## Backlog
- P1: Email capture to save & revisit a Compass across sessions
- P1: Decision-logging interface (add real decisions over time, surface patterns)
- P2: Social share image for a Compass result (auto-generated dossier card)
- P2: Compare two compasses (now vs 6 months from now)
- P2: Audio reading of the Future Self letter (OpenAI TTS)
