# Resizable Sidebars Plan

Status: **Implemented and verified, not merged.** Planning date: 2026-12-09. Implementation date: 2026-12-10 on `feature/resizable-sidebars`. Baseline: `feature/powerpoint-preaching` @ `0d893b3`. See `19-implementation-checklist.md` for the results and the remaining open checks.

## Read this first
The feature **already exists** on this branch (not on `main`). This plan audits it and plans fixes. Do not rebuild it.

## Purpose and scope
Desired behaviour: left and right sidebars resizable, collapsible and restorable; centre flexible; preferences persisted; usable by mouse, touch and keyboard; mobile drawers preserved. Current problem: the behaviour is present but has the defects listed in `00-overview.md` (F01–F17). Non-goals are listed there too.

## How to use
Read 00 and 01, then follow `19-implementation-checklist.md`; each task names its finding and document. Reproduce a finding before fixing it: none has been reproduced in a browser.

## Order of dependence
00 → 01 → 02 → 03/04 → 05 → 06 → 07/08 → 09 → 10 → 11/12 → 13 → 14 → 15–18 → 19

## Planning documents
- [x] [00-overview.md](00-overview.md)
- [x] [01-current-architecture.md](01-current-architecture.md)
- [x] [02-layout-analysis.md](02-layout-analysis.md)
- [x] [03-left-sidebar.md](03-left-sidebar.md)
- [x] [04-right-sidebar.md](04-right-sidebar.md)
- [x] [05-center-content.md](05-center-content.md)
- [x] [06-responsive-behavior.md](06-responsive-behavior.md)
- [x] [07-interaction-and-dragging.md](07-interaction-and-dragging.md)
- [x] [08-collapse-and-restore.md](08-collapse-and-restore.md)
- [x] [09-state-and-persistence.md](09-state-and-persistence.md)
- [x] [10-accessibility.md](10-accessibility.md)
- [x] [11-performance.md](11-performance.md)
- [x] [12-browser-and-device-compatibility.md](12-browser-and-device-compatibility.md)
- [x] [13-edge-cases.md](13-edge-cases.md)
- [x] [14-testing-strategy.md](14-testing-strategy.md)
- [x] [15-files-to-modify.md](15-files-to-modify.md)
- [x] [16-files-to-create.md](16-files-to-create.md)
- [x] [17-dependencies.md](17-dependencies.md)
- [x] [18-risk-analysis.md](18-risk-analysis.md)
- [x] [19-implementation-checklist.md](19-implementation-checklist.md)

## Planning progress
- [x] Project inspection
- [x] Architecture, layout, sidebar and centre analysis (from source)
- [x] Responsive, interaction, state, accessibility, performance design
- [x] Edge cases, testing, file map, dependencies, risks, checklist

## Not done (needs a browser or the owner)
- [x] Reproduce findings in a browser (Playwright, Chromium)
- [ ] Measure layout at every target viewport (subset measured: 375, 390, 820, 1024, 1280, 1440)
- [x] Owner decisions D1, D2, D3
- [ ] F17: owner decides how this reaches `main`
