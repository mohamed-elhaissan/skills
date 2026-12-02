# Research behind the style guide

| Path | What it is |
|---|---|
| `videos.md` | ID ↔ source file index (23 videos in `skill-vidoes/`), with duration, fps, cut rate, shot length and style family |
| `transcripts/Vxx.md` | word-by-word transcript with start/end timestamps and confidence (Whisper medium, word-level) |
| `breakdowns/Vxx.md` | frame-by-frame breakdown of each video, in seven sections (below) |
| `data/timing_stats.json` | per-video and global cut, shot and onset statistics |

Sections in each breakdown:
1. header
2. full shot list with frame ranges, on-screen text, animations and transitions
3. sync notes; **3b** measured sync: verified word onsets, auto-detected large-text onsets and the word at every cut
4. design: fonts, sizes, positions, sampled hex colours
5. animation catalogue: frames, easing, feel
6. signature devices

## How it was measured

- **Frames**: every frame was decoded with OpenCV. Hard cuts were found from frame differences and histogram changes, and contact sheets were made at 2 fps. Each animation was then measured on consecutive full-resolution frames: first visible frame, settle frame, per-frame displacement and opacity.
- **Colours**: k-means palette plus point samples on the actual frames.
- **Speech**: faster-whisper `medium`, `word_timestamps=True`, so word starts are accurate to about ±2 frames.
- **Sync**: the onset frames verified in the breakdowns (289 words) were matched to the transcript word of the same text. Cuts (759, with clusters merged) were compared with phrase boundaries (pauses ≥ 0.12 s) and with a random-time baseline.

## Known limitations

- Videos V06 and V07 are in Spanish. The transcripts are Spanish (Whisper auto-detected the language).
- Automatic cut counts include flash, glitch and strobe frames. Corrected shot counts are in each breakdown's header.
- The "large-text onsets, detected automatically" tables in 3b are noisy. Prefer the verified tables.
- Typeface names are best matches by classification, not confirmed fonts.
