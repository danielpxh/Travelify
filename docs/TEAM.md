# Team & Contributors

Travelify is a Final Year Project for a Bachelor's Degree in Software
Engineering at Asia Pacific University of Technology & Innovation (APU).

## Core

| Role | Name | Responsibilities |
| --- | --- | --- |
| Author / Lead Developer | Daniel Poh Ting Fong | Architecture, full-stack development, AI integration, product direction |

> Add collaborators here as they join. Example row:
> `| Contributor | <name> | <area> |`

## AI assistants (Kiro custom agents)

This project ships specialized Kiro agents to speed up common work. The agent
config files live in `.kiro/agents/` and are **git-ignored** (not committed), so
each team member keeps their own local copy. Recreate them with the
`custom-agent-creator`, or copy from a teammate.

| Agent | Use it for |
| --- | --- |
| **Travelify Feature Dev** | Building/extending app features the project's way |
| **Travelify AI Provider Specialist** | Adding or maintaining AI providers behind the abstraction |
| **Travelify UI/UX Polisher** | Presentational polish, accessibility, responsiveness |

## Working agreement

- **Branching:** feature branches off `main`; open a PR for review.
- **Commits:** conventional style (`feat:`, `fix:`, `chore:`, `docs:`...).
- **Before pushing:** `npx tsc --noEmit` and `npm run build` must pass.
- **Secrets:** never commit real keys. Use `.env.local` (git-ignored) and keep
  `.env.example` up to date when adding a new variable.
- **AI code:** always go through `src/lib/ai`; keep Gemini as the default.

## Contact
- Project email: official.travelify@gmail.com
