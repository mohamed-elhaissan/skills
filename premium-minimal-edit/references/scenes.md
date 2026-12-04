# Scene types the renderer draws

Every scene in `assets/reel-kit` is one `Shot` in an edit's `shots` list:
- `at` is the start time in seconds. Each shot runs until the next one starts.
- `captionY` (0–1) moves the captions for the whole shot, for example off a face or under a stack of prints.
- `ink: true` marks a light picture (a white room). It keeps its brightness (no dimming grade, no dark bed), and the captions turn to ink with a serif hero in the accent colour.
- Fields are typed in `src/timeline.ts`, and the drawing code is in `src/Reel.tsx`.

**Rule:** give every beat its own move, and don't use the same move twice in a row. A still photo with words on top is the fallback.

**This list is a vocabulary that grows, not a menu.** Each promo scene below was invented for one client's world. Reuse at most a third of any earlier edit's signature scenes, and build at least two new ones per promo (`npm run variety` checks both). Add every new scene type here, with its fields and the client it was built for.

## Talking-head and essay scenes (from the reference reels)

| `kind` | What it shows | Fields | Use it for |
|---|---|---|---|
| `video` | a clip: the speaker, or b-roll footage | `src`, `startFrom` (frames), `punch` (reframe scale, e.g. 1.12), `focusX`, `rate`, `broll` | Speaker: the thesis, opinions and punchlines. A punch-in every 2–4 sentences makes one take read as two cameras. B-roll (`broll: true`) is graded down and slowly pushes in 5 %. |
| `image` | a still with a slow +4 % push-in, graded by `theme.grade` | `src`, `focusX`/`focusY` (which part of a wide image to keep), `punch`, `bed` (dark caption bed), `rack`, `still` | A showable noun when there's no footage. With `rack: true` it opens 18 px soft and pulls into focus over 12 frames, like a macro lens: good for materials and close-ups. With `still: true` the frame doesn't move at all: use it on calm lines, and cut between two stills (or two framings of one wide photo) instead of moving the camera. |
| `blue` | flat accent card with gradient and ink grain | none | A pivot line or punchline, 1–2.5 s |
| `paper` | off-white card with paper grain | none | A thesis line, with black type and an accent italic hero |
| `dark` | near-black canvas with a soft accent glow | none | Voice-over essay look between pictures |
| `anim2d` | `orb`, `ring` or `path` motif | `motif` | **Don't use.** These are decoration, and the user rejected them as meaningless. Kept only for old edits. |

## Promo scenes (built for the Holmquist reel, 2026-12-03)

| `kind` | What happens | Fields | Use it for | Sound |
|---|---|---|---|---|
| `montage` | Photo burst: a new still every `every` frames. Each snaps in at 107 % with a 2-frame flash, and from `holdAt` the current one holds and drifts in. | `srcs`, `every` (frames, 3–5), `holdAt` (s) | The hook: "everything they've done" in 2 s | soft click per still |
| `prints` | Instant photos land one on another in the middle, each from 135 % with a turn. Each "develops" out of white over 12 frames. With `surface: 'table'` they land on a dark table under a warm pool of light; the default is a blurred copy of the newest, which the user disliked on Holmquist v3. | `items: {src, at}[]`, `surface` (set `'table'`) | A list of kinds of work ("Hotels. Restaurants. Homes. Even yachts.") | shutter per print |
| `strips` | Triptych: tall strips slide in from alternate ends 3 frames apart, then keep drifting against each other | `srcs` (3) | Three related things in one beat | none |
| `pan` | Slow eased dolly across a wide still | `src`, `from`/`to` (horizontal position 0–1) | **Not on a calm line.** The user called the dolly on "effortless to live in" bad (Holmquist v3); use `image` with `still: true` and a hard cut instead | none |
| `camera` | Viewfinder over `srcs[0]` (grid, corners, REC, timecode, a focus box that turns green). Each snap fires a white flash and moves to the next still. After the last snap, the stills land as prints. | `srcs`, `snaps` (s, one per still) | The call to action, snapping on its last words | shutter per snap |
| `timeline` | A line of dots, one per unit (a year), draws left to right while the camera rides its tip; every 5th dot is accent-coloured and numbered. When the last dot lands, the camera eases back to show the whole line. A big italic count above reads the dots and turns accent-coloured on landing (colour, no glow); a tracked word rises under it. | `count`, `land` (s), `pre`, `post`, `postAt` (s) | "25 years", any count of years or projects | none |
| `route` | A halftone dot map (Natural Earth land, cream seas) in the theme's ink. A dotted accent line flies from stop to stop with the camera on its tip, pulling out a little mid-leg and settling on arrival. Each stop gets a marker and a label (small tracked line + city in italic serif) as the line lands; then the camera pulls back to the whole route. The map fades into the page under the caption band. | `stops: {lon, lat, name, sub, at, from?, side?}[]`, `bounds` ([[W lon, S lat], [E lon, N lat]]) | Who they are: born, trained, based. Hide the caption groups the labels already say | none |
| `clients` | Type as a window: on espresso, each client's name is set huge in the italic serif, one word per line, with a photo of their place showing through the letters (it drifts slowly). Each line rises through a slit as the name is said; the camera glides down from name to name with motion blur, then pulls back to show them all under the tracked title. | `title`, `items: {text, sub, src, at}[]` | Named clients ("Trusted by …"), with a photo of each one from the client's own site. v4's cream page of rows (print beside name) was "too boring" | none |
| `blueprint` | An architect's floor plan, drawn in centimetres in `Reel.tsx` (`PLANS`), draws on line by line in white on blueprint blue: walls with hatching, openings, dimension lines, furniture, labels, a title block. The camera eases back as it fills; from `reveal` the real photo of that room wipes in behind a thin scan line | `plan` (key in `PLANS`), `src`, `reveal` (s), `focusX`, `title` | "From the first sketch to the last detail". Trace the plan from the room in the photo, so the drawing is that room | none |
| `swatches` | Cut from the rooms: a material board on cream, in a loose flat-lay of up to four slots. A `room` swatch starts as the client's room filling the top three quarters of the frame; it pushes in on the material, the room darkens around a white square cut line that draws on, and on `at` the square lifts out and flies onto the board (growing its white card and label) as the room fades. Later rooms slide in from the right over the board. Other swatches are set down by hand: they slide in from the side with a turn. | `items: {src, ar, x, y, zoom, label, at, room?}[]` (`x`/`y` = point of the photo in the swatch's middle, `zoom` = photo width in swatch widths, `ar` = photo width / height, `room: true` = cut it out of the room on screen; time `at` to the end of the word) | "Every fabric, every stone, chosen by hand": materials. v4's 2×2 grid of cards popping in was "too boring" | none |

## "The key" scenes (built for Luxury Residence, real estate, 2026-12-04)

The concept: one brass key, drawn in code (`KeyArt` in `Reel.tsx`, coloured from the theme's accent stops), runs through the reel. Reuse them only within the one-third limit; they're this client's answer.

| `kind` | What happens | Fields | Use it for | Sound |
|---|---|---|---|---|
| `door` | A closed navy double door with champagne mouldings, brass pulls and a keyhole escutcheon. The camera pushes in on the keyhole. A key's bow flies in from the camera and lands on the keyhole at `keyAt`, turns a quarter at `turnAt`, and at `openAt` both leaves swing open in perspective onto `src`, a photo or the client's own clip. | `src`, `video`, `startFrom`, `keyAt`, `turnAt`, `openAt`, `focusX` (s) | A hook about access ("we give you the key") | a lock turn, only with the user's OK |
| `keys` | A brass rail on a porcelain wall. Each key drops onto its hook at `at` and swings to rest. Under it, a paper tag on a cord shows the client's photo of the place, its name in italic serif and a tracked line. The camera glides from key to key (in-out, motion blur). With one item it's a close single key, for the CTA. | `items: {src, label, sub, at}[]`, `zoom` | Listings or places, one key per place; the last key for "ask for your key" | none |
| `keyhole` | The picture seen through a keyhole on navy, with a thin champagne rim, widening slowly. From `open` it opens out to the full frame. | `src`, `video`, `startFrom`, `open` (s), `focusX` | Discretion: "shown only to buyers we know", a private viewing | none |
| `keycut` | A big brass key whose teeth are cut one per step (V-cuts). The camera starts on the bit and eases back to the whole key after the last cut. The current step's name rises under it ("3 · PRESENTATION"). | `cuts` (s, one per tooth, up to 7), `labels` | A numbered process ("seven steps, from valuation to the keys") | none |

Theme option added with these: `paperHero` sets the serif hero's colour on light grounds. A pale accent such as champagne can't carry a hero on cream, so Luxury Residence sets its heroes there in ink.

**Replaced in Holmquist v4**, because the user said they read as AI: `counter` (glowing number over a blurred photo), `passport` (portrait and ink seals), `roll` (glowing names over a blurred photo) and `sketch` (filter-made line drawing). The renderer keeps them for old edits; use `timeline`, `route`, `clients` and `blueprint` instead.

| `kind` | What it showed | Fields |
|---|---|---|
| `counter` | A big italic number counting up over a blurred, dimmed photo, landing with a pop and halo | `src`, `to`, `land`, `pre`, `post`, `postAt` |
| `passport` | The portrait shrinks into a photo on a cream page; ink seals stamp on one by one | `src`, `label`, `focusX`, `seals: {title, sub, at}[]` |
| `roll` | Names stack up in italic serif over a dimmed photo; the newest glows | `src`, `title`, `items: {text, at}[]` |
| `sketch` | A filter-made pencil drawing of the photo draws on, then the photo wipes in | `src`, `reveal`, `focusX` |

## Edit-level options

| Field | What it does |
|---|---|
| `theme` | The palette: `accent`, `light`, `dark` (the accent's gradient stops), `black` (canvas), `paper`, `ink`, and `grade` (CSS filter on photos). The default is the electric blue. For a client, use their brand palette. |
| `texture` | Set `'clean'`: one faint fine grain plus a soft vignette. It's the default for every edit. `'grain'` is clean with a stronger, slightly larger grain that moves every frame and a soft matte (the darkest blacks lift to a warm near-black). Holmquist uses it, because the user asked for more texture that still reads clean; on cream pages it also adds a smooth, warm light falloff (brightest upper left). Render it with `--crf 15` so the grain survives compression. **Never put mottle or static specks on the picture:** Holmquist v5 laid a still paper sheet under the graphic scenes (soft clouds, mottle, a fine static tooth) to copy the references' paper cards, and the user said it looked like "dirt and dust". It was removed. With no value you get the reference look (heavier grain), and `'film'` adds dust, hairs, fibre and a light leak. The user rejected both of those as "not clean". |
| `stamps` | Location stamps, `{at, until, title, sub}`. The city name blurs in letter by letter (each letter soft to sharp, rising a little), and a second line (country and coordinates) fades in. v4 flipped the letters through random characters like a departures board; the user found the text motion unlike the references. Use one for every place the script names whose photo doesn't read as that place. |
| `signature` | End card on the last shot: `title` (name), `sub` (what and where), optional `url` (lowercase website, fades in after the name) and `at` (s) |
| `music` | `{src, volume, loop}`, a bed about 12–15 dB under the voice. It fades in over 10 frames and out with the picture. |
| `sfx` | One-shot sounds, `{src, at, volume}`: camera sounds on camera scenes, and any hit only with the user's OK (see SKILL.md "Sound"). Start each file early enough that its peak lands on the picture. |
| `gain` | Master volume on voice, music and effects together. Lower it until the mix peaks at −1 dBFS or below; Holmquist uses 0.85. |
| `flashes` | White flashes at given seconds. Off by default (rule 12). |
| `fadeOut` | Frames of fade to black at the end |

## Caption-group options

| Field | What it does |
|---|---|
| `voice` | The hero's style: `'serif'` (Playfair italic, the default), `'grotesk'` (contrast only) or `'box'` (accent box wipe) |
| `glow` | The hero blurs in with a soft light halo instead of rising. **Don't use.** The user called every glow "so AI" on Holmquist v3. For emphasis use the accent colour, size or position instead. |
| `hide` | No caption for this phrase, because the scene sets the words itself (counter, roll call) |
