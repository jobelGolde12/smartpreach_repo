# 05 – Multi-Device Presentation Sync

## Title & Executive Summary

**Multi-Device Presentation Sync** enables a pastor to control the verse display from a phone or tablet while a separate device (laptop, Chromebox, or second browser) runs the large-screen presentation. Changes on the controller instantly appear on the display device via real-time sync, eliminating the need to walk back to the pulpit computer or rely on a single machine.

**Problem solved:** Single-device limitation; pastor cannot comfortably control the projected verse while moving or using notes on another device.

## User Story & Acceptance Criteria

**User Story**  
As a pastor, I want to control the verse shown on the main presentation screen from my phone so that I can stay near the congregation or notes while the verse remains large and readable on the projector.

**Acceptance Criteria**
- [ ] User can create a short-lived “presentation session” with a shareable code or QR.
- [ ] One device is designated “Display”; one or more devices are “Controller”.
- [ ] Selecting a verse (or advancing a playlist) on the Controller updates the Display within ~500 ms under normal network conditions.
- [ ] Display mode is clean (minimal chrome) and auto-enters a presentation-friendly layout.
- [ ] Session can be locked with an optional PIN.
- [ ] Sessions expire after inactivity or explicit end.
- [ ] Works across different browsers and networks (same church Wi-Fi or internet).
- [ ] Clear visual distinction between Controller and Display roles.
- [ ] Graceful handling of disconnects and reconnection.

## Technical Architecture & Strategy

### Target files / directories
- `src/lib/sync/` (new) – session management, protocol
- `app/api/sync/` or WebSocket / Server-Sent Events route
- `app/display/[sessionId]/page.tsx` (new – pure display view)
- `app/control/[sessionId]/page.tsx` or reuse main app with role flag
- `src/components/SessionQR.tsx`, `RoleBadge.tsx`
- `src/lib/turso.ts` – optional session table for durable metadata
- Real-time transport: prefer **Server-Sent Events** or **WebSocket** (e.g. via a lightweight provider or self-hosted)

### Required APIs / schema / integrations
- Option A (simplest): Polling + Turso `presentation_sessions` + `session_state` table (verse JSON, updated_at).
- Option B (better UX): WebSocket or SSE endpoint that broadcasts state changes.
- Schema sketch:
```sql
CREATE TABLE presentation_sessions (
  id TEXT PRIMARY KEY,          -- short code
  pin_hash TEXT,
  created_at INTEGER,
  last_active INTEGER,
  state_json TEXT               -- current verse, playlist index, etc.
);
```
- Third-party alternatives: PartyKit, Ably, Supabase Realtime, or Pusher (evaluate cost and ToS).

### Component breakdown
- **Frontend:** Display-only page (no search chrome), Controller enhancements, QR generator, join flow.
- **Backend:** Session create/join/end APIs; real-time broadcast layer.
- **State:** `sessionId`, `role: 'display' | 'controller'`, shared verse payload.

## Step-by-Step Implementation Guide

1. Design the session protocol (create → join with code → set role → push state → heartbeat).
2. Implement session CRUD (Turso or in-memory with Redis if scaling later).
3. Build `/display/[code]` route that only renders VerseDisplay in fullscreen-friendly mode and listens for updates.
4. Add “Start Presentation Session” in Settings or header; generate short code + QR.
5. On Controller, after joining, every `handleVerseSelect` also writes the new state to the session.
6. Choose transport: start with short-interval polling (2–3 s) for MVP, then upgrade to SSE/WebSocket.
7. Implement PIN protection (hash with Web Crypto or server-side).
8. Add heartbeat and auto-expire (e.g. 2 hours idle).
9. Handle edge cases: multiple controllers (last-write-wins), display reconnect, network partition UI.
10. Document church network firewall considerations and recommended setup (same Wi-Fi preferred).

## Potential Risks & Mitigation

| Risk | Mitigation |
|------|------------|
| Latency or dropped updates | Heartbeat + last-known-state; optimistic UI on controller. |
| Unauthorized join | Short codes + optional PIN + short TTL. |
| Scaling many simultaneous churches | Start single-tenant; move to managed realtime later. |
| Battery drain on controller | Efficient polling / SSE; background throttling. |
| Projector device sleeps | Keep-alive on display page; wake-lock API where supported. |
| Complexity vs. value | Ship polling MVP first; measure adoption before full WebSocket investment. |
