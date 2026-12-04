---
name: premium-minimal-edit
description: Edit or plan vertical reels (Instagram Reels, TikTok, Shorts) in a clean, premium, minimal style. It covers talking-head and voice-over clips, and narrated promo reels for a business built from its own photos. The look is word-by-word kinetic captions with one hero word per phrase (italic serif by default, heavy grotesk, or a colour box), one accent colour (electric blue or the client's brand colour), literal pictures, a faint clean grain, short ease-out reveals and hard cuts. It ships a Remotion renderer (assets/reel-kit) with 20 scene types and location stamps, an AI-voice aligner and a stills checker. Use when the user wants a new video edited "in this style", a promo, ad or portfolio reel for a client or business, a caption/animation timeline from a transcript, or an editor's spec for a podcast clip or explainer reel.
---

# Premium Minimal Edit — style guide

Derived from frame-by-frame analysis of 23 reference reels. Measured evidence:
- `references/timing.md`: when things appear relative to the spoken words.
- `references/design.md`: type, colour, layout, textures and frame recipes.
- `references/animation.md`: every animation, with durations, easing and per-frame values.
- `references/scenes.md`: the 20 scene types the renderer can draw, with their fields and when to use each.
- `research/`: per-video transcripts, frame-by-frame breakdowns, stats and the video index.
- `assets/reel-kit/`: the Remotion renderer, with three example edits. See "The renderer" below.

The new videos will have a different speaker, script and topic. These rules are content-independent: they key off word **roles** (set-up word, hero word, key term, noun you can show), not specific words.

There are two kinds of video:
- **Talking head or voice-over.** A speaker's clip or a recorded voice, transcribed. This is what the reference reels are.
- **Promo reel for a business.** There's no speaker and no transcript, only the client's own photos. You write the script from their website and an AI narrator reads it. See "Promo reel for a business" below.

The user's feedback overrides the references. Where they differ, rules 6, 9 and 12 and the "Sound" section follow what the user asked for on real edits: the test edits, and the Victoria Holmquist promo (2026-12-03).

## The look in one paragraph

A calm speaker on a dark (or bright, high-key) set. Captions build word by word on the speaker's chest. Small white grotesk words lead into **one big word per phrase**, and that word is set in a contrasting voice (bold italic serif by default, heavy grotesk for contrast, or white on an accent box), locked tight under the small line. One accent is the only colour: electric blue, or a client's brand colour. Each showable phrase gets dimmed **real footage of exactly that thing** (the storm, the flooded street, the river). Pivot lines become flat blue or off-white type cards with grain; explanations become thin-line diagrams on the same black or white canvas. Everything arrives fast (0–9 frames) with a smooth deceleration, sits perfectly still, and leaves by a hard cut. Frames are 60–90 % empty.

## Every video is its own film (read this first)

The style is shared: the type, the grain, the rise from the bottom, the hard cuts. **The film is not.** The structure, the hook, the scene moves and the ending have to be new for every client.

On 2026-12-04 a promo for a real-estate agency ("Luxury Residence", Poznań and Costa del Sol) came out as a copy of the Holmquist reel. It had the same photo-burst hook, prints on a table, line of dots, dot-map route, place names with photos in the letters, viewfinder ending and prints under the signature, in the same order. The user's verdict: "it creates the same video". The Holmquist reel is **one example of the style. It is never a template.**

So, for every new video:
- **Find the concept first** (workflow step 0b). It's one visual idea that comes from this client's own world and runs through the whole reel. For example: keys and doors for an estate agent, the pass and the plate for a restaurant, a sketch becoming a room for an architect.
- **Pick a story structure** from "Promo reel for a business", and not the one the last edit used.
- **Invent at least two new scene types** that only make sense for this client, build them in `Reel.tsx`, and add them to `references/scenes.md`. The scene list is a vocabulary that grows; it isn't a menu to work through.
- **Reuse at most a third** of the signature scenes of any earlier edit. Don't open or close the way either of the last two edits did. `npm run variety -- src/<edit>.ts` checks this against `past-edits.json`, and it must pass before any render.
- **Log the delivered edit** in `assets/reel-kit/past-edits.json`, so the next video knows what not to repeat.

## The 12 rules

**Timing** (`references/timing.md`)
1. **Word by word, on the voice.** Each small word appears on its spoken frame (median 0 fr offset). The hero appears **3 frames before** its word (median −0.10 s), never more than 6 fr early.
2. **One phrase = one caption group** of 2–6 words (median 3): small lead-in → hero → optional small tail. The group clears in 1 frame, 2–4 fr before the next phrase, or on a cut. A group carries across cuts that fall mid-phrase. **The hero must be readable for at least 0.5 s (15 fr) before its group clears.** If a phrase is shorter than that, merge it with the next phrase: one hero, the rest small (found when testing on a new edit).
3. **One hero per group, chosen by meaning**: the key content word (never a function word), wherever it falls (only 28 % are phrase-final). That's about 1 hero per 3 words, ~20 per minute.
4. **Picture follows the phrase.** Cut ~3 fr before a phrase's first word, or on the spoken noun for b-roll. Median shot ≈ 1.1–2.5 s. Montages of 0.3–1 s per clip run during examples. Return to the speaker for the thesis and punchlines.
4b. **B-roll shows exactly what is said, as real footage.** Mute test: with the sound off, a viewer should be able to guess the words from the picture. "Thunderstorm" → lightning footage. "Along a river" → a river in flood. "Warming climate" → a temperature map going blue to red. "More water in the atmosphere" → a satellite loop of water vapour.
   - Never use decorative shapes (orbs, rings, curves) or a loosely related painting to fill a line. The user rejected both as meaningless.
   - Use paintings only when no footage can show the idea (history, philosophy, an abstract feeling) or when the user asks for them.
   - Use 2D graphics only when they literally diagram the claim: a number counting up, a chart rising, a timeline.
   - **For a client promo, use the client's own photos of their own work.** Never use stock for their work: a stock room isn't the client's room.
   - **Show every place that's named.** Use a photo of that place. If the photo doesn't read as that city, add a location stamp. On the Holmquist reel, "Nobu in Marrakech" over a generic dining room didn't read as Marrakech until a stamp named it.
   - **Give every beat its own move.** A still photo with words on top is the fallback, not the default. The user called that look "boring". Pick from the scene types in `references/scenes.md`, and don't use the same move twice in a row.

**Design** (`references/design.md`)
5. **Two tiers**:
   - Small line: neo-grotesk, cap height 3–4 % of frame width.
   - Hero: 2.5–3.5× larger, word width 45–65 % of the frame, lowercase as spoken, tracking −2 to −4 %.
   - The small line sits *inside* the hero's ascender zone (0 to −20 px leading). Tail words go under the hero, right-aligned.
6. **Three hero voices, rotated:**
   - **Bold italic high-contrast serif (Playfair Display Italic): the default.** The user wants it for hero words, and called a lone heavy-grotesk hero ("Hotels.") bad on the Holmquist reel.
   - Heavy grotesk: for contrast only, at most one hero in four. Never put it on a word that stands alone on screen.
   - White text on a square-cornered accent-colour box: the key term or a name.

   Emphasis inside small lines = bold weight or the accent colour, never size.
7. **One accent colour.** Electric blue **#0A4CF5** (range #004CFF–#1369FA) is used for boxes, cards, strokes and blue text. The rest is white #FFFFFF, near-black #060614, off-white #FAF8FC, ink #111111. Footage is graded muted, dimmed, or B/W so the white type reads.
   - **For a client promo, use the brand's palette instead.** Take it from their site. In the kit, a `Theme` sets accent, light, dark, black, paper, ink and the photo grade. For example, Holmquist uses terracotta, espresso and cream.
   - It's still one accent, used the same way.
8. **Placement**:
   - Captions centred on the chest, 45–70 % from top (pick one band per video).
   - The top ~40 % stays clean for the face; never use the bottom 15 %.
   - During full-screen graphics, captions move to the top 5–25 %.
   - No outlines, no caption boxes, no heavy shadows.
9. **Clean texture: never a flat fill, never dirty.** One whole-frame layer sits over the picture *and* the type, on every frame:
   - one fine monochrome grain, faint (~10 % opacity), refreshed on twos
   - a soft vignette (edges ~30 % darker)

   This is `texture: 'clean'` in the kit, and **it's the default. Set it on every edit.**
   - The references are heavier: 16 % fine grain, 8 % coarse grain and a 45 % vignette. The kit's film look (`texture: 'film'`) also adds dust, hairs, paper fibre and a light leak.
   - The user called both "not clean" on the Holmquist reel. Use them only if the user asks for a film look by name.
   - If the user asks for more texture that still reads clean, use `texture: 'grain'`: a stronger, slightly larger fine grain that moves every frame and a soft matte, still with no dust. Render with `--crf 15`, or the grain is lost to compression.
   - **No mottle, no specks, ever.** Holmquist v5 laid a still paper sheet (clouds, mottle, a static tooth) under the graphic scenes to copy the references' paper cards. The user said it ruined the video: "dirt and dust". Texture is fine moving grain only, plus smooth light (a gradient, never a pattern).

   **No glows, and no blurred photos behind type.** On Holmquist v3 the user called every glow (on "feel", on "25", on the client names) "so AI", and disliked the blurred photo behind the prints and the client names. Emphasis is colour (the accent), size or position. A scene with type gets a clean ground: the cream page, a lit table, or the photo itself.

   Colour boxes and cards are never a flat colour:
   - a light-to-dark gradient: #3D74FF → #0A4CF5 → #0737C0, or the brand colour's own `light` and `dark`
   - faint ink grain

   Off-white gets faint paper grain. Footage and photos get the same grade, so every shot sits in one look.

**Animation** (`references/animation.md`)
10. **All text rises from the bottom; no exits. This is a fixed house rule. Never slide text in from the right, left or top, and don't offer it as an option.**
    - **Hero word:** starts 60 px below its place (at 1080 w; 40 px at 720 w) at 50 % opacity. It rises to rest over **8 fr** while fading to 100 % over the first 4 fr.
    - **Small words:** **no movement.** Each appears in place on its spoken word, grey to white in 3 fr, exactly as in the references. Don't animate the small words one by one with motion.
    - **Boxed hero:** the text rises the same way, and the blue box wipes in behind it (rule 11).

    Use expo ease-out `cubic-bezier(0.16, 1, 0.3, 1)` for every move. Text moves straight up only, never more than 60 px, and never moves again once it has landed.
11. **Signature accent: the blue marker-box wipe.** A thin vertical bar becomes full height in 1 frame, then sweeps right over **9–12 fr** with expo ease-out. Letters it passes turn white. It leads or trails the word by ~3 fr.
12. **Plain hard cuts between scenes, always.** No flashes, light leaks, whooshes or other transition effects by default. The user rejected them on the test edit ("so bad").

    A camera scene is different: a photo burst, prints landing or a viewfinder. Its short flash and shutter belong to the scene and aren't a transition. The user liked them on the Holmquist reel.

    Only if the user asks for a transition by name, these are what the references used, at most 2–6 per video at topic changes:
    - light leak, 4 fr
    - white flash, 2–6 fr
    - invert flash, 4 fr
    - follow-pan along a drawn stroke, 6–16 fr

    Open with a zoom-out from 110–130 % to 100 % over 10–14 fr, expo ease-out. End on the last hero, a blue card, a CTA, or a 7–27 fr fade.

## Workflow for a new video

0. **Get the brief** (Round 0 below) before anything else. Half of the Holmquist reel's cost was rework that the brief would have prevented. The user wanted 30 s or more and a script that said who she is, and nobody asked up front.
0b. **Find the concept** (Round 0b below). Read `assets/reel-kit/past-edits.json` first, so you know what has been done. Then pitch three different concepts and let the user pick one. Each concept has a story structure, a motif from the client's world, a hook and an ending, and the scene moves that come out of them.
1. **Get the words, with timestamps.**
   - **Talking head or voice-over:** transcribe with Whisper (`word_timestamps=True`).
   - **Promo reel:** write the script and get it approved as text. Then generate the voice and time it with the kit's `scripts/align-voice.mjs`. See "Promo reel for a business".
2. **Phrase it**: split at pauses ≥ 0.12 s or punctuation, with at most 6 words per group.
3. **Cast every group**: mark the hero word and its voice (serif / grotesk / box). Mark showable nouns for b-roll, pivot lines for type cards, and explanations for diagrams. This is a *proposal*; the user decides in step 3b.
3b. **Ask the user** (see "Ask before you build" below): style questions first, then the scenes, then the music and sounds. For anything seen or heard, render the options and send them (`npm run options`), so the user picks by eye and by ear, not from a description. Apply the answers to the timeline.
4. **Build the timeline** (rules 1–4): word in-points, hero −3 fr, group out-points, cuts, punch-ins every 2–4 sentences.
5. **Style it** (rules 5–9): pick one caption band and one accent colour for the whole video, and set `texture: 'clean'`. The text entrance is fixed: everything rises from the bottom (rule 10).
6. **Animate** (rules 10–12) with the values in `references/animation.md` §7 (easing table).
6a. **Check variety.** Run `npm run variety -- src/<edit>.ts`. It compares the edit's scenes with every edit in `past-edits.json`. If it fails, change the scenes (build a new scene type, or pick another move) until it passes. Never render a failing edit, and never loosen the check to make it pass.
6b. **Check stills before the full render.**
   - Render one frame per scene with `npm run stills -- <Composition> <dir> <frame…>`. It bundles once, so this takes seconds where a full render takes minutes.
   - Look at every frame. Check for clipped text, a caption over a face, a seal or label off the edge, or a sketch too faint to read. Fix these first.
7. **QA checklist**:

   **Captions and design**
   - Every group has exactly one hero.
   - No hero is a function word.
   - Heroes are italic serif unless there's a reason, and no grotesk word stands alone on screen.
   - No text moves after it lands.
   - No colour other than the one accent (the blue or the brand's).
   - Every frame is ≥ 60 % empty.
   - Captions never cover the face or the bottom 15 %.
   - `texture: 'clean'` is set (or `'grain'` if the user asked for more texture), and no colour card is a flat fill.
   - No glows, and no blurred photo behind type.

   **Pictures**
   - Every scene change is a plain hard cut. Camera scenes keep their own flash; any other flash or transition only if the user asked.
   - Mute test passes: every shot shows what is being said (rule 4b).
   - Every place the script names is shown, or stamped.
   - Every beat has its own move, and no two neighbouring scenes use the same scene type.

   **Sound**
   - No whooshes or risers. Camera sounds go only on camera scenes, and any hit only with the user's OK.
   - The mix peaks at −1 dBFS or lower. Measure it with `ffmpeg -i out/<name>.mp4 -af volumedetect -f null -` and read `max_volume`. Remotion ships ffmpeg in `node_modules/@remotion/compositor-<platform>/`. If it's too high, lower `gain`.
   - The music licence covers client work (see "Sound").

   **Promo reels**
   - The reel runs 30 s or longer.
   - It says who, what, for whom and where.
   - It ends with the website on screen.

   **Not a copy**
   - `npm run variety` passes: at most a third of the signature scenes are shared with any earlier edit, and the opener and closer differ from the last two edits.
   - At least two scene types were built new for this client.
   - The story structure is not the one the last edit used.
   - Mute test against the last edit: set the two side by side with the sound off. A viewer must not think they're the same video with new photos.

   **Process**
   - Stills of every scene were checked before the full render (step 6b).
   - After delivery, the edit is logged in `assets/reel-kit/past-edits.json`.
8. **Deliver at once.** Send the video file to the user the moment the render finishes, before any polishing. On the Holmquist reel the user had to ask where the video was. Then:
   - Give the path and length.
   - Say what's not checked yet.
   - For a client, remind them that the client approves the reel before it's posted.

## Ask before you build

The user directs the edit. You propose and they choose. Use the AskUserQuestion tool:
- Up to 4 questions per call, 2–4 options per question.
- Put your recommendation first, labelled "(Recommended)".
- Every question must stand on its own: quote the scene's words and time, because the user may see only the question dialog.
- Never render the full video before the brief, the concept, the style, the first scene, the music and the sounds are settled.

**Show, don't describe.** Text can't tell the user how a scene moves or how a track sounds, so for anything they see or hear, render the options and send them before asking:
- **Scenes:** 2–3 versions of the same stretch play side by side in one clip, labelled A, B, C, with the real voice.
- **Music and sounds:** each version of the same stretch is rendered on its own, with the real voice and its own music or sounds, so they hear it in the mix.

How:
1. List the sets in `src/choices.ts`. A set has an `id`, a `title`, a `kind` (`'look'` or `'sound'`), the stretch (`from`, `to` in seconds), and the `options`. Each option is a label and a copy of the edit with one thing changed: `withShot(edit, i, shot)` swaps a scene, and `variant(edit, {music})` swaps a field.
2. Run `npm run options -- out/options [<id> …]`. It writes `<id>.mp4` and `<id>.jpg` for a look set, and `<id>-A.mp4`, `<id>-B.mp4` … for a sound set.
3. Send the files with SendUserFile, in the same turn as the question.
4. Ask with AskUserQuestion. The options are "A: …", "B: …", "C: …", in the same order and with the same labels as the clip.
5. Apply the pick, then move on to the next set.

### Round 0: the brief (once per video)

Fill in this one-page brief from what the user already said and from the client's site, then confirm it in one AskUserQuestion call. Ask only about the lines you couldn't fill.

| Line | Default when the user doesn't say |
|---|---|
| **Length** | talking head: the clip's length · promo: **30–45 s** (the user called 22 s "too short") |
| **Who and what** (promo) | who the client is, what they do, for whom, and where, in facts from their own site. A promo has to inform. Slogans alone ("hello, home, expensive, let's shape your next space") were rejected. |
| **Proof** (promo) | named clients, years in business, places they've worked |
| **Places to show** | every place the script names (rule 4b) |
| **Call to action** | the last line, with the website or handle spelled out on screen |
| **Voice** | the speaker's own audio · promo: an AI narrator from a stock voice, never a clone of the client's voice |
| **Sound** | music bed, no whooshes, and camera sounds only on camera scenes (see "Sound") |
| **Formats** | 9:16 only, unless the user asks for 1:1 or 16:9 as well |
| **Who approves** | for a client, the client approves the reel (their name, photos and the AI voice) before it's posted |

### Round 0b: the concept (once per video, one call)

Read `assets/reel-kit/past-edits.json`, then pitch **three concepts** that differ from each other and from every logged edit. Each concept has:
- a one-line idea
- a story structure (see "Promo reel for a business")
- the motif from the client's world
- a hook and an ending
- 2–3 new scene moves that come out of the motif

Ask in one AskUserQuestion call, and put each concept's shot outline in the option `preview`. Example for an estate agent:
- **"The key"**: one brass key travels the whole reel. It turns in a door for the hook, hangs on a board of keys for the listings, and is handed over for the CTA. New moves: a door swings open onto each property, and a key board fills hook by hook.
- **"Sold quietly"**: off-market as the story. Listings are shown as a dossier being leafed through, and the addresses are redacted, then revealed. New moves: a dossier page turn, and a redaction bar wipe.
- **"One house, start to keys"**: the seven steps told on one property, the same house in every shot. New moves: a split screen of the house before and after staging, and a drone rise.

Never offer a concept that reuses the opener, the closer or the structure of the last edit.

### Round 1: style (once per video, one call)

| Question | Options (recommended first) |
|---|---|
| How fast should it feel? | **Calm premium**: 1.5–2.5 s shots, long talking-head stretches · **Punchy**: 0.8–1.5 s shots, more b-roll |
| Main picture between b-roll? | **Real person**: the speaker's footage · **Dark canvas**: voice-over essay look · **Bright paper cards** · for a promo, **the client's own photos** (recommended there) |
| Accent colour? | **Electric blue #0A4CF5** · Brand colour (user types it in Other). For a client promo, recommend the brand palette taken from their site. |

Don't ask about the text entrance: it always rises from the bottom (rule 10). Music isn't asked here; it's picked by ear in Round 3.

### Round 2: scenes

Once the script is approved and the voice is timed, build the first scene (the hook) in **three versions** from the concept. Render them side by side (`kind: 'look'`), send the clip and its still, and ask which one. The hook decides how the whole reel feels, so it is always shown, never just described.

Then ask *how* they want to decide the rest (one question):
- **"Show me the plan, I'll change what I want" (Recommended for videos over 30 s).** List every scene in chat as a numbered table: time, words, hero, voice, picture. Then ask which scene numbers they want to change, and run per-scene questions only for those.
- **"Ask me scene by scene."** For each scene, render its 2–3 versions side by side, send the clip, and ask. You can put up to 4 scenes in one AskUserQuestion call, but each one must have its own clip.
- For scenes in the plan table that the user wants to change, render the versions the same way.

**Per-scene questions.** Name the scene in the question, e.g. *Scene 3 (0:03–0:04), "is seeing his father"*.

| Question | Options (recommended first, adapted to the words) |
|---|---|
| What picture for this scene? | **Real footage of exactly what's said**: name the clip you found, e.g. "lightning storm over Colorado, night" · **The speaker** on camera · **Data graphic**, only if the line has a number or trend · **Painting**, only for history or abstract ideas. For a promo, offer **a scene type with the client's photo or facts**, e.g. "a line of 25 dots, one per year, the camera riding it". |
| Which word is the hero, and in what style? | your pick, e.g. **"father", italic serif** · the same word in heavy sans · another word in an accent box |

**Option previews.** In AskUserQuestion, the `preview` of each option repeats what's in the clip (the label, the picture, the hero word), so the dialog makes sense next to the video. A text mock alone is only for choices with nothing to see, such as which word is the hero.

**Defaults when the user skips.** Use the recommended option, and say in one line which scenes were defaulted.

### Round 3: music and sounds (by ear)

1. **Music.** Find 3 candidate tracks that fit "Sound" below: slow, sparse, cinematic, licensed for client work. Put them in `public/<project>/music/`. Make a `kind: 'sound'` set over the first 12–15 s, one option per track (`variant(edit, {music: {src, volume, loop}})`), plus "No music". Set each track's `volume` so its average sits about 12–15 dB under the voice, the same rule as the final mix. Render, send the clips, and ask which one.
2. **Sounds** (only when the plan has camera scenes). Make a sound set over one camera scene: camera shutters / a soft click only / silent. Render, send, and ask. Never offer whooshes, risers or hits (see "Sound").
3. Apply the picks to the edit. Only then render the full video.

### What each picture option means (all supported by the renderer)

| Option | Built as | Notes |
|---|---|---|
| **Real footage (default b-roll)** | a video clip of exactly the thing said: Commons (NASA, NOAA/CIRA, National Park Service clips are public domain), Pexels, Pixabay. Graded down (brightness ~0.7, a little muted), slow +5 % push-in, reframed to 9:16 | pick the clip's strongest 1–3 s; avoid clips with burned-in text, logos or subtitles, or crop them out. Natively vertical clips (CIRA "portrait") need no crop |
| **Painting / photo** | still from Wikimedia Commons, slow +4 % push-in, dimmed and muted | only when no footage can show the idea (history, philosophy, an abstract feeling), or the user asks |
| **Real person** | the speaker's own footage (talking head, punch-in reframes), or stock video of people from Pexels/Pixabay | captions sit on the chest band; never cover the face. Add a caption bed (the lower frame falls off to ~70 % near-black from 40 % height down) so white type reads on light or busy clothes. 16:9 footage: reframe to 9:16 on the face; if the source cuts to a wide shot whose face is too small to reframe, cover that stretch with b-roll instead |
| **Data graphic** | code-drawn on the near-black canvas, only when it literally diagrams the line (a number counting up, a rising chart, a timeline). The old `orb` / `ring` / `path` motifs are decoration: don't use them to illustrate a sentence | captions move to the top 5–25 % so the graphic owns the centre |
| **Type card** | flat blue (white text) or off-white (black text, blue serif hero) with grain | for pivot lines and punchlines; 1–2.5 s |
| **Camera scenes** | `montage` (photo burst), `prints` (instant photos landing), `camera` (viewfinder and snaps) | hooks, lists of work, the call to action; shutter sounds allowed |
| **Fact scenes** | `timeline` (a line of dots per year, camera on its tip), `route` (dot map, line flying between places), `clients` (a page of names, each with a print of the place), `blueprint` (floor plan drawing on, then the photo), `swatches` (material board from their photos) | years, origin and training, named clients, process, materials |
| **Moving stills** | `strips` (triptych), `image` with `rack: true` (focus pull) or `still: true` (no move, hard cuts), `pan` (slow dolly, not on calm lines) | three related things, close-ups, calm lines |
| **Location stamp** | `stamps` on the edit: the city blurs in letter by letter | every place the script names |

Fields, timings and examples for each are in `references/scenes.md`.

### Text entrance: always from the bottom

This is not a choice. Every word (hero, small words, boxed hero, card text) rises straight up into place, with the values in rule 10. Don't ask the user about direction, and don't mix in slides from the side or top, pops, or drops.

## Promo reel for a business

A narrated reel that says who a business is and what it does, built from the client's own photos. The Holmquist reel (`assets/reel-kit/src/holmquist.ts`, 41 s) shows how an edit is *written*. Don't copy its structure or scenes (see "Every video is its own film").

**Script.** Write it, and get it approved as text before generating any voice.
- **Length:** 30–45 s, which is 70–90 words at a calm narrator's pace (about 2 words a second).
- **Every structure must still say** who, what, for whom, where, and end on the website. Pick the structure in Round 0b, and never the one the last logged edit used:

  | Structure | Shape | Suits |
  |---|---|---|
  | **Fact ladder** (Holmquist, Luxury Residence) | hook → who → what → proof → where → how → payoff → CTA | used twice already, so avoid it for now |
  | **Problem → answer** | the buyer's pain in their words → what goes wrong elsewhere → how this business removes it, step by step → CTA | services, agencies, software |
  | **One project, start to finish** | follow one real job or property from the first call to the handover; the facts land along the way | builders, agents, studios with a process |
  | **Walk-through** | one continuous walk through one place, room by room or street by street; each space carries one fact | estates, hotels, restaurants, venues |
  | **The numbers** | 4–6 hard numbers from their site, each its own beat, then what they add up to | firms with track records |
  | **Manifesto** | three things they refuse to do, three things they insist on, then who they are | founders, craft brands |
  | **Before / after** | the same space or result, then and now, 3–4 times | renovation, staging, design |
  | **A day** | morning to night at the business, with real moments | restaurants, clinics, shops |

- **Hooks vary too.** Open with a question, a hard number, a cold open on one detail, a contrast line, a POV ("You've found the house. Now what?") or a bold claim. Don't use the opener of the last two edits.
- **Facts only from the client's own site or profiles.** Never invent a number, client or award.
- **One fact per short phrase.** The narrator pauses between phrases, so each fact gets its own beat and its own scene.

**Voice**
- **Use a stock AI narrator.** Holmquist used Higgsfield Seed Audio 1.5, voice "Maeve". Never clone the client's voice or fake their face.
- **Generate 2–3 takes of the approved script.** A 40 s take costs about 2.8 Higgsfield credits. Pick one by ear and keep the others.
- **Time the take:**
  1. Put the phrases in a text file, one per line.
  2. Run `npm run voice -- <take under public/> <phrases.txt> src/<client>_words.ts`.

  The aligner finds the pauses between phrases (no speech recognition), so the take must pause after every phrase. If it reports fewer speech segments than phrases, two phrases ran together: generate that take again.
- **Swapping takes:** re-run the aligner on the other file. Every cut and caption keys off word indices, so the edit follows the new timing.

**Pictures**
- **Collect the client's own project photos** from their site, and keep the file names readable (`nobu-hotel-hab.jpg`). List them in `Sheet.tsx` and render the `Sheet` composition to see them all at once before you cast.
- **Cast a move for every fact, from the concept.** Ask what this fact looks like *in this client's world*, then build that. The existing scene types (`references/scenes.md`) are earlier answers for other clients. Use one only when it's clearly the best picture for the line, and stay within the one-third limit.
  - How Holmquist's moves came about: her craft is drawing and materials, so "first sketch to the last detail" became a floor plan drawing on, and "every fabric, every stone" became swatches cut from her rooms. That *way of thinking* is the lesson. The blueprint and the swatches are not.
  - What the user rejected anywhere: glowing counters, passport pages with seals, glowing roll calls, filter-made sketches ("so AI"), grids of cards popping in, and plain lists of rows ("too boring").
- **Their portrait goes on the line that names them.**

**End.** Put a `signature` on the last shot: their name, one line on what they do and where, and the website in lowercase. The shot under it must differ from the last two edits' endings. Both logged edits ended on a viewfinder and then prints.

## Sound

Measured on the references: 22 of 23 have a **continuous music bed**. Their quietest moments sit **11–18 dB below the speech level** (median ≈ 13 dB), where a dry voice track would fall 30–50 dB. You feel the music more than you hear it.

- **Bed:** slow, sparse, cinematic. Neoclassical or ambient piano, soft strings, a pad. No drums, no vocals, no drops. It plays from frame 0 (or fades in over 10 fr), stays at one level, and fades out with the picture.
- **Level:** put the music's average about 12–15 dB under the voice. Check it in a pause: if the music is clearly audible there but never covers a word, it's right.
- **Sound effects: no whooshes, swooshes or risers, ever.** The user rejected:
  - whooshes on cuts on the test edit ("so bad"), and again on the Holmquist reel
  - a thunder hit on "thunderstorm" (it pumped in and out)

  Cuts are silent, and the music bed carries the video. One soft low boom under the turn onto the client's portrait went through on Holmquist v3 without complaint. Ask before using any other hit.
- **Camera sounds are welcome on camera scenes.** On the Holmquist reel the user asked for camera shutters instead of whooshes. v3's clicks also went through without complaint:
  - a shutter on each print that lands and on each viewfinder snap
  - a soft click on the photo burst (v3 also clicked on the counter landing and each passport seal; those scenes are gone in v4)

  Keep them clearly under the voice. Ask before adding any other kind of effect.
- **Headroom:** the mix must peak at −1 dBFS or lower. Holmquist v3 hit 0 dB. In the kit, lower `gain` on the edit: it scales voice, music and effects together and keeps the balance. Holmquist uses 0.85, which gives −1.4 dB.
- **Sourcing:**
  - Wikimedia Commons, filetype:audio. Good CC BY artists: Scott Buckley, Chris Zabriskie, Kai Engel, Kevin MacLeod.
  - Free Music Archive, Pixabay Music.
  - Credit CC BY tracks in the post caption.
  - Epidemic Sound, including its sounds in Higgsfield: client and brand work needs an Epidemic Pro plan or above, because Creator covers only non-commercial use. Check the licence before a client's reel goes out.
- **Pick by ear in Round 3:** render the voice over 3 candidate tracks plus "no music", and let the user listen and choose. Offer camera sounds only when the plan has camera scenes, also by ear, and never offer whooshes.

## Sourcing images and b-roll online

When the edit needs a picture for a spoken noun, search online. Don't leave a placeholder.

- **Real footage first → Wikimedia Commons videos** (search `<subject> filetype:video`). Prefer public domain (NASA, NOAA/CIRA satellite loops, National Park Service), CC0 or CC BY, and avoid CC BY-SA. Also Pexels and Pixabay. Look at a contact sheet of each clip and use its strongest moment.
- **Paintings, engravings, archival photos → Wikimedia Commons** (only when footage can't show the idea). Run `python scripts/commons_search.py "<subject> oil painting" --limit 5 --download assets/`. It returns only public-domain / CC0 / CC BY / CC BY-SA files at least 700 px tall, and saves a `.json` with author and licence next to each image.
  - Search with the *idea* plus a style word: "father son oil painting", "mother child painting 19th century", "crowd engraving", "scientist laboratory 1950s photograph".
  - Classical oil paintings suit abstract or emotional nouns (love, marriage, meaning, suffering) where no footage fits. They are never the default for concrete things that can be filmed.
- **Stock video and modern photos → Pexels or Pixabay** (free licences), searched on the web. Prefer slow, cinematic, shallow-focus, backlit clips of people alone or couples, and silhouettes.
- **Pick to fit the frame**: vertical or croppable to 9:16, one clear subject, room for the caption on the chest band, and dim enough (or graded down) for white type to read.
- **Licences**: use PD/CC0 freely. For CC BY / BY-SA, put the credit from the `.json` in the post description. Never use watermarked or rights-managed images.
- Every still gets a slow push-in (+2–5 % over the shot, linear) and the video's grade (muted or B/W).

## The renderer (`assets/reel-kit`)

A Remotion 4 project that draws any edit in this guide. Each edit is one `Edit` object: words, caption groups, scenes, sound and theme. It has three examples:
- the V19 re-edit (talking head)
- the Cloke interview (real-footage b-roll)
- the Holmquist promo (every promo scene type)

Its `README.md` has the steps. In short:
1. Copy the folder to a working folder (for example the gitignored `test-render/`), run `npm install`, and put the media in `public/`.
2. Write `src/<project>.ts` and register it in `Root.tsx`.
3. Run `npm run stills`, then `npm run render`.

The kit folder is the source of truth. Copy any renderer improvement back into it, so the next edit has it and git keeps it. Never put a client's photos or licensed sounds in the kit.

## Output format when planning an edit

When asked to plan an edit, produce a word-level timeline the editor (or code such as Remotion) can follow:

```json
{
  "fps": 30, "accent": "#0A4CF5", "caption_band_pct": 62,
  "small_reveal": "in_place_fade_3fr", "hero_reveal": "rise_60px_8fr", "texture": "clean",
  "groups": [
    { "in": 0.84, "out": 2.31,
      "small": [{"w": "People", "t": 0.84}, {"w": "can", "t": 0.98}, {"w": "literally", "t": 1.10}],
      "hero": {"w": "divorced", "t": 1.08, "in": 0.98, "voice": "serif_italic"},
      "tail": [] }
  ],
  "picture": [
    { "in": 0.0, "type": "talking_head", "zoom": "out_115_to_100_12fr" },
    { "in": 3.37, "type": "broll_video", "subject": "lightning storm at night", "src": "broll/lightning.ogg", "start": 13.0, "grade": "dim", "licence": "CC0" },
    { "in": 7.90, "type": "card_blue", "text": "It's on ● a dial, basically." }
  ],
  "transitions": [{ "at": 8.43, "type": "white_flash", "frames": 4 }]
}
```

## Variants seen in the references (optional accents, not the default)

| Family | Videos | What differs |
|---|---|---|
| **A: Editorial essay** (voice-over, no speaker or mostly cards) | V01–V03 | roman condensed serif hero with a 3-fr blur-rise; ● dot in the small line; colour-rotating blue / off-white / black cards every phrase; grainy illustrations; glitch, invert and white flashes; 0.5–1.2 s shots |
| **B: Podcast caption system** (the default this guide is built on) | V05, V09–V23 | grotesk + italic serif + blue box heroes; dark studio; serif headline *behind* the speaker as a hook; black-on-black diagrams; paintings; white halftone cards |
| C: Warm documentary | V04 | rounded geometric sans captions; peach-gold (#F3AC66) Didone hero; film-burn light leaks; black title cards |
| E: Handwritten notebook | V08 | marker handwriting on cream paper; doodles that boil on twos; ink-blob wipes |
| D: All-caps typewriter (avoid) | V06, V07 | 1-char-per-frame typing, glows and shadows, multiple colours: less premium |
