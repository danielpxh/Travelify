# Changelog

All notable changes to Travelify are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.1.0] - 2026-12-21

### Added
- Shared login state for the whole site. The header and footer now live in the root layout, so they no longer reload between pages.
- Travelify loader when switching tabs, going Home, and signing in, plus loading screens for each route.
- Trip timeline with photos (Unsplash), with a spinner while each day's photo loads.
- Meal slots (breakfast, lunch, snack, dinner) for each day, saved per restaurant. Needs the `restaurant.meal` column (see `supabase/schema.sql`).
- Per-day "Open route" (Google Maps) and "Add to calendar" (.ics) buttons, plus "Add whole trip to calendar".
- Trip date range on the result banner.
- Reusable `Spinner` component.
- Supabase keep-alive GitHub Actions workflow (`.github/workflows/supabase-keepalive.yml`) that pings the database every 3 days so the free project does not pause.
- Password visibility toggle and "remember me" on login (231ff98).
- Verify-email toast on signup, brand banners, Tips navigation, page loader, and a richer planner (a7109cb).
- Draggable Travelify chat widget (958a080).
- Publishable/secret Supabase key support (87bbcd9).

### Changed
- Server Supabase clients now use `@supabase/ssr`; `@supabase/auth-helpers-nextjs` is removed. This clears the Next.js 15 `cookies()` warning.
- Stops are looked up by name with OpenCage, so map pins land on real places. The AI's coordinates are kept only as a fallback.
- The planner prompt asks for each day's stops to be grouped within about 15 km.
- The header shows its links and login and theme controls straight away, and remembers the last login state.
- Dark theme tuned: background, card, muted text and border colours, and the footer uses the theme background.
- Dev server uses Turbopack, and `lucide-react`, `react-icons` and `antd` imports are optimized.
- Planner, Tips and Chat use Gemini only. The OpenAI provider picker is removed from the Planner and Tips pages, and `getAIProvider()` always returns Gemini.
- Login check (`isUserAuthenticated`) is cached for 60 seconds, shared between Header, Footer and pages, and cleared on Supabase auth changes. Logged-out and failed results are not cached.
- Removed fixed loading delays (2 s login, 550 ms on other pages), so pages render as soon as they are ready.
- Next.js 15.5.29 and React 19.3.1 (b1dc2af, security fixes).

### Fixed
- Map markers that share a spot are spread out, so every stop number shows.
- Hydration error on the theme icon in the header.
- Invalid footer background class (`bg-zinc-850`).
- Ant Design stylesheet import order, which Turbopack rejected.
- Lint warnings: hook dependencies and an unescaped apostrophe.
- Email rate-limit handling, donate-page hydration, and auto-creating the `users` row on signup (56e6874).
- Nested HTML layouts, favicon, and footer/hero polish (c8a23ef).

### Removed / Moved
- Old draft `.txt` files moved out of `src/` into `docs/drafts/`.

## [1.0.0] - 2026-12-12

- Colourful travel redesign, AI chat and brand logo (30cb5b2).
- Supabase schema and service-role fix (b9f1dc1).

## [0.2.0]

- Roadmaps, team doc, README and UI polish (4ca3919).

## [0.1.0]

- Initial release.
