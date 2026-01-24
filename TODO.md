Requirement
When a user selects a specific presentation inside the PresentationModal component, the selected presentation must be rendered immediately in the existing VerseDisplay component within the same page.

Constraints & Expectations

No page navigation or route change should occur.

State should be lifted or shared using an appropriate mechanism (e.g. parent state, context, or store) — avoid prop drilling beyond one level unless justified.

VerseDisplay must update reactively when the selected presentation changes.

PresentationModal should only handle selection logic, not rendering.

The solution should be component-driven, clean, and easy to extend.

Non-Goals

Do not create a new page or duplicate VerseDisplay.

Do not tightly couple PresentationModal to VerseDisplay.

Documentation

Update README.md to document how presentation selection flows from PresentationModal to VerseDisplay.