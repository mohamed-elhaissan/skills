---
name: premium-minimal-edit
description: Edit or plan vertical talking-head / voice-over reels (Instagram Reels, TikTok, Shorts) in a clean, premium, minimal style — word-by-word kinetic captions with one hero word per phrase (heavy grotesk, italic serif, or electric-blue box), a single electric-blue accent on black / off-white, literal real-footage b-roll, textured frames, short ease-out reveals and hard cuts. Use when the user wants a new video edited "in this style", asks for a caption/animation timeline from a transcript, or wants an editor's spec for a podcast clip or explainer reel.
---

# Premium Minimal Edit — style guide

Derived from frame-by-frame analysis of 23 reference reels. Measured evidence:
- `references/timing.md`: when things appear relative to the spoken words.
- `references/design.md`: type, colour, layout, textures and frame recipes.
- `references/animation.md`: every animation, with durations, easing and per-frame values.
- `research/`: per-video transcripts, frame-by-frame breakdowns, stats and the video index.

The new videos will have a different speaker, script and topic. These rules are content-independent: they key off word **roles** (set-up word, hero word, key term, noun you can show), not specific words.

## The look in one paragraph

A calm speaker on a dark (or bright, high-key) set. Captions build word by word on the speaker's chest. Small white grotesk words lead into **one big word per phrase**, and that word is set in a contrasting voice (heavy grotesk, bold italic serif, or white on an electric-blue box), locked tight under the small line. One electric blue is the only colour. Each showable phrase gets dimmed **real footage of exactly that thing** (the storm, the flooded street, the river). Pivot lines become flat blue or off-white type cards with grain; explanations become thin-line diagrams on the same black or white canvas. Everything arrives fast (0–9 frames) with a smooth deceleration, sits perfectly still, and leaves by a hard cut. Frames are 60–90 % empty.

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

**Design** (`references/design.md`)
5. **Two tiers**:
   - Small line: neo-grotesk, cap height 3–4 % of frame width.
   - Hero: 2.5–3.5× larger, word width 45–65 % of the frame, lowercase as spoken, tracking −2 to −4 %.
   - The small line sits *inside* the hero's ascender zone (0 to −20 px leading). Tail words go under the hero, right-aligned.
6. **Three hero voices, rotated:**
   - heavy grotesk (default)
   - bold italic high-contrast serif (emotional or abstract words)
   - white text on a square-cornered electric-blue box (the key term or a name)

   Emphasis inside small lines = bold weight or blue colour, never size.
7. **One accent colour.** Electric blue **#0A4CF5** (range #004CFF–#1369FA) is used for boxes, cards, strokes and blue text. The rest is white #FFFFFF, near-black #060614, off-white #FAF8FC, ink #111111. Footage is graded muted, dimmed, or B/W so the white type reads.
8. **Placement**:
   - Captions centred on the chest, 45–70 % from top (pick one band per video).
   - The top ~40 % stays clean for the face; never use the bottom 15 %.
   - During full-screen graphics, captions move to the top 5–25 %.
   - No outlines, no caption boxes, no heavy shadows.
9. **Texture everywhere; never a flat fill.** A whole-frame texture layer sits over the picture *and* the type, on every frame:
   - fine film grain (~16 %, refreshed on twos)
   - coarse grain (~8 %)
   - a soft vignette (edges ~45 % darker)

   The blue is never a flat colour. Blue boxes and blue cards get a light-to-dark gradient (#3D74FF → #0A4CF5 → #0737C0) plus printed-ink grain and soft mottling. Off-white gets paper grain. Footage gets the same grade and grain, so every clip sits in one look.

**Animation** (`references/animation.md`)
10. **All text rises from the bottom; no exits. This is a fixed house rule. Never slide text in from the right, left or top, and don't offer it as an option.**
    - **Hero word:** starts 60 px below its place (at 1080 w; 40 px at 720 w) at 50 % opacity. It rises to rest over **8 fr** while fading to 100 % over the first 4 fr.
    - **Small words:** **no movement.** Each appears in place on its spoken word, grey to white in 3 fr, exactly as in the references. Don't animate the small words one by one with motion.
    - **Boxed hero:** the text rises the same way, and the blue box wipes in behind it (rule 11).

    Use expo ease-out `cubic-bezier(0.16, 1, 0.3, 1)` for every move. Text moves straight up only, never more than 60 px, and never moves again once it has landed.
11. **Signature accent: the blue marker-box wipe.** A thin vertical bar becomes full height in 1 frame, then sweeps right over **9–12 fr** with expo ease-out. Letters it passes turn white. It leads or trails the word by ~3 fr.
12. **Plain hard cuts between scenes, always.** No flashes, light leaks, whooshes or other transition effects by default. The user rejected them on the test edit ("so bad"). Only if the user asks for a transition by name, these are what the references used, at most 2–6 per video at topic changes:
    - light leak, 4 fr
    - white flash, 2–6 fr
    - invert flash, 4 fr
    - follow-pan along a drawn stroke, 6–16 fr

    Open with a zoom-out from 110–130 % to 100 % over 10–14 fr, expo ease-out. End on the last hero, a blue card, a CTA, or a 7–27 fr fade.

## Workflow for a new video

1. **Transcribe** with word timestamps (Whisper `word_timestamps=True`).
2. **Phrase it**: split at pauses ≥ 0.12 s or punctuation, with at most 6 words per group.
3. **Cast every group**: mark the hero word and its voice (grotesk / serif / box). Mark showable nouns for b-roll, pivot lines for type cards, and explanations for diagrams. This is a *proposal*; the user decides in step 3b.
3b. **Ask the user** (see "Ask before you build" below): style questions first, then the scenes. Apply the answers to the timeline.
4. **Build the timeline** (rules 1–4): word in-points, hero −3 fr, group out-points, cuts, punch-ins every 2–4 sentences.
5. **Style it** (rules 5–9): pick one caption band and one accent blue for the whole video. The text entrance is fixed: everything rises from the bottom (rule 10).
6. **Animate** (rules 10–12) with the values in `references/animation.md` §7 (easing table).
7. **QA checklist**:
   - Every group has exactly one hero.
   - No hero is a function word.
   - No text moves after it lands.
   - No colour other than the blue.
   - Every frame is ≥ 60 % empty.
   - Captions never cover the face or the bottom 15 %.
   - Every scene change is a plain hard cut (no flash or transition effect unless the user asked).
   - Mute test passes: every b-roll shot shows what is being said (rule 4b).
   - Texture layer is on; no flat blue anywhere.
   - No sound effects unless the user asked for them.

## Ask before you build

The user directs the edit. You propose and they choose. Use the AskUserQuestion tool:
- Up to 4 questions per call, 2–4 options per question.
- Put your recommendation first, labelled "(Recommended)".
- Every question must stand on its own: quote the scene's words and time, because the user may see only the question dialog.
- Never render before the style questions and the scenes are settled.

### Round 1: style (once per video, one call)

| Question | Options (recommended first) |
|---|---|
| How fast should it feel? | **Calm premium**: 1.5–2.5 s shots, long talking-head stretches · **Punchy**: 0.8–1.5 s shots, more b-roll |
| Main picture between b-roll? | **Real person**: the speaker's footage · **Dark canvas**: voice-over essay look · **Bright paper cards** |
| Accent colour? | **Electric blue #0A4CF5** · Brand colour (user types it in Other) |
| Music? | 2–3 named tracks · No music (see "Sound") |

Don't ask about the text entrance: it always rises from the bottom (rule 10).

### Round 2: scenes

First ask *how* they want to decide (one question):
- **"Show me the plan, I'll change what I want" (Recommended for videos over 30 s).** List every scene in chat as a numbered table: time, words, hero, voice, picture. Then ask which scene numbers they want to change, and run per-scene questions only for those.
- **"Ask me scene by scene."** Use one AskUserQuestion call per scene, at most 3 questions per call (below). For long videos, group 2 scenes per call (4 questions max).

**Per-scene questions.** Name the scene in the question, e.g. *Scene 3 (0:03–0:04), "is seeing his father"*.

| Question | Options (recommended first, adapted to the words) |
|---|---|
| What picture for this scene? | **Real footage of exactly what's said**: name the clip you found, e.g. "lightning storm over Colorado, night" · **The speaker** on camera · **Data graphic**, only if the line has a number or trend · **Painting**, only for history or abstract ideas |
| Which word is the hero, and in what style? | your pick, e.g. **"father", heavy sans** · the same word in italic serif · another word in a blue box |

**Option previews.** When the tool supports `preview`, show the option's look in a short text mock, e.g. `[painting: father & son, dimmed]  is seeing his / FATHER ←`. When a choice is hard to imagine, render 1–2 stills of the options (`npx remotion still … --frame=N`) and show them before asking.

**Defaults when the user skips.** Use the recommended option, and say in one line which scenes were defaulted.

### What each picture option means (all supported by the renderer)

| Option | Built as | Notes |
|---|---|---|
| **Real footage (default b-roll)** | a video clip of exactly the thing said: Commons (NASA, NOAA/CIRA, National Park Service clips are public domain), Pexels, Pixabay. Graded down (brightness ~0.7, a little muted), slow +5 % push-in, reframed to 9:16 | pick the clip's strongest 1–3 s; avoid clips with burned-in text, logos or subtitles, or crop them out. Natively vertical clips (CIRA "portrait") need no crop |
| **Painting / photo** | still from Wikimedia Commons, slow +4 % push-in, dimmed and muted | only when no footage can show the idea (history, philosophy, an abstract feeling), or the user asks |
| **Real person** | the speaker's own footage (talking head, punch-in reframes), or stock video of people from Pexels/Pixabay | captions sit on the chest band; never cover the face. Add a caption bed (the lower frame falls off to ~70 % near-black from 40 % height down) so white type reads on light or busy clothes. 16:9 footage: reframe to 9:16 on the face; if the source cuts to a wide shot whose face is too small to reframe, cover that stretch with b-roll instead |
| **Data graphic** | code-drawn on the near-black canvas, only when it literally diagrams the line (a number counting up, a rising chart, a timeline). The old `orb` / `ring` / `path` motifs are decoration: don't use them to illustrate a sentence | captions move to the top 5–25 % so the graphic owns the centre |
| **Type card** | flat blue (white text) or off-white (black text, blue serif hero) with grain | for pivot lines and punchlines; 1–2.5 s |

### Text entrance: always from the bottom

This is not a choice. Every word (hero, small words, boxed hero, card text) rises straight up into place, with the values in rule 10. Don't ask the user about direction, and don't mix in slides from the side or top, pops, or drops.

## Sound

Measured on the references: 22 of 23 have a **continuous music bed**. Their quietest moments sit **11–18 dB below the speech level** (median ≈ 13 dB), where a dry voice track would fall 30–50 dB. You feel the music more than you hear it.

- **Bed:** slow, sparse, cinematic. Neoclassical or ambient piano, soft strings, a pad. No drums, no vocals, no drops. It plays from frame 0 (or fades in over 10 fr), stays at one level, and fades out with the picture.
- **Level:** put the music's average about 12–15 dB under the voice. Check it in a pause: if the music is clearly audible there but never covers a word, it's right.
- **Sound effects: none by default.** On the test edit the user rejected both whooshes on cuts ("so bad") and a thunder hit on "thunderstorm" (it pumped in and out). Cuts are silent, and the music bed carries the video. Add an effect only if the user asks for one by name.
- **Sourcing:**
  - Wikimedia Commons, filetype:audio. Good CC BY artists: Scott Buckley, Chris Zabriskie, Kai Engel, Kevin MacLeod.
  - Free Music Archive, Pixabay Music.
  - Credit CC BY tracks in the post caption.
- **Ask in Round 1:** add "Music?" to the style questions. Offer 2–3 named tracks plus "no music". Don't offer sound effects.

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

## Output format when planning an edit

When asked to plan an edit, produce a word-level timeline the editor (or code such as Remotion) can follow:

```json
{
  "fps": 30, "accent": "#0A4CF5", "caption_band_pct": 62,
  "small_reveal": "in_place_fade_3fr", "hero_reveal": "rise_60px_8fr", "texture": "grain16+coarse8+vignette",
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
