# Watch mode

A story's scenes played as short films, in place of the opening cinematics (user,
2026-12-27/28: liked as it is, and every story that gets Watch mode is made this way).
Reference: all `*-watch.js` files of the Little Mermaid (`witch-watch.js` for the pace,
`under-the-sea-watch.js` for friends placed per shot, `treasure-watch.js` for a held prop,
`storm-watch.js` for a fall and a carry). Add it to another story or scene only when asked;
a new story gets films instead of openings.

## What the player sees

- The scene opens still, with no opening cinematic and nothing playing by itself. The
  cinematic button on the story card starts the film; Stop ends it. For each newly opened Watch
  scene the button pulses gently three times, one second after the first fully revealed render.
  Stop/replay does not repeat it; clicking the button cancels it (user, 2027-01-01).
  Reduced motion disables it.
- The characters act the scene's story, told in subtitles at the bottom. If recorded narration is downloaded for this scene and language, it plays with the film; otherwise subtitles remain.
- The logo moves to the top left while a film plays (user, 2026-12-28), opposite the Stop
  button; it returns to the bottom right in play.
- In the ordinary Read mode, at the end the scene returns to play. It never moves to another scene and adds no
  next-scene button. Story-tap cinematics in play stay as they are.

## Watch Stories (homepage)

The dedicated Watch Stories gallery lists only completed Watch-enabled stories
(`stories/activities.js`: `watch`). Add new stories here when **all** their numbered
scenes have a film. The regular Complete Story reading page is excluded. Selecting
a card plays from Scene 1 and advances through the numbered scenes with fades;
the final scene stops without looping. A numbered button jumps directly to that
scene and continues. One Play/Pause toggle stops and resets the active film, then
restarts it at zero on Play. All controls, including Back, auto-hide after five seconds
of no input during playback; tapping the canvas reveals them without changing the film.
Controls stay visible when paused. The same narration cache, captions, audio balance,
and once-per-app-session download reminder are used. No progress bar or extra
scene instance. Back returns to the filtered gallery; the normal Read flow does
not advance scenes automatically.

## Directing

- About 70 seconds a scene. Something happens all the time: no long waits.
- Never slow everything down to fill the time (user, 2026-12-28: a jump looked like
  floating). Jumps, hops, throws, drops, chops and falls play at their own pace, about 1
  second for a jump; stretch the moments before and after them in the story's time map.
- The film has its own narration (user, 2026-12-28): one short line for each moment,
  simple words for a child, a little speech or a question where it fits. It tells what is
  on screen now. The story card keeps its own text.
- Every sentence of the card's text is acted, in order: arriving, looking, reacting, doing.
  Reuse the scene's characters, props, taps and sounds; no new scene set.
- One shot for each moment, about 8 to 12 seconds, joined by soft cuts.
- The camera moves slowly all the time (`drift`: a glide round with a push closer),
  never fast, never round the whole scene.
- Close, for a phone held upright: about 3 to 6 units away (more only for a ship or a
  palace). Both characters of a moment are in view, turned to the camera, with nothing in
  the way (clear kelp or send passers-by off the set in `onShot` / `start`).
- Characters ease into every pose, turn and swim: never switch `weight`, `swim` or a yaw
  from one value to another in a frame (use `between`, `smooth`, a shortest-way turn).

## Acting (from the user's viewing, 2026-12-28)

- What is held is held properly: an axe in both hands, raised, then swung into the trunk; a
  carried animal at the chest, clear of the head, with the arms still while running.
- Whoever moves, steps: a hen crossing a table moves its legs; nothing slides.
- The shot shows what the action is done to (the wolf blows: the house is in view too).
- A window someone peeks through is a real hole. Joy reads from afar: jumps, raised arms.
- A sleeper sits or lies, never stands; eyes are shut before someone is alive.
- A change that is the child's to make (Pinocchio turning into a boy) waits for the tap.

## Code

- `<scene>-watch.js` exports `create<Scene>Film(…)`, which returns `createFilm({ duration,
  shots, captionTimes, act, start, reset, onShot, tempo, drift })` (`core/story-watch.js`),
  and the timings `<SCENE>_FILM` (and `_STEPS`) for the tests.
- A shot is `{ at, look, angle, distance, height, push, drift }`. `drift: .26` on the film
  gives every shot a glide; set a smaller one on a shot where it would hide the subject.
- `act(t, passed)` sets every `travel` channel from `t` alone, so a film plays the same each
  time; `passed(at)` fires taps and sounds once. A reaction lasts only a few seconds: tap
  again to keep something on screen.
- `narration`: the lines, in the scene's `metadata.js` entry (English) and in its
  `lang/<code>.js` entry, the same count in each. `captionTimes`: one script time per line,
  usually the shot's start; leave at least 4 seconds to read.
- The scene returns `Object.assign(template.complete({ … }), { watch: film })`, has no
  `intro`, and calls `film.reset()` in its `reset()`. The shell does the rest (button,
  subtitles, cuts, camera).

## Checks

- `tests/<id>-watch.test.mjs`: `checkFilms(story, { '<scene>': { ground } }, { hero,
  characters })` (`tests/helpers/watch-checks.mjs`): no opening, camera slow and above the
  ground, no jumps or jerks, plays the same twice, a time to read for every line.
- Framing and hidden subjects, by numbers (no screenshots):
  `node scripts/check-watch.mjs <id> "Little Mermaid,Sea witch"`.
- A story test per scene for its beats, driving `scene.watch.start()` and
  `scene.watch.update(dt)` before `scene.update(dt)`; script seconds are `when / watch.tempo`
  in real time.
- Then `node scripts/generate-sw.mjs`.

## Optional recorded narration

Keep one finished MP3 per scene and language. Add its scene ID, app-relative path, byte size and content revision to `core/narration.js`. Never add unapproved variants. These MP3s are excluded from the release precache. Settings offers independent manual language downloads; automatic updates default off and apply only to previously downloaded languages. Playback reads only the separate narration cache, follows the Watch clock and stops with the film. If a language or file is absent, Watch stays caption-only. Preserve music and effects.

For Eleven v4, use natural slow audio tags per caption and provide only the caption words: no spoken timestamps, extra words, music or sound effects. Use word alignment and waveform quiet boundaries; trim end breaths while preserving consonants. Apply approximately 25 ms fades, then pitch-preserving `atempo=0.80` to each spoken segment and place it in silence at its effective cue time (authored time divided by the film tempo). Fill the complete scene duration. Encode mono 32 kHz MP3 VBR LAME q5. Verify decoding, file sizes, durations and no overlapping speech. A 30% slowdown was rejected.


## Recorded Watch Timeline Lock

User decision (2027-01-01): do not retime a film with recorded narration during
visual improvements. Preserve authored and effective duration, tempo, shot and
caption timestamps, recorded-language narration text, exported FILM/STEPS and
all story action/sound cue times, including inline passed/between/glide/timeMap
expressions. Keep event order and the same existing MP3 bytes and cache revision.
Improve models, materials, lighting, framing, pose, expression and interpolation
within the original beats. Do not regenerate or stretch narration.

`tests/watch-timeline-lock.test.mjs` compares the actual built films against
`tests/fixtures/watch-timeline-lock.json`. It locks effective seconds (already
divided by tempo), exported FILM/STEPS, recorded words, file sizes, cache
revisions and actual Git blob hashes. Initial baseline: 10 English Little
Mermaid scenes and 10 English Three Little Pigs scenes. The same lock applies to the ten English Rapunzel, ten English Pinocchio, ten English Jack and the Beanstalk, and first four English Ugly Duckling scenes (user, 2027-01-01/02). It excludes camera
coordinates so visual composition can improve. It cannot automatically prove
every inline action timing or audio waveform sync; review changed action
expressions, run the existing story Watch tests, and watch/listen to the film
at its original pace on a device.

When adding an approved recording for a previously unrecorded scene/language,
append its baseline intentionally after verifying the audio alignment. For an
explicitly approved retime/re-record, review the timing and audio change
together. Only then update the corresponding entries using the test-only
`recordedWatchTimeline()` helper (inspect the resulting diff; preserve all
unrelated entries). Never automatically refresh the fixture in a test or
to make a visual-only change pass.
