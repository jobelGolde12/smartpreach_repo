# Known Issues

**Status:** Active  
**Last Reviewed:** 2026-08-29  

Only items supported by code inspection or clear inconsistency between docs and code are listed as confirmed or potential.

---

# Issue: README Claims Debounced Search; SearchBar Has No Debounce

## Status
Confirmed

## Severity
Low–Medium

## Location
`README.md` (Features list); `src/components/SearchBar.tsx`

## Problem
Documentation states “Debounced Search: 300ms delay”. Implementation only searches on form submit with no debounce/throttle logic.

## How It Can Occur
User reading README expects typeahead debounce behavior that does not exist.

## Impact
Misleading docs; if typeahead is added later without debounce, API abuse risk.

## Recommended Fix
Either implement 300ms debounce for live search, or update README to match submit-only behavior.

## Related Areas
Search feature, API rate limits

---

# Issue: Duplicate / Confusing Back Controls in Bible Navigator Path

## Status
Potential / Partially Documented

## Severity
Medium

## Location
`src/components/LeftSidebar.tsx`, `src/components/BibleNavigatorContent.tsx`, `TODO.md`

## Problem
TODO.md describes two back buttons when navigating Bible books/chapters. Current `BibleNavigatorContent` props interface in source does **not** include `onViewStateChange` that TODO claims was added. LeftSidebar still has its own back-to-menu when not on menu view.

## How It Can Occur
User opens Bible Navigator → selects book → sees both “Back to Menu” (sidebar) and “Back to books” (content).

## Impact
Cluttered UI during live use; cognitive load.

## Recommended Fix
Complete the prop callback coordination described in TODO.md, or single source of navigation state for the left panel.

## Related Areas
Mobile drawer UX, LeftSidebar

---

# Issue: Settings Preferences Mostly Non-Persistent

## Status
Confirmed

## Severity
Medium

## Location
`app/settings/page.tsx` — `useState` for fontSize, volume, notifications, etc.

## Problem
Theme integrates with ThemeProvider; other controls reset on refresh and do not feed VerseDisplay font sizing.

## Impact
Users cannot rely on preferred reading size across sessions.

## Recommended Fix
Persist via localStorage + optional context; map font size tokens into VerseDisplay.

---

# Issue: Package Name Typo

## Status
Confirmed

## Severity
Low

## Location
`package.json` `"name": "smartspreach"`

## Problem
Missing “p” vs product name SmartPreach / smartpreach.

## Recommended Fix
Rename package carefully if published; update lockfile references if needed.

---

# Issue: Missing `.env.example`

## Status
Confirmed

## Severity
Medium (DX)

## Location
Repository root (absent); README references `cp .env.example .env`

## Problem
Onboarding fails if developer follows README literally.

## Recommended Fix
Add `.env.example` with placeholder keys only (no secrets).

---

# Issue: Favorites Backend Without Complete UI

## Status
Confirmed (gap)

## Severity
Medium

## Location
`src/lib/serverActions.ts`, schema in `turso.ts`; main UI components lack obvious favorite controls

## Problem
Feature half-implemented.

## Recommended Fix
Add UI affordances and wire server actions.

---

## Related

- [Potential Bugs](potential-bugs.md)
- [Technical Debt](technical-debt.md)
- [Immediate Tasks](../tasks/immediate-tasks.md)
