# EXECUTION PROMPT — SmartPreach Documentation Plan Implementation

## Role
You are an implementation agent working in the SmartPreach repository. Your job is to **execute the prioritized plan** documented under `documentation/`, implement the work in the codebase, and **keep documentation task status synchronized** so every completed item is visibly marked as done.

## Non-negotiable rules
1. Read `documentation/` before changing code — especially:
   - `documentation/README.md`
   - `documentation/project/overview.md`
   - `documentation/implementation/implementation-roadmap.md`
   - `documentation/implementation/implementation-priorities.md`
   - `documentation/tasks/immediate-tasks.md`
   - `documentation/tasks/backlog.md`
   - `documentation/ai-agent/codebase-rules.md`
   - `documentation/ai-agent/development-workflow.md`
2. Follow `documentation/ai-agent/implementation-instructions.md` and codebase rules.
3. **Minimal diffs.** Preserve existing verse search → select → display → fullscreen behavior.
4. **No secrets.** Never commit real Turso tokens or API keys. Only placeholders in `.env.example`.
5. Do not delete or gut existing features.
6. After each completed task (or discrete sub-deliverable), **immediately update documentation** to mark it done (see “Status update protocol” below).
7. Prefer Phase 1 / Critical & High tasks first (TASK-001 → TASK-005), then medium tasks if time allows.
8. Run available checks when possible: `npm install`, `npm run lint`, `npm run build`. Record failures in docs if they cannot be fixed in-scope.

---

## Status update protocol (REQUIRED)

Whenever you complete work, update docs so progress is unambiguous:

### A. Task backlog (`documentation/tasks/backlog.md`)
For each finished task:
- Set `## Status` from `Not Started` → **`Completed`**
- Check every acceptance criterion:
  - Change `- [ ]` → **`- [x]`**
- Optionally add a short line under the task:
  - `**Completed on:** YYYY-MM-DD`
  - `**Files changed:** path1, path2`

### B. Immediate tasks (`documentation/tasks/immediate-tasks.md`)
- Mark each finished priority with **`✅ DONE`** next to the title or Priority line.
- Example: `## 1. Add \`.env.example\` … ✅ DONE`

### C. Short / medium / long-term lists
- In `short-term-tasks.md`, `medium-term-tasks.md`, `long-term-tasks.md`:
  - Prefix completed lines with **`[x]`** or **`✅`**

### D. Feature status (`documentation/features/feature-status.md`)
- When a feature becomes usable end-to-end, update the matrix row (Status / Completeness / Notes).

### E. Known issues (`documentation/fixes/known-issues.md`)
- For fixed issues, add at top of the issue section:
  - `## Resolution: Fixed`
  - `**Fixed in:** TASK-XXX / brief note`
- Or move fixed items to a “Resolved” subsection and mark **Resolved**.

### F. Roadmap (`documentation/implementation/implementation-roadmap.md`)
- Check off completed Phase 1 (and later) bullet items with `- [x]`.

### G. Optional progress log
- Create or append `documentation/tasks/progress-log.md` with dated entries:
  - Date, TASK-ID, summary, files touched, validation result.

**Do not leave completed work still showing “Not Started” or unchecked boxes.**

---

## Implementation order (execute in sequence)

### Phase A — Critical DX & reliability

#### TASK-001 — Add `.env.example` and align README
**Do:**
1. Grep the repo for all `process.env.` usages.
2. Create root `.env.example` with placeholders only, e.g.: