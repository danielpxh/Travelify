# Travelify rules

This file explains the rules the app follows. The code is the source of truth,
so when a rule changes, update the code and this file together.

## Malaysia-only rule

Travelify only plans trips and answers questions about Malaysia.

**Where the rule lives:** [src/lib/malaysia.ts](src/lib/malaysia.ts)

It holds three lists:
- `MALAYSIA_STATES`: the 13 states.
- `MALAYSIA_FEDERAL_TERRITORIES`: Kuala Lumpur, Putrajaya and Labuan.
- `MALAYSIA_PLACES`: "Malaysia", common alternative names (such as "Pulau Pinang") and popular places (such as "Langkawi").

`mentionsMalaysia(text)` returns true if the text contains any of these names as a whole word, ignoring case.

**Where it's used:**
- **Planner** (From and To fields): the form only accepts text that passes `mentionsMalaysia`. The suggestion list shows every state and federal territory.
- **Planner server** ([src/app/api/generate-trip/route.ts](src/app/api/generate-trip/route.ts)): rejects the request if From or To does not pass `mentionsMalaysia`. This runs on the server, so it cannot be skipped from the browser.
- **Tips** ([src/app/api/generate-tips/route.ts](src/app/api/generate-tips/route.ts)): a prompt passes if `mentionsMalaysia` is true. Otherwise the app asks the OpenCage geocoder whether the location is in Malaysia.
- **Chat** ([src/app/api/chat/route.ts](src/app/api/chat/route.ts)): the assistant is instructed to cover Malaysia only and to politely decline other countries. This is a soft rule, since the AI decides the reply, so it is not a hard block.

**To add a place:** add its name to `MALAYSIA_PLACES` in `src/lib/malaysia.ts`. Nothing else needs changing.

## Other rules

- **Names shown to users:** first name, else the first word of the full name, else the part of the email before the `@`. The email address is never displayed.
- **Login check:** cached for 60 seconds, then checked again. Logged-out and failed results are never cached. See `src/lib/auth.ts`.
- **AI provider:** all AI features (Planner, Tips, Chat) use Gemini. See `src/lib/ai/index.ts`.
- **Secrets:** API keys are never committed. Keep them in `.env.local` locally and in Vercel's Environment Variables for deployments.
