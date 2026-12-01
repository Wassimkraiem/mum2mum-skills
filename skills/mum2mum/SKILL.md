---
name: mum2mum
description: Make videos, reels, teasers, talking-head edits, stories and post pictures for Mum2Mum (the Tunisian second-hand baby marketplace for mums) in its handmade felt style - hand-stitched felt clothes, the pink heart character, kraft tags, grounded green with butter yellow, chunky Arabic felt words, stop-motion movement, Tunisian dialect. Use whenever the user mentions Mum2Mum, m2m, "the felt style", "the heart mum", "same style as the teaser", or hands over a talking-head clip for this brand, or asks for any new video, ad, reel, post, carousel or picture for this brand, even if they do not name the skill.
---

# Mum2Mum felt style

Everything looks cut from felt, sewn by hand and shot like stop-motion: the brand sells clothes with a second life, so the
film itself looks handmade. All of it is code on one canvas, with no image generation.

## Whose brand
Mum2Mum is the user's own brand (Wassim set this skill up for her). Use only this felt style: take nothing from
other styles or projects (no blue, no paper page, no glass captions, no Montserrat), and never use footage, logos or faces
from other projects, even for a test. For test footage use the photos on mum2mum.vercel.app. The speaker is a mum.

## Start
1. Load `tunisian-script` for the dialect rules only (it was written for Wassim's own videos: where it says "Wassim",
   read "the user"; skip the parts about his channel and personal voice). If the `edithub` skill and `hub_*` tools exist, load `edithub`
   too; otherwise use the preview and render steps below.
2. Pick the films folder: the one `hub_workspace` names if Edit Hub exists, else a `films` folder the user chooses (ask once,
   e.g. `Documents/mum2mum-films`). Create the project there:
   `python ~/.claude/skills/mum2mum/scripts/new.py <films folder>/mum2mum-<name> <seconds> [1080x1920|1080x1350|1080x1080]`
   Then run `npm install` once in the new folder (it installs `puppeteer-core`, needed for stills and renders).
   It refuses to touch an existing folder. You get `kit.js` (the felt engine), a small playing `film.js`, `make_audio.py`
   with a placeholder groove, `index.html`, `render.js` and the fonts.
3. Read the closest example before writing:
   - `references/examples/teaser.js` - story teaser, 21.6 s (its engine is inlined: skip to `// ---- S1`)
   - `references/examples/escape.js` - fast story with living clothes, 14.4 s
   - `references/examples/follow-heart.js` - game that earns comments, 12 s
   - `references/examples/which-mum.js` - quiz with four characters, 15.8 s
   - `references/examples/posts.js` - five 4:5 pictures in one page
4. Write `film.js` (read the starter one first, or the write is refused; keep each film self-contained; change `kit.js` only to add a garment or prop).

## The world
| Part | Rule |
|---|---|
| Colours (`C`) | cream `#FBF8F4`, green `#5A7A57`, deep `#3F5B3D`, sage, blush `#EBB3A6`, butter `#F6E3A1`, ink `#2E2A27`, kraft and wood for tags and furniture. Add no others. |
| Grounds (`bg(key)`) | `cream blush butter deep green night`. Change ground on each scene: that is the pace. The last scene is `green`. |
| Words | Lalezar through `say()` or `word()`. Wordmark only in Fraunces 600 through `logo()`. On light grounds use green and ink, on dark grounds cream and butter. Two lines, 2-4 words each. |
| Heroes | The pink heart is a seller mum, the cream heart the mum who receives; together they become the logo. Clothes may have faces (`buddy`). |
| Signs | Kraft tag, stitched thread, butter dot as the full stop, blush three-stitch rule. |
| Ending | `endcard(q, t)`: استنّاونا + the butter dot drops + rule + logo. Hold it about 2.5 s. After launch, replace the word, keep the layout. |

## Motion
- `film(DUR, (t, T) => ...)`: `t` is stepped to 15 per second (all objects and words), `T` is smooth (camera and wipes
  only). Stepping is what makes it stop-motion; never move an object with `T`.
- Pure function of time: no state, no `Math.random` (use `hash(n)`), no `Date`.
- Land things with `spr()`, squash on contact (`sx`, `sy`), raise `up` while airborne so the shadow opens, add `jig(id, t)`
  for the hand-made wobble.
- Something lands on every beat. Pick a tempo (100 BPM story, 125 BPM exciting), cut on bars, and put one silence before
  the biggest hit.
- Transitions come from the story: push into a tag, clothes cover the lens, round or heart-shaped flood into the next ground.
- Frame 0 already shows the first words (`t0` about -0.3): it is the cover and the hook.
- For "more exciting": a chase, a burst, a game, a reveal, faster swaps and colour flips. Not more text.

## Kit (kit.js)
`put(sprite, x, y, {s, r, sx, sy, ax, ay, up, a})` · `say(line, cx, baseline, size, color, t, t0, {gap, out})` (right to
left, word by word, auto-fits 900 px) · `word(txt, size, color)` with `ay: BASE` · `mum(S.hP | S.hC, x, feetY, t, {s, sq, r,
happy, wide, sad, lx, ly})` · `buddy(name, x, y, {...})` · `thread(points, 0..1, color)` · `string(...)` · `tagOn(...)` ·
`logo(x, y, k)` · `endcard` · `bg` · `felt(w, h, layers)` for new props (SVG path layers; `st` adds stitches; the first layer
clips the rest unless `over: 1`).
Sprites in `S`: on1-3 onesies, dr1-2 dresses, so1-2 socks, ha1-2 beanies, pa1-2 trousers, hP/hC hearts, hp/hb/hc small
hearts, dot, tagS, tag, ward + door, pot + potB + hand + lid, fl1-2 flames.

## Voice
Tunisian, feminine, warm and playful, spoken to a mum friend. Ideas that work: «قدّاش من حاجة شريتها للبيبي؟»، «مازالت
بالإيتيكات»، «فما حاجة على النار»، «من ماما لماما»، «الدبش ملّ من الخزانة». The story behind every piece: mums buy out of joy,
the baby grows too fast, the clothes deserve another baby. Never guilt-trip a mum for buying too much.
Corrections so far: «إنتِ أناهي مالأمّهات؟» (not «إنتِ شنوّة من ماما؟»). Rejected looks: small tags ringed around a character;
a character in the same colour as its ground; a character right under the words.
Use no price, number, date, delivery term or review unless the user confirms it: the site's figures may be placeholders.

## Sound
Edit the music and `hit('folder/name', seconds, gain, pan)` cues in `make_audio.py`: kalimba, pizzicato, shaker and soft
kick, with cloth, paper, pop, wood and drip effects (the names are the files in `assets/sfx`, e.g. `swipe/cloth`,
`swipe/paper`, `knock/wood`, `pop/2`, `drip/plink`, `ui_pop/soft`, `mallet/marimba`); the peak of each effect lands on its hit. Aim for -14 to -13 LUFS and
peak below -1 dB (change the `tanh` drive, then measure with ffmpeg `ebur128`). You cannot hear it: say so.

## Talking heads
The same felt world around a real person: read `references/talking-head.md`, then
`python ~/.claude/skills/mum2mum/scripts/talk.py <films folder>/mum2mum-<name> <cut clip> [words.json]`.

## Check, then hand over
1. `node render.js snap 0 1.5 ...` in the film folder: one still per scene plus every transition (written to `snaps/`),
   then look at them. Look for: words covered or outside the 90 px side margins, cream words on cream objects, objects cut
   by the frame, empty frames, the logo untouched. On 9:16 keep words between y 300 and 1500.
2. Videos, with Edit Hub: `hub_project` (title, `DUR`), `hub_live`, then stop. Render only when asked, through `hub_render`.
   Videos, without Edit Hub: run `python make_audio.py`, then start `python -m http.server 8000` in the film folder (in the
   background) and tell the user to open `http://localhost:8000/?play` in Chrome or Edge (click the page once if there is no
   sound) and tell you what to change. Render only when asked: `node render.js 4` writes `render/video.mp4` (with the sound
   if `audio/mix.wav` exists). One render at a time.
3. Pictures: one per second in a page (see `posts.js`), `snap 0.2 1.2 ...` writes PNG for non-9:16 sizes. Rename and deliver them.
4. Tell the user which Arabic phrases you are least sure of.

## Traps
- Lalezar draws `…` as one dot; the kit swaps it for `...`. Digits use Fraunces.
- Canvas text is right to left by itself: never reverse Arabic.
- Draw words last, after the camera's `g.restore()`, or zooms push them off the sides and props cover them.
- A kraft tag holds about 560 px of words at its natural size.
- New sprites are baked in `build()`, never inside a frame.
