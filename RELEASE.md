# Midnight Reboot — release operations

The public GitHub Pages experience is static. No listener file uploads, API credentials, payment collection, or local music generation are present.

## Recordings

Place authorized final MP3 recordings in the repository root, using these exact names:
- LAST BOOT OF 2026.mp3
- Where the Pavement Ends.mp3
- BEAUTIFUL MALFUNCTION.mp3
- NO PERMISSION TO DREAM.mp3
- Eleven Fifty Nine.mp3
- Midnight Reboot.mp3
- 27 Dot Exe.mp3
- See You on the Other Side.mp3

Radio countdown recordings (`EchoVerse Radio countdown.mp3` and `EchoVerse Radio countdown w music.mp3`) are separate broadcast assets, not part of the eight-track album sequence.

The client checks each published asset with a HEAD request and only enables playback when a plausible audio response is available. Missing files remain coming soon; a release file name is not proof of a successful decode. Test each recording on the live site after publishing. All eight cover files are already referenced in the album manifest.

## Commerce activation

The PRODUCTS array in index.html is a presentation catalog, not a payment processor. Checkout is off by default. Once product scope, pricing, provider, fulfillment, tax, return/refund policy and authorized HTTPS checkout destinations are approved, configure the appropriate product checkout links. Secure download fulfillment must happen through a server-side service or merchant checkout, not a public Pages asset or client-side flag. Do not embed API secrets. Review checkout, cancellation, receipts and fulfillment end-to-end in staging before enabling public purchase links.

## Acceptance

- Verify all eight cover images and album cover render.
- Verify each MP3 has valid duration, plays audibly, seeks, and advances when ended.
- Verify spectrum, orbit and waveform respond to decoded audio in a supported browser.
- Verify mobile layout, keyboard controls and missing-recording handling.
- Verify store buttons remain disabled until merchant checkout is approved.
- Keep the prior Git commit available for rollback.

## New Year release catalog — December 31, 2026

- Eight album tracks and eight chapter covers have exact repository asset matches.
- Five apparel listings, each with its corresponding product mockup; 35 size/price variants. Enter the Sound Universe is omitted from this website pending a product photo. This does not change the Square catalog.
- All three planned digital/collector products remain previews; merchant checkout remains disabled throughout the site until verified destinations and fulfillment are approved.
- The favicon suite and 1200 × 630 social preview are published under `branding/`.
- Radio countdown assets remain separate from album playback.
- Repository asset checks and JavaScript parse checks passed; actual browser playback and social platform cache behavior require live verification.

## Background listening and lock-screen playback
- Audible output stays on the native HTML audio element; the visualizer observes a separate captured stream only when supported and visible. Unsupported browsers retain native playback with a non-reactive visual display. Canvas/analysis pauses in the background without calling audio.pause().
- Media Session metadata, playback controls, track navigation and seeking are registered when supported. Audio Session declares playback when available. Last played track and position are saved locally; reload requires user playback activation.
- Physical-device release checks: Android Chrome and iPhone Safari, start playback, lock screen for at least 60 seconds, switch apps, use lock-screen play/pause/skip, allow a track boundary while locked, return to player, and reload/resume. OS interruptions, tab closure, forced browser suspension, and battery restrictions cannot be overridden by a web page. Do not call these tests passed without device evidence.

## Installable EchoVerse PWA
- Scoped manifest with standalone launch into the listening room, branded icons and shortcuts; platform-aware installation dialog, native browser prompt when available, manual Safari Home Screen guide otherwise. No account or notification permission required.
- Service worker caches only the app shell and essential branding/hero artwork, uses network-first updates and leaves MP3, byte-range, HEAD availability checks and external requests untouched. Music requires a connection; offline app availability does not imply offline audio. Do not force-reload a live listening session for updates.
- Verify manifest and icon fetch, worker install/activation and scoped navigation, native Chrome install, iPhone Safari Add to Home Screen and standalone launch; confirm track seeking and lock-screen background playback on real devices. Increment cache version for shell changes.

## PWA mobile experience — January 1, 2027
- Responsive fixed playback/navigation dock on phones, linked to the existing native audio element (no second player). Standalone and mobile browser layouts retain safe-area spacing and accessible controls. Installation hides redundant entry points in app mode.
- The service worker now opportunistically caches requested chapter artwork, not audio. A waiting worker presents an optional update action; it never automatically reloads an active playback session. The update button is disabled while playing.
- Verify responsive layout, dock play/pause and skip, active section, track progress, standalone safe areas, update behavior and real-device screen-off listening. Do not confuse app-shell/offline cover access with downloaded recordings.

## V3 — Offline audio and noninterrupting chapter previews
- Explicit, cancelable album saving (about 54 MB), device-local cache with per-recording validation, saved-count display, and removal while paused. No automatic audio downloads. The scoped service worker serves only expressly saved canonical album assets; supports HEAD, full GET and single byte ranges including suffix ranges and invalid-range 416. Unsaved assets remain network streams. Cache eviction by the OS is possible; actual offline and lock-screen behavior requires phone acceptance.
- Chapter cards now open accessible artwork/story previews rather than resetting the active native audio source. Play chapter explicitly switches tracks. Availability refresh on reconnect preserves a loaded player; native audio remains the sole playback source.
- Acceptance: save album, cancel midway then resume, reload offline, play/seek/skip saved tracks, reconnect, remove saved tracks while paused, and verify no audio interruption on chapter preview. Test on Chrome Android and Safari/iOS Home Screen separately.

- V3.1 hardening: download using verified bounded ranges (or validated full-body response), isolate download requests from streaming cache, preserve completed tracks and continue past individual failures; report per-track cause and quota exhaustion. Exact sizes match the release manifest; update them when replacing recordings.

## V3.2 — Track 09 / New Year's Echo 2027
- The original eight tracks retain order, IDs, filenames and cache keys. The ninth track, New Year's Echo 2027 (BYTE × TIMBR), uses the uploaded `Let the Whole World Echo (2).mp3` (6,952,346 bytes) and `file_000000004e2892a7a406a865e89c9980.png` artwork. No assets renamed or re-encoded.
- Playlist, chapter preview, media session metadata, track counts, download progress and exact recording sizes updated. Full album is approximately 61.2 MB. Service-worker shell version v3-2 includes the ninth artwork and recording allowlist; device-local recording cache is preserved. Installed apps should accept the update while paused to enable the ninth track offline.


## V3.3 — Listening usage visibility
- My listening stats shows device-local listening visits (one per tab session), qualified track plays (10 seconds of actual audio progress), time listened, natural finishes after at least 90% of track duration listened, and per-track usage for all nine tracks. Seek jumps do not count; pause/resume preserves the same attempt. Native repeat loops are not counted as separate finishes. Statistics are best-effort because browser background suspension and storage restrictions can interrupt sampling.
- No remote requests, analytics cookies, user IDs, device fingerprints, or external tracking SDKs. Reset only clears local usage counters, not offline recordings or playback progress. The v3-3 app shell includes usage.js and preserves the existing recording cache.
- Founder-wide audience reporting is not activated: GitHub Pages cannot aggregate client-local counters. Integrate with an approved first-party analytics ingestion capability through AeroVista's governed adapter/service boundary; register the app, approve the public origin and retention, use anonymous bounded event inputs and rate limits, and expose aggregated reports only through Founder-authorized AVCC. Never embed privileged App Adapter credentials or internal endpoints in the public frontend. Keep audience metrics clearly separate from device statistics and begin reporting only after validated ingestion.
