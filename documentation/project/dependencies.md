# Dependencies

**Status:** Active  
**Last Reviewed:** 2026-08-29  

---

## Production Dependencies

| Package | Declared Version | Usage in Codebase |
|---------|------------------|-------------------|
| `next` | 16.1.1 | Framework |
| `react` | 19.2.3 | UI |
| `react-dom` | 19.2.3 | UI |
| `@libsql/client` | ^0.17.0 | Turso client in `src/lib/turso.ts` |
| `lucide-react` | ^0.562.0 | Icons across components |

No other production packages. Stack is intentionally lean.

---

## Development Dependencies

| Package | Role |
|---------|------|
| `typescript` | Compile / typecheck |
| `@types/node`, `@types/react`, `@types/react-dom` | Types |
| `eslint`, `eslint-config-next` | Lint |
| `tailwindcss`, `@tailwindcss/postcss` | Styles |

---

## Unused / Potential Dead Dependencies

None clearly unused among the five production packages. All are referenced.

---

## Recommendations

1. Pin major versions carefully when upgrading Next 16 / React 19 (relatively new major lines).
2. Add a test runner (e.g. Vitest or Jest + React Testing Library) when tests are introduced — currently zero test deps.
3. Consider `@libsql/client` version alignment with Turso docs when deploying.
4. Periodically run `npm audit` (not present in scripts yet).

---

## Related

- [Technology Stack](technology-stack.md)
- [Dependency Updates](../maintenance/dependency-updates.md)
