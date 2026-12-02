# Timing with the script — measured rules

**Sources**
- Word-level Whisper transcripts of all 23 references (`research/transcripts/`).
- Frame-accurate onsets from the breakdowns (`research/breakdowns/`, section 3b): 289 verified word onsets and 759 picture changes.
- Global numbers: `research/data/timing_stats.json`.

Frame counts are at 30 fps. Whisper word starts carry about ±2 frames of error, so read the medians, not single values.

## 1. Captions follow the voice word by word

- **Every word appears as it is spoken.** Nothing is pre-shown (no full-sentence subtitles) and nothing lags.
- **Small (set-up) words land on the word**: median offset **0 frames** (IQR −2 to 0 fr, n=160).
- **Hero words lead the voice slightly**: median **−3 frames ≈ −0.10 s** (IQR −6 to 0 fr, n=129). 64 % of heroes appear more than 1 frame *before* the voice reaches them; only 14 % appear more than 3 frames late.

  The hero is on screen just as the word starts, so the eye arrives with the ear. If the hero has a 3–9-frame entrance animation, start it ~3 frames before the word so it *settles* about when the word is half spoken.
- **Two-word heroes** ("social rejection", "mood management", "dating style.") may appear as one unit at the first word's start, leading the second word by 6–12 frames.
- Practical rule: `caption_in = word_start − 0 fr` for small words; `hero_in = word_start − 3 fr` (never more than 6 fr early).

## 2. Grouping: what one caption holds

- A caption group = **one spoken phrase: 2–6 words, median 3**. Structure: *small lead-in words → one hero → optional small tail*.
- Phrases in the references (speech between pauses ≥ 0.12 s) last a median **2.6 s** (IQR 1.6–4.8 s).
- Speech rate is fast, **160–260 words/min (median ≈ 215)**, so a new word lands every ~0.28 s and a new group every 1–2.5 s.
- **Clearing**:
  - The whole group disappears in **1 frame**, usually **2–4 frames before the next phrase's first word**, so the next group starts on a clean frame.
  - A group also clears on a cut, *unless* the phrase straddles the cut. Then it carries across the cut unchanged (common in rapid b-roll montages).
- **The hero stays until the group clears.** No hero is ever removed while its phrase continues.
- **Minimum hold: 0.5 s (15 fr) of visible hero.** Fast speech produces 2–3-word phrases ("It doesn't matter", "All that matters") whose hero would show for only 4–7 frames. Merge such a phrase with the next one ("It doesn't **matter** what you tell them."): one hero, with the rest as lead-in or tail.

## 3. Which word gets the hero

Out of every group, **exactly one** word (or a tight two-word unit) is the hero. Choose by meaning, not position:

1. **The key content word of the phrase.** Nouns, adjectives and verbs of 2+ syllables (research, successful, loneliness, satisfaction, sedentary, unfiltered, purpose). The 129 verified heroes are all content words; function words ("the", "of", "and") are never heroes.
2. **Emotional or abstract words** go to the *serif* voice (painful, love, meaning, lonely, anxious, adventure, hatred).
3. **The technical or key term** of the video goes to the *blue box* (limbic system, macronutrients, newsletter, Purpose, a person's name).
4. **Contrast or twist words**: "wrong.", "opposite", "doesn't.", "but it isn't".
5. **Numbers and stats**: "45", "85%", "1 in 8000". These are set as an extra-large hero (≈ 2× normal hero).

Position: only **28 %** of heroes are phrase-final. The hero sits wherever the key word falls, and the words after it go small, underneath and right-aligned. Don't move the hero to the end.

**Frequency**: ≈ 1 hero per 3 spoken words, i.e. ~20 heroes per minute in podcast edits. Rotate voices so two consecutive groups rarely use the same hero treatment (V10).

## 4. Picture changes vs. speech

| Metric | Value |
|---|---|
| Median shot length (all refs) | **1.1 s** (IQR 0.24–2.1 s; the low quartile is flash/montage frames) |
| Podcast edits (family B) | 1.2–3.0 s median shots; 20–50 picture changes/min |
| Essay edits (family A) | 0.5–1.2 s median shots; 45–60 changes/min |
| Words per shot | median **3** (IQR 1–7) |
| Cuts within 0.5 s of a phrase start | **38 %**; median **−3 fr** (the picture changes ~0.1 s *before* the phrase's first word) |
| Cuts inside a word | 36 % (b-roll montage cuts on nouns, mid-phrase) |
| Cuts within 0.3 s of a sentence start | 35 % |

What this means:
- **New phrase → new picture, slightly early.** The default cut lands ~3 frames before the first word of a phrase (picture leads audio, like a mini J-cut).
- **B-roll illustrates the noun.** Inside a phrase, cut to b-roll *on* the spoken noun (mid-word is fine): "your **brain**" → brain render, "**Western art**" → painting. During lists or examples, run a montage of 0.3–1 s per clip, one clip per noun (V10: 11 clips in 10 s).
- **Return to the speaker** for the thesis, the opinion or the punchline, and for host reactions.
- **Type-only cards** (blue / off-white) sit on pivot phrases and punchlines and last one phrase (1–2.5 s).
- **Diagrams** hold for a whole sentence (3–7 s). Their parts build word by word: each label, line or dot appears on the word that names it.
- **Strobe montages** (2–3 fr per clip) are used only on words like "everyone", "always", "dread", "many".
- **Punch-in reframes** of the talking head land on sentence starts or emphasis words. Use one every 2–4 sentences so a single take looks multi-camera.

## 5. Openings and endings

- **Hook (0–3 s)**:
  - Frame 0 already shows text: a hook title, or the first caption.
  - An opening zoom-out (110–130 % → 100 % in 10–14 fr) runs under the first words.
  - The hook title is dropped at the first punch-in or cut (~2–4 s).
- **Pace curve**: densest b-roll in the first 20–30 s (the story or example), then longer talking-head stretches for the argument, then one card or punchline near the end.
- **Ending**: on the final hero word (cold), a full-bleed blue card, a CTA card (white or blue with a keyword in quotes), or a 7–27-frame fade to black or white. Never a long outro.

## 6. Recipe: placing everything on a new transcript

1. Transcribe with word timestamps.
2. Split into phrases at pauses ≥ 0.12 s or punctuation; cap groups at 6 words.
3. In each group, pick the hero (section 3) and its voice: grotesk by default, serif for emotional or abstract words, blue box for the key term.
4. Small words: `in = word.start`. Hero: `in = word.start − 3 fr`. Group out: `next_group.first_word.start − 3 fr`, or the cut.
5. Mark nouns that can be shown: b-roll cut `in = noun.start` (or the phrase start − 3 fr when the phrase is about that noun).
6. Every 2–4 sentences: a punch-in on the sentence start. Pivot or punchline phrase: a type card. Explanations: one diagram per sentence.
7. Add 2–6 transitions (flash or light leak, 2–6 fr) only at topic changes, centred on the cut.
