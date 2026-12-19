# Changelog

All notable changes to Travelify are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased] (planned as 1.1.0)

### Added
- Supabase keep-alive GitHub Actions workflow (`.github/workflows/supabase-keepalive.yml`) that pings the database every 3 days so the free project does not pause.
- Password visibility toggle and "remember me" on login (231ff98).
- Verify-email toast on signup, brand banners, Tips navigation, page loader, and a richer planner (a7109cb).
- Draggable Travelify chat widget (958a080).
- Publishable/secret Supabase key support (87bbcd9).

### Changed
- Planner, Tips and Chat use Gemini only. The OpenAI provider picker is removed from the Planner and Tips pages, and `getAIProvider()` always returns Gemini.
- Login check (`isUserAuthenticated`) is cached for 60 seconds, shared between Header, Footer and pages, and cleared on Supabase auth changes. Logged-out and failed results are not cached.
- Removed fixed loading delays (2 s login, 550 ms on other pages), so pages render as soon as they are ready.
- Next.js 15.5.29 and React 19.3.1 (b1dc2af, security fixes).

### Fixed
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
