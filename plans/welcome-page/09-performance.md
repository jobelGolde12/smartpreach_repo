# Performance
- [x] No new dependencies
- [x] One generated cut-out: alpha master PNG, 895x1120 WebP at 56 KB and a 600px WebP at 34 KB for phones; sized with width/height so it cannot shift layout
- [x] Hero image loads eagerly with `fetchPriority="high"`; nothing else is image-heavy
- [x] Page prerendered static; no database or API call on load
