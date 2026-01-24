Bug Fix Requirement
Fix the issue in the VerseDisplay component where selecting a Bible verse does not update the display when a presentation is already active.

Expected Behavior

VerseDisplay must always reflect the latest user selection, whether it is:\n> - a Bible verse, or\n> - a presentation slide\n> - Selecting a Bible verse should immediately replace or override the currently displayed presentation content.

Constraints & Implementation Notes

Do not block verse updates when a presentation is present.

Ensure state updates are reactive and predictable.\n> - Avoid tightly coupling verse selection logic to presentation logic.\n> - Prefer a single source of truth for what VerseDisplay renders.\n>
Edge Cases to Handle

Switching rapidly between presentation and verse selections\n> - Re-selecting the same verse\n> - Clearing or closing a presentation\n>
Non-Goals

Do not introduce a new page or duplicate display components.

Do not add unnecessary state or libraries.

Documentation

Update README.md if display behavior or precedence rules change.