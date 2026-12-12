# Travelify Roadmap

Travelify is an AI-powered travel planner focused on Malaysia. It generates
day-by-day itineraries, answers destination questions, and maps out places,
restaurants, and activities. This roadmap tracks where the project has been and
where it is going.

Versioning follows [Semantic Versioning](https://semver.org/) (`MAJOR.MINOR.PATCH`).
While the project is pre-1.0, minor versions may include notable feature work.

---

## Released

### v0.1.0 — Inherited baseline
The original Final Year Project state, largely inherited code.

- Next.js 15 (App Router) + React 19 + TypeScript + Tailwind
- Supabase authentication and data
- AI trip planner and travel tips via Google Gemini
- Dialogflow-based chat widget
- Pages: home, plan, trips, trip detail, tips, dashboard, auth, legal pages
- App lived under `mproj/travelify/`

---

## In progress

### v0.2.0 — Travelify 2.0: structure, security, and multi-provider AI
The first upgrade pass. Focus: a healthier codebase and flexible AI.

- **Restructure:** app moved from `mproj/travelify/` to the repository root
  (history preserved via `git mv`).
- **Security hardening:** stopped tracking `.env`, `secret.txt`, and
  `dialogflow-credentials.json`; added `.env.example`; ignored IDE and agent
  config. (Action still required: rotate previously committed keys.)
- **Multi-provider AI:** a provider abstraction (`src/lib/ai`) supporting
  **Gemini (default)** and **OpenAI**, selectable per request from the UI.
- **Model fix:** replaced the retired `gemini-pro` model with a current,
  env-configurable model.
- **Planner quality:** the itinerary prompt now uses the traveler's
  "interests" and "must-see destinations" inputs (previously ignored).
- **UI/UX polish:** see `docs/TECHNICAL_ROADMAP.md` for specifics.

---

## Planned

### v0.3.0 — Trust and depth
- Add a third AI provider (Anthropic Claude or a local Ollama option).
- Replace the retired Dialogflow chat with an in-app AI assistant built on the
  provider abstraction, so chat honors the user's provider choice.
- Save and edit generated itineraries; let users regenerate a single day.
- Richer trip detail: weather, currency, and opening-hours enrichment using the
  already-provisioned OpenWeatherMap / ExchangeRate / OpenTripMap keys.

### v0.4.0 — Collaboration and sharing
- Shareable public trip links.
- Collaborative trips (invite a friend to edit).
- Export itinerary to PDF / calendar.

### v1.0.0 — Production ready
- Full accessibility pass (WCAG AA) and mobile QA.
- Automated tests (unit for the AI layer, e2e for the plan flow).
- Observability: structured logging and error reporting.
- Rate limiting and abuse protection on AI routes.
- Resolve outstanding dependency vulnerabilities.

---

## Known issues / tech debt
Tracked in `docs/TECHNICAL_ROADMAP.md`. Highlights:
- The Supabase service-role key is read from a `NEXT_PUBLIC_` variable, which
  risks client exposure. Should move to a server-only variable.
- Dependency audit reports several vulnerabilities inherited from the baseline.
- Leftover `.txt` scratch files sit next to real components in `src/components`.
