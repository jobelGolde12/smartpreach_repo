# SmartPreach Documentation System

**Status:** Active  
**Last Reviewed:** 2026-08-29  
**Based On:** Full codebase analysis of https://github.com/jobelGolde12/smartpreach_repo.git  
**Purpose:** Long-term technical roadmap, improvement system, development guide, maintenance reference, and task backlog for human developers and AI agents.

---

## Purpose of This Documentation

This documentation system captures the **current state** of the SmartPreach codebase, identifies gaps, bugs, technical debt, and provides actionable priorities and implementation guidance. It is designed so that both human developers and AI agents can:

1. Understand what the application currently does.
2. Know what is broken or incomplete.
3. Follow a prioritized backlog of concrete tasks.
4. Preserve architecture and conventions while making changes.

**Do not treat this as generic advice.** All statements are derived from inspection of the actual source files.

---

## How the Documentation Is Organized

| Folder | Contents |
|--------|----------|
| [project/](project/) | Overview, architecture, structure, tech stack, dependencies, application flow, analysis summary |
| [features/](features/) | Current features inventory, status matrix, missing features, enhancements, future features |
| [improvements/](improvements/) | Code, architecture, UI/UX, performance, accessibility, DX, scalability |
| [fixes/](fixes/) | Known issues, potential bugs, technical debt, security, reliability |
| [implementation/](implementation/) | Next steps, roadmap, priorities, feature guides, refactoring & migration plans |
| [frontend/](frontend/) | Frontend architecture, components, pages/routes, state, styling, UI guidelines |
| [backend/](backend/) | Backend architecture, API docs, services, auth (none), error handling |
| [database/](database/) | Schema, data flow, migrations, improvements |
| [security/](security/) | Overview, secrets, auth/authz, recommendations |
| [testing/](testing/) | Current coverage (none), strategy, recommended tests |
| [deployment/](deployment/) | Overview, environments, build, CI/CD, improvements |
| [maintenance/](maintenance/) | Guide, dependency updates, monitoring, logging, backup |
| [tasks/](tasks/) | Immediate, short/medium/long-term tasks, backlog |
| [ai-agent/](ai-agent/) | Rules, workflow, task execution guide for AI agents |

---

## Recommended Reading Order

1. [Project Overview](project/overview.md) — what the app is and current state
2. [Architecture](project/architecture.md)
3. [Current Features](features/current-features.md) + [Feature Status](features/feature-status.md)
4. [Known Issues](fixes/known-issues.md) + [Technical Debt](fixes/technical-debt.md)
5. [Implementation Priorities](implementation/implementation-priorities.md)
6. [Implementation Roadmap](implementation/implementation-roadmap.md)
7. [Immediate Tasks](tasks/immediate-tasks.md) + [Backlog](tasks/backlog.md)
8. [AI Agent Guide](ai-agent/implementation-instructions.md)

---

## Current Project Status (Summary)

| Aspect | Status |
|--------|--------|
| Maturity | Early / MVP — functional core verse search & display |
| Core search + display | Working |
| Bible Navigator | Working (browse books → chapters → verses) |
| Dark mode | Working (ThemeProvider + CSS variables) |
| Translation (Tagalog) | Partial (MyMemory API, English↔Tagalog) |
| AI suggestions | Partial (Ollama optional + keyword fallbacks) |
| Favorites / recent | Backend present; UI wiring incomplete / limited |
| Settings | UI present; many controls are local state only (not persisted) |
| Notes | Placeholder ("Coming soon") |
| Auth | None |
| Tests | None |
| CI/CD | None |
| .env.example | Missing from repository |

---

## Highest Priorities Right Now

1. **Stabilize data layer** — ensure Turso/local DB init is reliable; wire favorites/recent into UI fully.
2. **Fix UI navigation inconsistencies** — duplicate/confusing back buttons in Bible Navigator path; mobile drawer behavior.
3. **Persist user preferences** — font size, language, theme preferences beyond ephemeral client state.
4. **Add .env.example and harden env handling** — document required vars without exposing secrets.
5. **Add basic automated tests** and a minimal CI check (lint + typecheck + build).
6. **Improve search UX** — debounce (README claims 300ms; `SearchBar` currently has none).

See [Immediate Tasks](tasks/immediate-tasks.md) for actionable items.

---

## Instructions for Updating Documentation

- After implementing a task, update the relevant feature status, task status, and known-issues entries.
- Prefer specific file paths and component names over generic advice.
- Mark unverified claims as `Status: Needs Verification`.
- Keep task IDs unique (`TASK-001`, `TASK-002`, …).
- Cross-link related documents.

---

## Related Entry Points in Code

- App entry: `app/page.tsx` (client home)
- Layout / theme: `app/layout.tsx`, `src/components/ThemeProvider.tsx`
- API: `app/api/verses/route.ts`, `app/api/translate/route.ts`, `app/api/ai-suggestions/route.ts`
- Data: `src/lib/turso.ts`, `src/lib/serverActions.ts`, `src/lib/bibleApi.ts`
- Security helpers: `src/lib/security.ts`

---

**Last full codebase review:** 2026-08-29
