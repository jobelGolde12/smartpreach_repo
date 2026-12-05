# 07 – Keyboard Shortcuts & Accessibility Overhaul

## Title & Executive Summary

**Keyboard Shortcuts & Accessibility Overhaul** makes Smart Preach fully operable from the keyboard and significantly more usable for pastors with motor or visual impairments, as well as for power users who prefer not to reach for the mouse during a live message. It introduces a discoverable shortcut system, improves focus management, ARIA labels, and contrast, and documents the shortcuts inside the app.

**Problem solved:** Limited keyboard support and incomplete accessibility patterns increase friction and exclude some users during time-critical preaching moments.

## User Story & Acceptance Criteria

**User Story**  
As a pastor (or assistant), I want comprehensive keyboard shortcuts and accessible UI so that I can control the verse display quickly and the app remains usable for everyone, including those using assistive technologies.

**Acceptance Criteria**
- [ ] Global shortcuts for: focus search, next/previous verse, toggle fullscreen, open/close sidebars, start/stop playlist, toggle theme.
- [ ] Shortcut help modal (e.g. `?` or `Ctrl+/`) lists all bindings and is itself keyboard-navigable.
- [ ] All interactive controls have visible focus rings and proper ARIA roles/labels.
- [ ] Main verse display is announced to screen readers when the verse changes.
- [ ] Color contrast meets WCAG 2.1 AA in both light and dark themes.
- [ ] Skip-to-content link (already present) works reliably.
- [ ] No keyboard traps in modals or drawers.
- [ ] Mobile still fully usable; shortcuts are desktop-primary but do not break touch.
- [ ] Settings page allows customizing a subset of shortcuts (optional stretch goal).

## Technical Architecture & Strategy

### Target files / directories
- `src/hooks/useKeyboardShortcuts.ts` (new)
- `src/components/ShortcutHelpModal.tsx` (new)
- `src/components/VerseDisplay.tsx`, `SearchBar.tsx`, `LeftSidebar.tsx`, `VerseSidebar.tsx` – focus & ARIA
- `app/globals.css` – focus-visible styles, high-contrast adjustments
- `app/layout.tsx` – ensure skip link and live regions
- `src/lib/a11y.ts` (new – helpers for announcements)

### Required APIs / schema / integrations
- No backend changes required for core shortcuts.
- Optional: store custom keybindings in localStorage or Turso user preferences.
- Use native `aria-live` regions for verse change announcements.

### Component breakdown
- **Frontend:** `useKeyboardShortcuts` hook (central registry), ShortcutHelpModal, improved focus management in sidebars and modals.
- **CSS:** Consistent `:focus-visible` outline tokens.
- **State:** Shortcut map can be static first; later user-overridable.

## Step-by-Step Implementation Guide

1. Inventory all existing interactive elements and current key handlers (if any).
2. Define a central shortcut registry (key combo → action name → handler).
3. Implement `useKeyboardShortcuts` that listens at document level, respects input focus (do not capture when typing in search), and supports modifier keys.
4. Wire core actions: `/` or `s` → focus search, `j`/`k` or arrows → next/prev, `f` → fullscreen, `b`/`r` → toggle sidebars, `?` → help modal.
5. Add `aria-live="polite"` region that updates when `selectedVerse` changes.
6. Audit and fix missing labels, roles, and focus order in LeftSidebar, VerseSidebar, and mobile drawers.
7. Strengthen focus-visible styles in `globals.css` for both themes.
8. Build ShortcutHelpModal with grouped list of shortcuts; trap focus correctly.
9. Run axe-core or Lighthouse accessibility audit; fix critical/serious issues.
10. Document shortcuts in README and inside Settings for discoverability.

## Potential Risks & Mitigation

| Risk | Mitigation |
|------|------------|
| Shortcuts conflict with browser or OS bindings | Prefer non-reserved combos; allow disable; document conflicts. |
| Capturing keys while user is typing | Only activate global shortcuts when focus is not in an editable field (or use explicit modifiers). |
| Over-engineering customizable shortcuts | Ship fixed set first; customization as follow-up. |
| Screen-reader announcement spam | Debounce or only announce on actual verse change, not every keypress. |
| Visual focus indicators clashing with design | Design subtle but high-contrast rings that match the existing aesthetic. |
