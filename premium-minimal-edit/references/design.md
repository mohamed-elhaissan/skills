# Design system — frame composition

Measured from 23 vertical reference edits (720×1280). Pixel values are given at **720 px wide**;
for 1080×1920, multiply by 1.5. Per-video evidence lives in `research/breakdowns/Vxx.md`.

## 1. The caption is the design

Every frame is built around one caption block. It has two tiers.

| Tier | Role | Typeface class | Size at 720 w | Case / tracking | Colour |
|---|---|---|---|---|---|
| **Small line** (set-up words) | carries the sentence | neo-grotesk (Helvetica Neue, Inter, SF Pro, Neue Haas), Regular–Bold | cap height **20–30 px (3–4 % of width)**; x-height 14–20 px | sentence case, tracking 0 | white #FFFFFF / #F6F5F8 on picture; near-black #111 or cobalt on paper |
| **Hero** (one per phrase) | the word the viewer should keep | one of three voices (below) | x-height **45–60 px (6–8 %)**; word width **45–65 % of frame**; ≈ **2.5–3.5×** the small line | lowercase as spoken, keep punctuation ("wrong.", "partner,"); tight tracking −2 to −4 % | same as the small line, or the accent blue |

**The three hero voices**: pick one per phrase, rotate, and never stack two voices in one phrase.

1. **Heavy grotesk**: the same family as the small line at Bold/Heavy/Black. This is the default hero, used in most podcast edits (V05, V09–V23).
2. **Display serif**: the "editorial" voice for emotional or abstract words (love, painful, meaning, loneliness, successful). It has two flavours:
   - *Bold italic high-contrast serif with ball terminals* (Playfair Display Bold Italic, GT Super Display Bold Italic, Canela Bold Italic, PP Editorial New Italic). This is the podcast family: V05, V09–V13, V15, V18–V21, V23.
   - *Roman high-contrast condensed serif with very tight tracking, letters touching* (Instrument Serif, Editorial New, Canela Condensed, GT Super Display, Garamond Bold at −40 to −60). This is the essay family: V01, V02, V03.
3. **Boxed hero**: white text (grotesk or italic serif) on a flat **electric-blue rectangle**. It is reserved for the key term, a name super, or the topic word. Specs:
   - Square corners.
   - Height = x-height + ascenders + ~8–12 px; padding 6–15 px horizontal.
   - The box sits *slightly low*: cap tops and the italic's ascenders poke above it, and letters may overhang the ends ("sticker offset" look; V17, V20).

**Interlock (the most recognisable detail).** The small line sits *inside* the hero's ascender zone:
- Its baseline is 0–20 px below the tops of the hero's ascenders, and leading is zero or negative, so the two lines read as one locked block.
- The small line is left-aligned to the hero's first letter, or slightly right of it.
- Continuation words go **under** the hero, small, right-aligned to its right edge ("sleeping / with your partner,").
- Optional: a small filled **● dot** replaces a word gap in the small line ("It's on ● a dial,", "that is as ●"; V01, V02).

**Staggered word spacing.** Small words are placed as separate layers, with gaps that follow the speech rhythm, so the block's edges are ragged rather than typeset (V16, V22).

**Multi-line heroes**: line pitch ≈ 0.85× the hero size, so ascenders and descenders interlock.

**Emphasis inside small lines** uses **bold weight** or **blue colour**, never size ("I spent **years**", "**Positive emotions** push you toward").

**No** outlines, strokes, boxes behind ordinary captions, or heavy drop shadows. Legibility comes from placement over dark clothing or a background, and at most a faint soft shadow. (Outliers V06/V07 use glows and shadows; they read as less premium. Avoid.)

## 2. Placement

| Context | Caption block position (centre, % from top) | Alignment |
|---|---|---|
| Talking head MCU | **45–70 %**, on the chest or chin, below the mouth. Each creator keeps one fixed band (e.g. 60 % V01, 70 % V09/V10, 45 % V14/V22) | centred horizontally (or centred in the empty side when the speaker is off-centre, V19) |
| B-roll / footage | 35–55 % (slightly higher than on talking heads) | centred |
| Flat type card | baseline 44–50 % (just above optical centre) | centred |
| Full-screen diagram / graphic | captions **jump to the top 5–25 %** so the graphic owns the centre | centred or left at a 6 % margin |
| Hook title (first 2–4 s) | top-left, 10–15 % from top, 3–4 lines flush-left, ~3–11 % margin | left |

- The **top ~40 % of a talking-head frame stays clean** (it's for the face).
- Side margins ≥ 60 px (8 %).
- Text never enters the bottom 15 % (platform UI). The only exception is a name box.
- Text covers **< 15 % of the frame area**. Most frames are 60–90 % negative space.

## 3. Colour

One accent, two neutrals, and the footage. Nothing else.

| Token | Hex (sampled range) | Use |
|---|---|---|
| **Accent: electric/cobalt blue** | **#0A4CF5** (range #004CFF – #1369FA; lighter azure #178DE2–#2E64D1 in some podcast edits) | full-bleed cards, highlight boxes, blue text on white, strokes, glows, hook-title key word (italic) |
| Off-white paper | **#FAF8FC** (#F3F3F4 – #FBF8FC, cool, faintly violet) | type cards, diagram canvas |
| Near-black | **#060614 / #0C090D** (studio #08090C – #141115) | studio backdrop, graphic canvas, memory cards |
| White | #FFFFFF / #F6F5F8 | type on picture and on blue |
| Ink | #111111 / #040205 | type on paper |
| "Not yet spoken" grey | white at 40–60 % (≈ #7B797B on dark, #8A8A8A on white) | the 2–6-frame state of a word as it fades in |

Rules:
- The blue is the **same hue everywhere in a video**: box, card, stroke, title italic, even the speaker's pen.
- Colour **rotates between scenes**, not inside them: blue card → off-white card → near-black → footage. Essay edits (V02, V03) switch almost every phrase.
- B-roll is graded **muted, dimmed, or B/W** so white type reads. It is warm golden for hope or love, and cold teal or B/W for pain or dread (colour carries meaning; V13).
- Single exceptions seen: peach-gold #F3AC66 Didone hero (V04, warm documentary variant) and a yellow highlighter on a paper clipping (V22). Don't add more.

## 4. Texture and grade

- **Fine monochrome grain/noise on flat blue cards**: visible mottling, never a clean vector flat (V01–V03, V19). Off-white cards get faint paper grain, a faint dot grid (~20 px pitch), or a very low-contrast halftone illustration (V20, V21, V23).
- Film grain on footage. Talking heads have crushed or cool blacks, warm skin, and a blue rim glow behind the head on dark sets.
- Illustrations: printmaking/woodcut grain, stippled or threshold (1-bit) photo cut-outs with ragged edges, blue duotone portraits.
- No vignette boxes, no gradients on type (exception: a subtle white→#E7E7E7 silver on italic heroes, V18).

## 5. Graphic vocabulary (motion-graphic inserts)

All of it sits on the same canvas as the talking head (black studio → black graphic; bright set → white card), so cutting away doesn't break the mood.

- **Thin line art**: 1–3 px white or blue hairlines with an outer glow (brain blueprints with dimension lines, rings with tick marks, constellation networks, sine/arc "life paths", line charts with a glowing leading dot).
- **Thick rounded strokes**: ~22–40 px cobalt arcs and S-curves that draw on and lead the camera.
- **Dots and orbs**: a single white or blue dot that grows into a sphere, an Earth or a logo; soft radial blue blooms; glassy translucent circles.
- **Photo cards**:
  - White-bordered photos stacked collage-style with a slight tilt.
  - Rounded-corner video cards (radius ≈ 3 % of width) floating on near-black, for "memory" footage.
  - Feathered photo cards on paper.
- **Documents**: paper scans with a page-curl corner, research-paper clippings, screenshots.
- **Classical oil paintings** (often AI-made) as b-roll for abstract nouns: full-bleed, untouched, with a slow push-in.
- Tiny labels: all-caps sans ≈ 9 px with dotted blue leader lines, or tiny italic serif.
- **Huge background word** in dark-blue serif behind an object ("SADNESS" behind a dot; V02).

## 6. Frame types and their recipes

1. **Talking head + caption**: speaker off-centre; caption block on the chest; nothing else.
2. **B-roll + caption**: literal image of the spoken noun, dimmed; one hero.
3. **Flat type card**: blue (white type), off-white (black or blue type) or near-black. 1–4 words, centred at 44–50 %. Used for pivot or punchline phrases.
4. **Diagram**: one object centred on a flat canvas, caption at the top, ≥ 60 % empty.
5. **Quote card**: full-frame blue with oversized white quote marks; or a rounded blue box with two lines of white bold sans for reported self-talk.
6. **Hook frame**: a 3–4-line serif headline with one blue italic line. The speaker is cut out and placed **in front** of the text, with a navy glow behind the head (V10, V11, V13).
7. **Split screen**: two cameras stacked (≈ 65/35), no divider, for reaction beats.
8. **CTA end card**: white or deep blue; keyword in serif inside quotes (Comment "PANAS"); small social-proof line in caps.
