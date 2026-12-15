# Pocoyito Pro — Local DJ Engine Roadmap

Target: Windows desktop DJ application focused exclusively on locally owned/imported audio files. YouTube, YouTube Music, embedded streaming players, and third-party stream search are out of scope.

## Non-negotiable principles
- No decorative controls: every enabled control must have a working implementation and a test.
- Preserve the current `main` branch. All work happens on `pocoyito-pro-local-dj`.
- Do not claim professional-grade scratch, stems, beatgrids, or recording until validated with real audio files and repeatable tests.
- Keep audio processing local. Never upload the user's music library.

## Delivery stages

### Stage 1 — Local-only foundation
- Remove YouTube UI, API loading, search providers, URL parsing, iframe/player lifecycle, and YouTube-specific persistence.
- Make local files and folders the only supported track source.
- Validate file import, metadata display, queue, history, saved playlists, and missing-file recovery.
- Keep existing local playback path while adding regression tests.

### Stage 2 — Audio engine reliability
- Audit the Web Audio graph, deck lifecycle, gain staging, limiter, master output, and recording path.
- Add deterministic tests for loading, play/pause, seek, cue, deck switching, crossfader laws, clipping, and cleanup.
- Handle unsupported/corrupt files and large-file memory pressure clearly.

### Stage 3 — DJ workflow
- Library browser with tags, crates/playlists, sorting, search, duplicate detection, and metadata editing.
- Two independent decks with accurate elapsed/remaining time, pitch range, pitch bend, key lock, cue points, loops, and beat jump.
- BPM and beatgrid analysis with manual correction; SYNC only after beatgrid validation.
- Mixer: channel gain, 3-band EQ, kill switches, filter, crossfader curves, master meters, cue/monitor routing.

### Stage 4 — Performance
- Hot cues, quantized loops, sampler banks, FX chains, and AutoDJ transitions.
- MIDI learn, mapping profiles, hot-plug handling, and safe defaults.
- Headphone pre-listen (PFL) and independent master/cue outputs where the device supports them.

### Stage 5 — Release quality
- Accessibility, keyboard shortcuts, crash recovery, settings backup, and installer upgrade tests.
- Test matrix on Windows 10/11 with common MP3, WAV, FLAC, AAC/M4A, and OGG files.
- Release only after every advertised feature has a documented passing test.

## Known constraints to resolve
- Browser Web Audio alone may not provide robust device-specific low-latency output or independent master/cue device routing. Evaluate a native audio backend before promising club-grade monitoring.
- Stems require a real separation model/backend and substantial CPU/RAM; do not simulate it with EQ.
- Scratch quality depends on high-resolution jog position sensing and a suitable time-stretch engine.
- Beat sync depends on reliable BPM plus beatgrid phase, not BPM alone.
