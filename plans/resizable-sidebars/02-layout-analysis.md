# 02 — Layout analysis

## Planning tasks
- [x] Identify layout system
- [x] Record widths, heights, overflow, breakpoints, stacking
- [x] Identify constraints that affect resizing

## System
Flexbox, not Grid. Root: `h-[100dvh] min-h-screen flex flex-col overflow-hidden`. Header `h-14 shrink-0 relative z-50`. Workspace `flex-1 flex overflow-hidden min-w-0`. Sidebars `shrink-0`, `lg:static`, width from a per-side CSS variable (`--left-sidebar-width`, `--right-sidebar-width`). Centre `flex-1 flex flex-col overflow-hidden min-w-0 pb-[96px] lg:pb-0`.

**Decision:** keep Flexbox. It already gives a flexible centre; a Grid rewrite adds risk without benefit.

## Values (`SIDEBAR_LAYOUT`, bounds)
Default 320/320 · min 220/260 · max 480/480 · collapse trigger 196/236 · rail 56 · centre reserve 360 · desktop breakpoint 1024 · key step 16, Shift 32.

CSS duplicates three of these (56px rail, container thresholds 259/299). Keep them in step if constants change.

## Overflow
Workspace, centre and right aside clip. Left aside clips through its inner wrappers. Each sidebar body scrolls on its own. Clipping in the centre hides problems instead of showing a scrollbar (F04).

## Stacking (desktop)
Header z-50 · handles z-41 · asides `lg:z-40` · "More options" menu `fixed z-40`, backdrop z-30.
Flex items honour `z-index` even when static, and the right aside comes later in the DOM than the menu with the same z-index. So the aside should paint over the menu, and the handle (41) over both (**F07, inferred**).

## Hit area
Handle: `width:12px; margin:0 -6px`, so 6px overlaps each neighbour. The left sidebar's 5px custom scrollbar sits inside those 6px (**F03, inferred**). The right sidebar's scrollbar is on its far edge and is unaffected.

## Other constraints
- `html { scrollbar-gutter: stable }` can make the workspace about 15px narrower than the viewport; the hook measures `clientWidth`, which handles this.
- Centre and header use viewport variants, which do not react to sidebar width.

## Open verification
- [x] Confirm F03 in a browser (sidebar 0–56px, left handle 56–68px; scrollbar no longer covered)
- [x] Confirm F07 in a browser (menu paints above sidebars; whether it also happens on `main` was not checked)
