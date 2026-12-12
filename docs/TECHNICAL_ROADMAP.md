# Technical Roadmap & Tech Debt

Engineering-focused companion to `ROADMAP.md`. This is the running list of
architectural improvements, known issues, and cleanup work.

## Architecture overview

```
src/
  app/                 Next.js App Router pages + API routes
    api/
      ai-providers/    GET: lists configured AI providers + the default
      generate-trip/   POST: builds an itinerary, persists to Supabase
      generate-tips/   POST: destination advice + related images
      dialogflow/      POST: legacy chat (to be replaced)
      subscribe/       POST: newsletter
  components/
    ai/                AIProviderSelect (provider picker)
    ui/                shadcn/ui primitives
    <feature>/         feature components (plan, tips, trips, ...)
  lib/
    ai/                AI provider abstraction (see below)
    supabaseClient.ts  browser Supabase client
    supabase-admin.ts  service-role client (server only)
```

### AI provider abstraction (`src/lib/ai`)
The single place the app talks to AI backends.

- `types.ts` — the `AIProvider` interface, provider id union, labels, errors.
- `gemini.ts` — Google Gemini implementation (the default).
- `openai.ts` — OpenAI implementation.
- `index.ts` — `getAIProvider(requested?)` factory with fallback chain:
  `requested -> AI_DEFAULT_PROVIDER -> gemini -> any configured`.

**Rule:** route handlers depend on this layer only, never on a vendor SDK
directly. Adding a provider is a four-step change documented in the
`Travelify AI Provider Specialist` Kiro agent.

## Known issues (prioritized)

### High
1. **Service-role key exposure risk.** `src/lib/supabase-admin.ts` reads
   `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY`. Anything `NEXT_PUBLIC_` is shipped
   to the browser. Rename to a server-only `SUPABASE_SERVICE_ROLE_KEY` and
   confirm this module is only imported server-side.
2. **Leaked credentials in git history.** The baseline committed real keys.
   Rotate every key (Supabase, OpenAI, Gemini, Resend, Unsplash, OpenCage,
   etc.) in each provider's dashboard. `.gitignore` now prevents re-adding
   them, but history still contains the old values.
3. **Dependency vulnerabilities.** `npm audit` reports inherited issues. Triage
   and patch without breaking React 19 compatibility.

### Medium
4. **Legacy Dialogflow chat.** Dialogflow Agent (ES) is a sunsetting product
   and needs committed JSON credentials. Replace the chat with an in-app
   assistant on the AI abstraction so it honors provider choice.
5. **Debug logging in production paths.** `supabase-admin.ts` logs on import.
   Remove or gate behind a dev check.
6. **Peer-dependency drift.** `.npmrc` sets `legacy-peer-deps=true` to tolerate
   inherited packages with React <=18 peer ranges. Revisit as packages publish
   React 19-compatible releases and remove the flag when possible.

### Low
7. **Scratch files in `src`.** `Plan.txt`, `Plan2.txt`, `route1.txt`,
   `Tips_gui.txt`, `TravelDestination.txt`, `TravelPreferencesForm.txt`,
   `route_new.txt` are leftover notes living beside real code. Move to `docs/`
   or delete.
8. **Hardcoded Dialogflow project id** in the route. Move to env.

## UI/UX improvements (v0.2.0 pass)
- Provider picker (`AIProviderSelect`) on Plan and Tips.
- (Further polish lands incrementally; keep changes presentational and themed.)

## Validation checklist (run before merging)
- [ ] `npx tsc --noEmit` passes
- [ ] `npm run build` succeeds
- [ ] `npm run lint` has no new errors
- [ ] Manual smoke test of the Plan flow with Gemini and with OpenAI
