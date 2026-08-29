# Feature Status Matrix

**Status:** Active  
**Last Reviewed:** 2026-08-29  

| Feature | Status | Completeness | Priority | Notes |
|---------|--------|--------------|----------|-------|
| Verse search (API multi-source) | Implemented | ~85% | Critical | No debounce; external API dependency |
| Verse display + fullscreen | Implemented | ~90% | Critical | Core UX solid |
| Prev/Next verse | Implemented | ~80% | High | Depends on API for adjacent refs |
| Bible Navigator | Implemented | ~85% | High | Back button UX needs polish |
| Keyword quick-map | Implemented | ~40% | Medium | Small hardcoded set |
| Local DB verse cache | Implemented | ~70% | High | Init path Needs Verification |
| Search logging | Implemented | ~80% | Low | Fire-and-forget |
| Favorites (DB) | Partial | ~40% | Medium | Actions exist; UI incomplete |
| Recent verses UI | Partial | ~30% | Medium | Backend ready |
| Tagalog translation | Implemented | ~75% | Medium | Single language pair |
| AI suggestions | Partial | ~50% | Medium | Ollama + static fallbacks |
| Dark mode / theme | Implemented | ~95% | High | Working |
| Settings UI | Partial | ~40% | Medium | Mostly non-persistent |
| Notes | Incomplete | ~5% | Low | “Coming soon” placeholder |
| Mobile bottom nav | Implemented | ~90% | High | |
| Responsive sidebars | Implemented | ~85% | High | Drawer patterns |
| Rate limiting | Implemented | ~60% | High | In-memory only |
| Security headers / CSP | Implemented | ~85% | High | Relaxed script-src |
| Auth / multi-user | Missing | 0% | Low (now) | Not in scope of current MVP |
| Automated tests | Missing | 0% | High | None |
| CI/CD | Missing | 0% | High | None |
| Offline full Bible | Missing | 0% | Medium | Only cached verses |
| Debounced search | Missing | 0% | Medium | Documented but not coded |
| PWA installability | Partial | ~20% | Low | manifest.json present; needs icons/SW |

**Legend**

- **Implemented:** Usable end-to-end for primary path  
- **Partial:** Significant backend or UI present but incomplete  
- **Incomplete / Missing:** Placeholder or absent  
