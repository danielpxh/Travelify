# Travelify // Travelify AI

An AI-powered travel guide web application for planning trips in Malaysia, with
personalized prompts to enhance the user experience.

Final Year Project for a Bachelor's Degree in Software Engineering, Asia Pacific
University of Technology & Innovation (APU).

## Features

- **AI itinerary planner**: generate a day-by-day Malaysian trip from your
  dates, budget, companions, activities, food preferences, interests, and
  must-see spots.
- **Travel tips**: ask any Malaysia destination question and get local,
  practical advice with related images.
- **Choose your AI**: pick the AI model powering each request. **Google Gemini
  is the default**; **OpenAI** is available as an alternative, and the
  abstraction is built to add more (e.g. Anthropic, local models) easily.
- **Maps & trip detail**: places, restaurants, and activities plotted on a map.
- **Accounts**: Supabase-backed auth and saved trips.

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · shadcn/ui ·
framer-motion · Supabase · Google Gemini + OpenAI.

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
At minimum, set `GEMINI_API_KEY` (the default provider). Set `OPENAI_API_KEY`
too if you want the OpenAI option to appear. See `.env.example` for the full
list.

### 2b. Set up the database (Supabase)
Travelify uses Supabase for auth and data. To create the backend:
1. Create a new project at https://supabase.com/dashboard
2. Open the SQL Editor, paste the contents of `supabase/schema.sql`, and run it.
3. From Project Settings > API, copy into `.env.local`:
   - Project URL into `NEXT_PUBLIC_SUPABASE_URL`
   - anon public key into `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - service_role key into `SUPABASE_SERVICE_ROLE_KEY` (server-only; do not
     prefix with `NEXT_PUBLIC_`)

### 3. Run the dev server
```bash
npm run dev
```
Open http://localhost:3000.

### 4. Build for production
```bash
npm run build && npm start
```

## Choosing the AI provider

- The default is **Gemini**. Override the global default with
  `AI_DEFAULT_PROVIDER=openai` in your env.
- Users can also pick a provider per request via the in-app selector on the
  Plan and Tips pages. Only providers with a configured API key are offered.
- Model names are env-configurable: `GEMINI_MODEL`, `OPENAI_MODEL`.

## Project layout

```
src/app/          pages and API routes (App Router)
src/components/    UI components (feature folders + shadcn/ui in ui/)
src/lib/ai/        AI provider abstraction (Gemini, OpenAI, factory)
src/lib/           Supabase clients and utilities
docs/              roadmap, technical roadmap, team docs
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

## Security notes
- Never commit secrets. `.env`, `.env.local`, `secret.txt`, and
  `dialogflow-credentials.json` are git-ignored.
- Keys committed before v0.2.0 remain in git history and should be rotated.

## License
See [LICENSE](LICENSE).
