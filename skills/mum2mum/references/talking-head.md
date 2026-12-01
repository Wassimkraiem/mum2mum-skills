# Talking heads in the felt style

The person stays real and natural; the felt world reacts to what they say. The speaker is the proof, the felt is the joke
and the memory.

## Steps
1. Raw recording: cut it with `raw-footage-cut` first (best takes, short pauses). Get word times as
   `words.json` = `[[start, end, "word"], ...]` on the CUT clip, and correct the Tunisian spelling by hand: speech
   recognition gets dialect wrong and captions show every mistake. Cut under 100 s.
2. Run `talk.py`. It extracts 30 fps frames, cleans the voice, adds `talk.js` and a playing `film.js`.
3. Look at 3 frames. Set `FOOT.face` (eyes as fractions of the frame) so patch and heart crops hold the face.
4. Replace the starter's beat times with real ones from `words.json`. Cue sounds on the same words in `make_audio.py`
   (`audio/voice.wav` is mixed in by itself and the music ducks under it).
5. Check stills at every layout and caption, then Edit Hub, as in SKILL.md.

## Layouts (talk.js)
| Call | Look | Use for |
|---|---|---|
| `full(T, zoom)` | full frame, warm, soft vignette | hook, emotion, the honest line |
| `bg(key); patch(T, k)` | `k` 0 to 1 sews the footage onto the ground as a stitched card, words above, garments peek over its edge | explaining, lists, showing props |
| `bg(key); heartCam(T, cx, cy, s, r, zoom)` | the speaker inside the stitched pink heart | "mum to mum" lines, the call to action |
| no footage, felt scene only | voice continues over a kit scene (tag, wardrobe, pot, line) | the key image, 1.5-3 s |
| `captions(t, y)` | up to 3 words on a green stitched label, spoken word in butter | always, unless `say()` already shows those words |

## Rules
- Change layout on meaning, about every 3-6 s; open on `full` with a face and felt words in the first second.
- Footage moves on `T`, felt on `t`: a real person on twos looks broken, felt at 30 fps loses its charm.
- Never cover eyes or mouth. Captions at y 1500 on full, under the card on patch. Nothing below y 1760.
- Do not show the same words as a headline and a caption: skip captions for that line.
- Light grade only, no skin smoothing, no face filters. Max one felt gag per sentence; the voice wins.
- End on `endcard` after the voice stops.
- Ask before using a real mum's or a child's face; blur or crop children unless the user confirms consent.
