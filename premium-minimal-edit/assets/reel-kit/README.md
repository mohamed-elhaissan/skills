# reel-kit: the premium-minimal-edit renderer

A Remotion 4 project that draws a 1080×1920, 30 fps reel from one `Edit` object. Each edit sets:
- the words with their timestamps
- the caption groups
- the scenes
- the sound
- the theme

`../../SKILL.md` gives the style rules, and `../../references/scenes.md` lists every scene type and option.

**This folder is the source of truth.** Work on a copy, and copy any renderer improvement (in `src/Reel.tsx`, `src/timeline.ts` or `scripts/`) back here, so the skill keeps it. Media isn't stored here.

## Start a new edit

1. Copy this folder to a working folder outside the repo, or into the gitignored `test-render/`, then run `npm install`.
2. Put the media under `public/<project>/`: photos in `img/`, the voice take in `voice/`, and music and effects in `sfx/`.
3. Get the words:
   - **Talking head:** transcribe with Whisper word timestamps into `src/<project>_words.ts`.
   - **Promo reel:** write the approved script one phrase per line in `src/<project>_phrases.txt`, then run `npm run voice -- <project>/voice/<take>.wav src/<project>_phrases.txt src/<project>_words.ts`.
4. Write `src/<project>.ts`, exporting an `Edit`, and register it as a `<Composition>` in `src/Root.tsx`. Use the examples below only to see how an edit is written. **Don't copy one's structure or scenes:** the Luxury Residence reel was Holmquist with new photos, and the user rejected it as "the same video". Build at least two new scene types for the client in `src/Reel.tsx` (see `../../SKILL.md`, "Every video is its own film").
5. Show the user options: list the choices (the first scene in 3 versions, 3 music tracks, the camera sounds) in `src/choices.ts`, then run `npm run options -- out/options`. Look sets come out side by side, labelled A/B/C; sound sets come out as one clip per version. Send them and let the user pick. Then apply the picks.
6. Check variety: `npm run variety -- src/<project>.ts`. It compares the edit with every edit in `past-edits.json` and must pass before you render.
7. Check stills: `npm run stills -- <CompositionId> out/stills <frame> <frame> …`, one frame per scene.
8. Render: `npm run render -- <CompositionId> out/<project>.mp4`.
9. Check the peak: `node_modules/@remotion/compositor-*/ffmpeg -i out/<project>.mp4 -af volumedetect -f null -` should print `max_volume` at −1 dB or below. If it's higher, lower `gain` on the edit.
10. After delivery, add the edit to `past-edits.json`: name, date, client, structure, hook, motif, palette, the shot kinds in order, and the ending.

To see a folder of photos at once, list them in `src/Sheet.tsx` and run `npm run sheet`.

## Examples

| Composition | File | What it is | Media it expects in `public/` |
|---|---|---|---|
| `Reel` | `src/timeline.ts` (+ `words.ts`) | Re-edit of reference V19's audio: talking head, paintings, cards | `audio.m4a`, `speaker.mp4`, `img/*.jpg` |
| `Cloke` | `src/cloke.ts` (+ `cloke_words.ts`) | Interview clip with real-footage b-roll and a music bed | `cloke/audio.mp4`, `cloke/clip.mp4`, `cloke/music.mp4`, `cloke/broll/*` |
| `Holmquist` | `src/holmquist.ts` (+ `holmquist_words.ts`, `holmquist_phrases.txt`; v3 in `holmquist_v3.ts`) | 41 s promo for an interior architect, v5: AI narrator, her own photos, a line of years, a dot-map route, client names with the hotel photos inside the letters, a floor-plan blueprint, swatches cut out of her rooms onto a material board, blur-in type, motion blur on moves, `grain` texture, no glows, camera sounds | `holmquist/img/*`, `holmquist/voice/take5-maeve-long.wav`, `holmquist/sfx/*` |

The examples' media is kept only in the original `test-render/public/`, because it's the client's photos and licensed sounds. Without it, the examples won't render. They still show how an edit is written.
