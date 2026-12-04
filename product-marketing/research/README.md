# Research behind the product-marketing skills

Five reference videos the user chose as the target look for product marketing videos. Every skill in
`product-marketing/` builds on the rules measured here.

| Path | What it is |
|---|---|
| `videos.md` | ID ↔ source file index (`skill-vidoes/product-marketing/P01–P05.mp4`, gitignored), with format, length, cuts and style family |
| `breakdowns/Pxx.md` | beat-by-beat breakdown of each video: header, beat list, design, animation, sound, signature devices |
| `style.md` | the shared style these five have in common, in numbers: the source of the motion kit's defaults |

## How it was measured

- **Format:** `ffprobe` (codec, size, fps, duration).
- **Beats:** contact sheets at 2 fps (`fps=2,tile=6x4` with a `drawtext` timestamp), then full-frame-rate
  strips (30 fps, `tile=6x6`) around the key entrances to count frames.
- **Hard cuts:** `select='gt(scene,0.3)',showinfo`. Few cuts were found: most changes are motion
  transitions (blur, zoom-through, morph), which the scene detector does not count.
- **Colours:** 6×6 px samples averaged to one pixel (`crop`, `scale=1:1`, `rawvideo rgb24`).
- **Sound:** `ebur128` integrated loudness and loudness range, `silencedetect`, and a log spectrogram
  (`showspectrumpic`) per file. Nobody listened to the audio: "voice-over" means speech-like
  harmonics in the spectrogram, not a transcript.

## Known limitations

- All five are TikTok reposts (576×1024 or 1024×576, re-encoded). Fine detail and exact colours lose
  a little in the re-encode; the TikTok watermark sits in a corner of most frames.
- They are spec ads for real brands (ClickUp, Dropbox, Holo) made by independent motion designers.
  The skills copy the *grammar* (pacing, type behaviour, layouts), never the brands, logos or copy.
- Typeface names are best matches by classification, not confirmed fonts.
