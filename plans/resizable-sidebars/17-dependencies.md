# 17 — Dependencies

## Planning tasks
- [x] Search `package.json` and `package-lock.json` for resize, split-pane, Radix and DOM-test packages
- [x] Check the main library alternative online
- [x] Decide

Result: none of those packages is listed. `node_modules` was not read (AGENTS.md).

## Runtime: add nothing
The custom hook works and is tested at the maths level.

| Candidate | Notes | Verdict |
|---|---|---|
| `react-resizable-panels` | MIT, actively used. Search sources disagreed on the latest version (3.0.3 on an npm page snapshot, 4.12.2 on a Maven mirror), so verify before any use. Bundle size and React 19.2 fit not verified here. | Not needed: replacing working code means redoing persistence, rails and mobile behaviour |

## Dev only, needs approval (D3)
| Package | Purpose | Licence | Notes |
|---|---|---|---|
| `@playwright/test` | real-browser tests | Apache-2.0 | no production bundle impact; downloads browsers; version to be chosen at install |

Sources: https://npmjs.com/package/react-resizable-panels · https://central.sonatype.com/artifact/org.mvnpm/react-resizable-panels/

## Owner decision
- [x] D3: allow Playwright as a dev dependency (installed as `@playwright/test`; dev only)
