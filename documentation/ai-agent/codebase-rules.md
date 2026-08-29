# Codebase Rules for AI Agents

**Status:** Active  
**Last Reviewed:** 2026-08-29  

1. Understand existing architecture before changing it ([architecture.md](../project/architecture.md)).
2. Avoid unnecessary rewrites of `bibleApi.ts` search chain or `VerseDisplay` presentation without a task.
3. Reuse existing components (`SearchBar`, sidebars, ThemeProvider) rather than duplicating UI.
4. Preserve existing functionality — especially search → select → display → fullscreen.
5. Follow existing naming: PascalCase components, camelCase functions, `handleX` event handlers.
6. Do not introduce dependencies unnecessarily (current prod set is only five packages).
7. Do not expose secrets; never log `TURSO_AUTH_TOKEN` or similar.
8. Update relevant documentation after implementation.
9. Run `npm run lint` and `npm run build` when environment allows; record failures in docs.
10. Keep accessibility attributes already present (aria-labels, skip link, roles).
11. Match dark mode classes: `dark:` variants already used throughout.
12. API routes must continue to call sanitize + rateLimit for user input.
13. Prefer `ON CONFLICT` and idempotent SQL already used in `saveVerse`.
14. Do not add authentication scaffolding unless tasked — out of current MVP scope.

---

## Related

- [Implementation Instructions](implementation-instructions.md)
