# Animation logic — measured motion library

All durations were measured frame by frame from the references. Most are 30 fps, a few 24/25 fps. Durations are given at **30 fps**; at 24 fps keep the seconds, not the frame count.

The governing idea: **motion is almost entirely on the way in, and it is short**. Things arrive in 0–9 frames, sit still while they are read, and leave by a hard cut or an instant replace. No exit animations, no bounces on text, no looping wiggles.

> **House rule (overrides the menus below): all text rises from the bottom.**
> - Hero: 60 px (at 1080 w) → 0 over 8 fr, opacity 50 → 100 % over the first 4 fr, and **soft to sharp: blur 12 px → 0 over the first 5 fr** (the references' H2 blur-rise). Without the blur, the rise read as a hard-edged slide next to the references. Scene type (titles, labels, map names) uses the same rise with a 10 px blur.
> - Location names: each letter blurs in and rises 16 px, 1.2 fr apart; the second line fades in soft as one piece. Never scramble letters through random characters or type them on: no reference does it, and it reads as a tech effect.
> - **Motion blur on every move that crosses the frame** (camera glides, whips, cards flying or sliding in): a 180° shutter, as the references' After Effects renders have it (V09 whips, V10 pans, V23 card slides). The kit does it per shot (see `MotionBlur` in `Reel.tsx`). Average the samples as a running average with normal blending (sample k at opacity 1/k), never as a sum of 1/n-opacity copies with `plus-lighter`: the sum rounds every copy to 8 bits and banded white walls and dark gradients purple and green on Holmquist v5. A camera glide between two layouts uses in-out easing over ~16 fr, not expo-out: expo-out jumps a third of the way in its first frame, which even with motion blur is too fast to read.
> - Small words: no movement. They appear in place, grey to white over 3 fr (W2), as in the references.
> - Easing: expo-out on every move.
> - No slides from the side or top, no pops, no drops.
>
> The tables below are the measured research. They record what the reference editors did, not options to offer.

## 1. Caption word reveals (measured)

| ID | Animation | Frames (s) | Values | Easing | Feel | Seen in |
|---|---|---|---|---|---|---|
| W1 | **Hard pop** | 0–1 fr | opacity 0→100 in one frame; no move, no blur | none | crisp, metronomic, "on the beat" | V03, V04, V05, V08, V11–V13, V17, V22 (most common) |
| W2 | **Quick grey→white fade** | 2–3 fr (0.07–0.10 s) | word appears at 40–60 % opacity (reads grey), full by frame 3 | ease-out | gentle karaoke | V09, V10, V14, V18, V19, V21 |
| W3 | **Slow karaoke fade** | 5–8 fr (0.17–0.27 s) | 0→100 % with slight blur→sharp; often rendered on twos | ease-out | conversational, soft | V02 (paper cards), V20, V23 |
| W4 | **Slide-up** | 2–4 fr | rises ~45 px, full opacity from frame 1 (per-frame ≈ 32 / 13 / 0 px) | strong ease-out | light, snappy | V16 |
| W5 | Typewriter (outlier) | 1 character per frame | — | linear | mechanical, energetic, less premium | V06, V07 |

Words appear **one by one as they are spoken**. The small line accumulates ("It's" → "It's on" → "It's on a dial,"). Then the whole group **clears in one frame** when the next phrase starts or on a cut.

## 2. Hero entrances (measured; the house rule uses a longer, smoother version of W4/H5's straight-up move)

| ID | Animation | Frames (s) | Values | Easing | Feel | Seen in |
|---|---|---|---|---|---|---|
| H1 | **Hard pop** | 1 fr | full size, sharp | none | punchy | V03, V05, V09, V11–V14, V17 |
| H2 | **Blur-rise** | **3 fr (0.10 s)** | f1: ~50 % opacity, heavy blur, ~20–25 px below; f2: nearly sharp; f3: settled. Optional opacity tail +8 fr for multi-word heroes | fast ease-out | crisp-but-soft, editorial (the essay look) | V01 (every serif word), V23 |
| H3 | **Slide-left + fade** | **9–16 fr (0.3–0.5 s)** | starts 35–58 px right at 40–55 % opacity; per-frame offsets ≈ +50/+35/+25/+20/+15/+10/+8/+5/0 | long expo ease-out | smooth, floaty, "premium" | V15, V18, V19, V21 |
| H3b | Slide-in with **live re-centring** | 10 fr | new hero enters ~100 px right at 40 %; the already-placed words shift left ~8 px at the same time so the centred line stays centred | ease-out | elegant | V21 |
| H4 | **Slide from right, no fade** | 6–8 fr | ~50–55 px; per-frame ≈ 24, 6, 6, 2, 2, 1, 1 px | expo ease-out | snappy-smooth | V16 |
| H5 | **Drop-in** | 2 fr | pops 40 px above, settles | ease-out | snappy | V22 |
| H6 | **Grey→white fade in place** | 6–8 fr (0.2–0.27 s) | no movement; light grey/soft → full | ease-out | calm, used on flat cards | V02, V09 |
| H7 | Blur + glow + chromatic fringe | 8 fr | soft and fringed → sharp, the bloom stays | ease-out | dreamy (quote cards only) | V09 |

What to use: the house rule above, every time. These pairings record what the references did, not options to offer:
- clean podcast edits used W2 + H3
- essays used W2 + H2
- punchy edits used W1 + H1

## 3. Highlight box (the signature accent)

**Marker-box wipe**: a flat blue rectangle draws itself behind the hero.

- **Start**: a thin vertical bar (~6 px wide, ~70 % of box height) at the left edge. It reaches full height in 1 frame.
- **Growth**: the bar sweeps right. Measured per-frame growth (V10): +34, +75, +95, +70, +55, +40, +35, +25, +20 px, i.e. a fast start with a long tail.
- **Duration**: **6–20 fr (0.2–0.66 s)**, typically 9–12 fr. Expo ease-out.
- **Timing**: the box often leads the word by ~3–5 fr (V20), or starts ~3 fr after it (V05).
- **Letters**: letters the box has passed turn white; letters ahead of it stay grey (V10, V21).
- **Adding a word**: the box keeps extending.
- **Variants**: grow from centre (scale-X 35 %→100 %, 8 fr; V17); a translucent bar covering the lower 55 % of a line, sweeping with speech at ~10 px/frame (V23).
- **Exit**: never animated. It cuts with the group.

## 4. Transitions

**Default = hard cut.** Most videos have *no* dissolves at all. Stylised transitions are rare punctuation, used 2–8 times per video, always short.

| ID | Transition | Frames | Notes | Seen in |
|---|---|---|---|---|
| T1 | **Hard cut** | 0 | 90 %+ of all shot changes | all |
| T2 | **Light leak / film burn** | **4 fr** (stock flash) to 14–18 fr | warm orange/pink → white peak → cool wash; the cut hides under the white peak; captions stay on top | V04, V14, V16, V22 |
| T3 | **White flash** | 2–6 fr | 2 fr overexposed outgoing → 2 fr pure white → 2 fr overexposed incoming; sometimes tinted blue | V02, V03, V05, V06, V07, V18 |
| T4 | **Invert flash / inverted block** | 2–8 fr | 2 fr negative of outgoing + 2 fr negative of incoming, or a negative rectangle of the next shot over the current one | V01, V03 |
| T5 | Glitch / datamosh | 5 fr (max 20) | block smear between two b-roll shots; text stays clean | V02, V03, V05 |
| T6 | **Follow-pan along a stroke** | 6–16 fr | a stroke draws on, then the camera whips along it to the next layout; motion blur up to ~40 px; ease-in-out | V02, V09, V18 |
| T7 | Blur dissolve | 2–3 fr out + 2–3 fr in | outgoing blurs, incoming starts blurred and slightly scaled up | V22 |
| T8 | Colour dissolve (flat → flat) | 8–16 fr | blue ↔ white backgrounds only, linear, often stepped on twos | V02, V14 |
| T9 | Strobe montage | 2–3 fr per clip, 4–5 clips | for "everyone / always / many" ideas | V02, V05, V14 |
| T10 | Fade to black/white (ending only) | 7–27 fr | linear | V08, V15, V19, V20 |

## 5. Camera moves on footage and stills

| Move | Values | Easing |
|---|---|---|
| **Opening zoom-out (hook)** | 110–130 % → 100 % over **10–14 fr** (up to 30 fr); most of the move happens in the first 3 frames | expo ease-out (V05, V07, V11–V13, V20, V21, V23) |
| **Punch-in reframe** | hard cut of the same take to 1.1–1.35× (MCU → CU → ECU), on sentence or emphasis beats | cut (V05, V09, V10, V22) |
| Triple punch-in on a repeated word | 3 jumps 1.1×/1.15×/1.35×, 15–20 fr each | cut (V10 "Chip. Chip. Chip.") |
| **Ken Burns on stills/paintings** | +2–5 % scale over the shot (0.5–2.5 s) | linear (sometimes ease-out) |
| Slow drift on cards | < 1 %/s | linear |
| Motion-blur push-in | 85 % → 100 % in 12 fr, blur in the first 6 fr | ease-out (one "Why?" beat, V13) |

## 6. Graphic element motion

| Element | Frames | Easing | Notes |
|---|---|---|---|
| Stroke / arc draw-on (thick) | 8–10 fr | ease-out | trim-path from 0→100 %, then the camera follows (T6) |
| Line-art draw-on (thin) | 6–15 fr per element | linear to slight ease-out | dimension lines, rings, arrows; labels fade in 10–12 fr after |
| Line chart / sine path | 24–125 fr | linear stroke with a glowing leading dot; the camera tracks the tip | V11, V13 |
| Dot → sphere grow | 8–16 fr | ease-out; stagger 10–16 fr between items | V05, V11, V13 |
| Pop with overshoot | 3–4 fr (small → 110 % → 100 %) | back/spring | **only for objects, never type** (V02 sphere, V13 Earth on twos) |
| Photo-card slide-in | ~6 fr per card, stagger 4–8 fr | ease-out with a slight tilt | collages |
| Card fly-in with rotation | 5–12 fr | ease-out, rotate 20–35° → 0° | documents |
| Rounded video card scale-in | 3 fr, 95 → 100 % + small lift | ease-out | |
| Panel wipe (half inversion) | 12 fr | ease-out, on twos | the white panel turns half the line art black-on-white (V02) |
| Glow bloom | 6–15 fr | linear | radial blue glow behind objects or heads |
| Stop-motion flip | a new image every 2–3 fr | stepped | MRI slices, book covers (5 fr each) |

## 7. Easing reference (for After Effects, Premiere, Remotion, CSS)

| Name | cubic-bezier | Use |
|---|---|---|
| **expo-out** | `0.16, 1, 0.3, 1` | hero slides (H3/H4), box wipe, opening zoom-out, card slides |
| **quick-out** | `0.25, 1, 0.5, 1` | blur-rise (H2), small-word fades, drop-in |
| **in-out** | `0.65, 0, 0.35, 1` | follow-pans, orb drifts, layout scrolls |
| linear | — | stroke draws, Ken Burns, colour dissolves, fades to black |

In After Effects terms: expo-out ≈ outgoing influence 0–10 %, incoming influence 85–95 %.

**"On twos"**: some edits step position or opacity every 2 frames (12–15 fps feel) for a tactile, analog quality (V02 paper cards, V13 Earth, V18 hero drifts). Use it sparingly and consistently within a video.

## 8. Feel, in words

- **Snappy, not bouncy.** Reveals finish in about 0.1 s; the longest text move is 0.5 s.
- **Smooth deceleration.** Everything eases out (it arrives fast and settles slowly). Nothing eases in except whip-pans.
- **Subtle distances.** Text moves 20–60 px at 720 w (3–8 % of width), never across the frame.
- **Stillness after arrival.** Once placed, text doesn't wiggle, scale, or float (the only exception is a < 3 % slow drift on held cards).
- **Exits are cuts.** A caption group disappears in one frame, on the next phrase or the next shot.
