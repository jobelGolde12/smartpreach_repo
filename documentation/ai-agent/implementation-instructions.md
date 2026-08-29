# AI Agent Implementation Instructions

**Status:** Active  
**Last Reviewed:** 2026-08-29  
**Purpose:** Rules and guidance for AI agents modifying this codebase.

---

## Core Rules

1. **Read before write.** Inspect the actual files listed in a task before changing them.
2. **Preserve behavior.** Do not rewrite working verse search/display paths unless the task requires it.
3. **Minimal diffs.** Prefer the smallest change that satisfies acceptance criteria.
4. **Reuse existing patterns.** Match naming, Tailwind usage, server action style, and API sanitize/rate-limit patterns already in the repo.
5. **No new dependencies** unless the task explicitly requires them and justifies the addition.
6. **Never commit secrets.** Do not put real Turso tokens or API keys in files. Use `.env.example` placeholders only.
7. **Do not delete documentation/** or existing features casually.
8. **Update docs after implementation.** Mark task status, adjust feature matrix, and note residual risks.
9. **TypeScript strict.** Keep types honest; avoid `any` unless already present and unavoidable.
10. **Client/server boundary.** Respect `'use client'` and `'use server'`; do not import server-only modules into client components without proper patterns.

---

## Architecture Constraints

- App Router under `app/`; shared code under `src/`.
- Path alias `@/` → `src/`.
- External verse source of truth is bible-api.com + small local map + Turso cache — do not assume a full local Bible exists yet.
- Security helpers in `src/lib/security.ts` must remain on all user-input API routes.

---

## When Stuck

- Mark items `Status: Needs Verification` in docs rather than inventing behavior.
- Prefer soft-fail UX (return empty / original text) consistent with translate and AI routes.
- Ask for human clarification only when a task is contradictory; otherwise choose the safer preaching-stability option.

---

## Related

- [Codebase Rules](codebase-rules.md)
- [Development Workflow](development-workflow.md)
- [Task Execution Guide](task-execution-guide.md)
