# Smart Preach – Future Features Roadmap

**Project:** Smart Preach (Church Preaching Web App)  
**Stack:** Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Turso (libSQL), bible-api.com, Server Actions  
**Date:** 2026-08-29  

This roadmap proposes **10 high-value features** derived from a full audit of the current codebase. Features are ordered by recommended delivery sequence and balanced across **quick wins**, **core user capabilities**, and **advanced technical enhancements**.

| # | Feature | Priority | Complexity | Category | Est. Effort |
|---|---------|----------|------------|----------|-------------|
| 01 | Offline Bible Cache & PWA Hardening | High | Medium | Reliability / UX | 1–2 weeks |
| 02 | Multi-Translation Support + Parallel View | High | Medium–High | Core User Feature | 2–3 weeks |
| 03 | Sermon Outline & Notes Workspace | High | Medium | Core User Feature | 2 weeks |
| 04 | Verse Playlist / Sermon Series Mode | High | Medium | Core User Feature | 1.5–2 weeks |
| 05 | Multi-Device Presentation Sync | Medium–High | High | Advanced / UX | 3–4 weeks |
| 06 | Advanced Full-Text Search & Concordance | Medium | Medium | Performance / UX | 1.5–2 weeks |
| 07 | Keyboard Shortcuts & Accessibility Overhaul | Medium | Low–Medium | Quick Win / A11y | 1 week |
| 08 | Favorites Collections & Tags | Medium | Low–Medium | Core User Feature | 1–1.5 weeks |
| 09 | Voice Search & Hands-Free Control | Medium | Medium | UX / Accessibility | 1.5–2 weeks |
| 10 | Pastor Analytics Dashboard | Low–Medium | Medium | Insights / Advanced | 2 weeks |

## Priority Legend
- **High** – Directly improves live preaching reliability or primary workflow.
- **Medium–High** – Significant differentiator once core stability is solid.
- **Medium** – Strong quality-of-life or power-user value.
- **Low–Medium** – Valuable for retention and product insight; can follow core features.

## Recommended Phasing
1. **Phase 1 (Stability & Quick Wins):** 01, 07, 08  
2. **Phase 2 (Core Preaching Workflow):** 02, 03, 04  
3. **Phase 3 (Power Features):** 06, 09  
4. **Phase 4 (Scale & Differentiation):** 05, 10  

## Current Codebase Snapshot (Relevant Gaps)
- Single translation focus (KJV + ad-hoc Tagalog via MyMemory).
- No offline guarantee; relies on bible-api.com and network.
- Favorites exist but are flat (no collections/tags).
- Left sidebar has placeholder “notes” view but no real outline system.
- No playlist / sequenced presentation mode.
- No cross-device control for pastor ↔ projector setups.
- Search is keyword/reference + limited local map; no true concordance or FTS ranking.
- Limited documented keyboard shortcuts and ARIA patterns.
- No usage analytics beyond raw search_logs table.

Each feature has a dedicated specification file (`01-…` through `10-…`) containing executive summary, user story, acceptance criteria, technical architecture, implementation steps, and risks.
