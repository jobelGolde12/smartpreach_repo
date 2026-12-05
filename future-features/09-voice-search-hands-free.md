# 09 – Voice Search & Hands-Free Control

## Title & Executive Summary

**Voice Search & Hands-Free Control** allows pastors to speak a verse reference or keyword and have Smart Preach locate and display it without touching the keyboard or mouse. This is especially valuable when hands are occupied with a microphone, notes, or gestures, or when an assistant is managing the computer. The feature leverages the Web Speech API with a clear visual feedback loop and graceful fallback.

**Problem solved:** Manual typing or clicking is sometimes impractical during live delivery; voice provides a hands-free alternative.

## User Story & Acceptance Criteria

**User Story**  
As a pastor, I want to say a verse reference or topic out loud and have it appear on the display so that I can keep my hands free and maintain eye contact with the congregation.

**Acceptance Criteria**
- [ ] A clearly visible microphone button activates listening mode.
- [ ] Spoken input is transcribed and shown live (interim results).
- [ ] The system attempts to parse the transcript as a verse reference first, then as a keyword search.
- [ ] Successful recognition displays the verse (or top search result) automatically or after a short confirmation.
- [ ] Listening state is obvious (animation + status text); errors are spoken or shown clearly.
- [ ] Works in Chrome and Edge (Web Speech API); Safari and Firefox show a friendly “not supported” message with keyboard fallback.
- [ ] User can cancel listening at any time.
- [ ] Optional continuous “always listening” mode for trusted environments (off by default, with privacy warning).
- [ ] No audio is uploaded to third-party servers beyond the browser’s built-in speech recognition (document privacy implications).

## Technical Architecture & Strategy

### Target files / directories
- `src/hooks/useSpeechRecognition.ts` (new)
- `src/components/VoiceSearchButton.tsx` (new)
- `src/components/SearchBar.tsx` – integrate voice trigger
- `src/lib/bibleApi.ts` / existing search pipeline – reuse for transcript → results
- `app/settings/page.tsx` – voice preferences & privacy note
- Optional: `src/lib/referenceParser.ts` improvements for spoken variants (“John three sixteen”)

### Required APIs / schema / integrations
- **Web Speech API** (`SpeechRecognition` / `webkitSpeechRecognition`) – browser-native, no extra backend for MVP.
- Optional future: cloud speech-to-text (Google, Whisper, etc.) for higher accuracy – requires privacy review and API keys.
- No new DB tables required; reuse search_logs if desired.

### Component breakdown
- **Frontend:** VoiceSearchButton with listening animation, interim transcript overlay, confirmation UI.
- **Hook:** `useSpeechRecognition` handles start/stop, results, errors, browser support detection.
- **Integration:** On final transcript, call the same search/select path used by the text SearchBar.

## Step-by-Step Implementation Guide

1. Feature-detect `window.SpeechRecognition || window.webkitSpeechRecognition`.
2. Implement `useSpeechRecognition` with start, stop, interim/final callbacks, and error handling.
3. Build VoiceSearchButton (mic icon) placed near SearchBar; show pulsing state while listening.
4. Display interim transcript in a small overlay or inside the search input.
5. On final result, normalize spoken numbers and common book aliases (“First Corinthians”, “Psalm twenty-three”) then run existing reference/keyword search.
6. If a single high-confidence reference is found, auto-select it; otherwise show results for user confirmation.
7. Add Settings toggles: enable voice, language (en-US default), confirmation required yes/no.
8. Document browser support and privacy (browser may send audio to its own service) in UI and README.
9. Test noisy-environment behavior and provide “try again” affordance.
10. Consider a simple wake-word or push-to-talk only (recommended for privacy and false triggers).

## Potential Risks & Mitigation

| Risk | Mitigation |
|------|------------|
| Inaccurate recognition of verse references | Normalize spoken forms; show transcript for correction; require confirmation by default. |
| Privacy concerns | Prefer push-to-talk; disclose that recognition may use browser vendor services; never record without consent. |
| Background noise in church | Push-to-talk; visual feedback; allow quick retry. |
| Browser support gaps | Detect and disable gracefully; keep keyboard path primary. |
| Accidental activation | Explicit button or shortcut; no always-on by default. |
| Language / accent coverage | Start with en-US; expose language setting for future expansion. |
