# Task Execution Guide

**Status:** Active  
**Last Reviewed:** 2026-08-29  

## Interpreting the Backlog

- Tasks live in `documentation/tasks/backlog.md` with IDs `TASK-001` …
- Dependencies: if TASK-A depends on TASK-B, complete B first.
- Priority Critical/High before Medium/Low unless blocked.

## Required Agent Behavior

1. Read dependencies and related files listed on the task.
2. Verify existing behavior (do not assume README is correct — verify code).
3. Avoid assumptions about env values; use placeholders.
4. After completion, set task **Status** to `Completed` in backlog (or note partial).
5. If blocked, document blocker under the task and in known-issues.

## Definition of Done (per task)

- Acceptance criteria checkboxes satisfied  
- No new TypeScript errors introduced intentionally  
- Docs updated where behavior/status changed  
- Secrets not committed  

---

## Related

- [Backlog](../tasks/backlog.md)
- [Immediate Tasks](../tasks/immediate-tasks.md)
