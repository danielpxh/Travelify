# Travelify

An AI-powered travel guide web application for planning trips in Malaysia, with
personalized prompts to enhance the user experience.

Final Year Project for a Bachelor's Degree in Software Engineering, Asia Pacific
University of Technology & Innovation (APU).

## Features

- **AI itinerary planner**: a three-step form (where and when, who and budget,
  your style) that generates a day-by-day Malaysian trip. Each day has stops
  to see, eat and do, with meal slots (breakfast, lunch, snack, dinner) and
  the real calendar date.
- **Travel tips**: ask any Malaysia destination question and get practical
  advice with related photos.
- **Travel chatbot**: a quick helper for using the app and short travel
  questions about Malaysia. Longer guides are sent to Tips, and itineraries to
  the Planner.
- **Malaysia-only rule**: prompts and trip locations must name a Malaysian
  state, federal territory or known place. See [RULES.md](RULES.md).
- **Maps & trip detail**: each day is colour-coded on a map with its own
  route, a day filter, and "Show on map" from the itinerary. The result page
  also has a visual timeline with photos, a "Copy day" button, and rough
  travel distances and times between stops.
- **Accounts**: Supabase-backed sign-up, login and saved trips, with a
  "remember me" option.

## Tech stack

**Framework and UI:** Next.js 15 (App Router) · React 19 · TypeScript ·
Tailwind CSS · Radix UI primitives (shadcn/ui-style components) · Ant Design
(`antd`) · lucide-react and react-icons · framer-motion · next-themes ·
react-spinners.

**Forms and data:** react-hook-form with zod · date-fns · qrcode.react.

**Maps:** Leaflet with react-leaflet, using OpenStreetMap tiles.

**Backend and data:** Supabase (`@supabase/supabase-js` and
`@supabase/auth-helpers-nextjs`) for auth and Postgres.

**AI:** Google Gemini (`@google/generative-ai`) for all AI features. The
OpenAI SDK is still installed for the provider abstraction, but it is not
used at runtime.

**Other services:** Unsplash (photos), OpenCage (location check for Tips),
EmailJS (newsletter and contact forms), and Dialogflow (legacy, no longer used
by the chat).

## Getting started

### 1. Install dependencies
```bash
npm install
```
> This project sets `legacy-peer-deps=true` in `.npmrc` to tolerate some
> inherited packages with older React peer ranges.

### 2. Configure environment
Copy the template and fill in your own keys:
```bash
cp .env.example .env.local
```
At minimum, set `GEMINI_API_KEY`, and the Supabase keys described below. See
`.env.example` for the full list. Optional keys (Unsplash as `IMAGE_API_KEY`,
OpenCage as `OPENCAGE_API_KEY`) enable photos and the Tips location check.

### 2b. Set up the database (Supabase)
Travelify uses Supabase for auth and data. To create the backend:
1. Create a new project at https://supabase.com/dashboard
2. Open the SQL Editor, paste the contents of `supabase/schema.sql`, and run it.
   If you already have an older database, run only the `alter table` lines at
   the bottom of the file, which add the `start_date` and `meal` columns.
3. From Project Settings > API, copy into `.env.local`:
   - Project URL into `NEXT_PUBLIC_SUPABASE_URL`
   - Publishable key into `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (browser-safe)
   - Secret key into `SUPABASE_SECRET_KEY` (server-only; never prefix it with
     `NEXT_PUBLIC_`)

   Older projects may show the legacy anon and service_role keys. These still
   work as `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`.

### 3. Run the dev server
```bash
npm run dev
```
Open http://localhost:3000.

### 4. Build for production
```bash
npm run build && npm start
```

## AI provider

Travelify runs on **Google Gemini** only. Planner, Tips and the chatbot all
call `getAIProvider()` in `src/lib/ai/index.ts`, which always returns Gemini.
The OpenAI implementation remains in `src/lib/ai/openai.ts` but nothing calls
it.

- Set the model with `GEMINI_MODEL`. The default is in
  `src/lib/ai/gemini.ts`. Google retires models over time, so if you see a 404
  about a model, set `GEMINI_MODEL` to a current one from Google's list.

## Project layout

```
src/app/          pages and API routes (App Router)
src/components/   UI components (feature folders, shared UI in ui/)
src/lib/ai/       AI provider layer (Gemini; OpenAI kept but unused)
src/lib/          Supabase clients, Malaysia rules (malaysia.ts), text helpers
supabase/         database schema
docs/             roadmap, technical roadmap, team docs, SDG mapping, drafts
RULES.md          project rules, including the Malaysia-only rule
CHANGELOG.md      release notes
```

## Sustainable Development Goals

As a Final Year Project, Travelify aligns with these UN SDGs. Primary:
**SDG 8 (Decent Work and Economic Growth)** through support for local tourism
economies, and **SDG 9 (Industry, Innovation and Infrastructure)** through
applied AI and accessible web technology. Secondary: SDG 10, 11, and 12. See
[docs/SDG.md](docs/SDG.md) for the full mapping.

## Documentation
- [Product roadmap](docs/ROADMAP.md)
- [Technical roadmap & tech debt](docs/TECHNICAL_ROADMAP.md)
- [Team & contributors](docs/TEAM.md)
- [Sustainable Development Goals](docs/SDG.md)
- [Project rules](RULES.md)
- [Changelog](CHANGELOG.md)

## Security notes
- Never commit secrets. `.env`, `.env.local`, `secret.txt`, and
  `dialogflow-credentials.json` are git-ignored.
- Keys committed before v0.2.0 remain in git history and should be rotated.
  This includes the Gemini key from earlier commits, which Google has already
  blocked.

## License
See [LICENSE](LICENSE).
