# Adding a new story

The order of work for a new story. The rules themselves are in [AGENTS.md](../AGENTS.md).
The first three stories (Little Mermaid, The Three Little Pigs, Pinocchio) were built before
the shared helpers existed and still copy some of them: follow this page where they differ.

## 1. Plan

- Write the story plan in the project's plan file for the story (one MD file per story,
  `sceneN:` lines with Lokasi, Sekitar, Klik, Teks in English) and agree it with the user. `Sekitar`
  lists what stands in the middle and in the far distance, up to the horizon (AGENTS.md, "Wide and
  rich places"); for a camera inside a room, only what its windows show. The plan
  stays out of the repository.
- Public-domain tale, original character designs (never a film adaptation's look).
- 9 or 10 scenes. Each scene: a story card text of one to three short sentences
  (`tests/stories.test.mjs` checks the count; keep it short for portrait), a film of about
  70 seconds that acts it out ([WATCH.md](WATCH.md), instead of an opening cinematic), and one
  story tap.

## 2. Files

```
stories/<id>/
  metadata.js      id, title, canvasLabel, scenes [{ id, title, text }] (frozen)
  lang/id.js       the same text in Indonesian (see stories/malin-kundang/lang/id.js)
  index.js         default { ...metadata, translations: { id }, load() { return { sceneFactories } } }
  audio.js         SOUNDS (core/audio-cues.js format), createStorySound
  music.js         MUSIC map keyed by scene ID (required bundler/status preview entry)
  characters.js    the cast (Universal Humanoid rig from core/humanoid/)
  <set>.js         sets and props, reused by later scenes with a seed or options
  <scene>-scene.js one file per scene: layout, story tap, build
  <scene>-watch.js its film (WATCH.md)
  SCENES.md        notes for agents, in Indonesian: rules, user decisions, module functions,
                   pitfalls (no story text, click lists or timings)
  thumbnail.webp   480 × 270
```

Register the story in `stories/catalog.js` (metadata and category: `fairy-tales`, `legends`, `learning`, or `people` for the true life of a real person) and `story.js` (thumbnail and
`loadModule`). A story ships in every language: add its `lang/id.js` and its title in `stories/titles.js`
(`tests/story-text.test.mjs` fails otherwise). `audio.js` ends with
`export const createStorySound = audio => createCueSound(audio, SOUNDS);`
(`core/story-sound.js`).

### Story titles

Use a clear, short title that tells a child or parent what the story is about
(user, 2026-12-26). Keep the English and Indonesian titles equivalent.

- Learning: name the subject or learning outcome, not the invented guide or
  mascot (for example, Exploring the Human Body / Mengenal Organ Tubuh).
- Great People: name the real person and their contribution or achievement.
- Legends: use the recognizable legend or principal character, with a short
  subtitle explaining its main event when helpful.
- Fairy Tales: keep the familiar classic title.
- Do not include invented supporting characters (such as Nara, Kirana or Momo)
  in the main title; they remain in the story itself.
- Keep the gallery, metadata, translation, canvas label and complete-story
  reading title consistent. Do not rename story IDs, folders or deep links
  merely to change a display title.

### Thumbnail artwork

- **Show one story moment.** Pick one main character or subject and one recognizable
  action. Keep the face, pose, and signature prop large enough to read on a two-column
  phone gallery. Supporting characters are welcome when they help explain that moment.
- **Use the game as the visual reference.** Prefer a screenshot from the actual scene.
  Look at a few angles and choose the one that best shows the action. If a browser
  capture is unavailable, consult the scene and model files for the character design,
  costume, palette, props, and setting. The finished image is an original illustration
  of that moment in the game's faceted low-poly 3D style. Use clear silhouettes,
  readable lighting, and one or two distinctive background details.
- **Compose for the card.** Keep faces and key props clear of the edges. Reserve a
  quiet area in the lower right for the category badge. Leave titles, logos, badges,
  watermarks, and game HUD out of the image. The gallery supplies the localized title
  and category label.
- **Export and check.** Save as `stories/<id>/thumbnail.webp`, 480 × 270 (16:9), and
  reference it in `story.js`. Preview the actual Choose Story card in a two-column
  portrait layout with its category label. Check that the main action is readable at
  card size, the badge leaves the focal details visible, and the colors work with
  neighboring cards. Regenerate `sw.js` with `node scripts/generate-sw.mjs` after
  changing the artwork and run `node --test tests/pwa.test.mjs tests/story-picker.test.mjs`.

References in the catalog include Jack climbing the beanstalk, the explorer meeting
Triceratops, Nezha sweeping his sash over the Eastern Sea, and Thor raising Mjolnir.

### SCENES.md

Every story uses these sections, in this order; leave out the ones with nothing to say.
`tests/story-notes.test.mjs` checks it.

```
# <Title>: catatan kode
## Aturan            rules and dated user decisions
## Kamera            play camera, limits, what must stay clear
## Tokoh             the cast: files, options, pose channels
## Modul bersama     sets, props, sound and music used by more than one scene
## Scene
### Scene 1: <title> (`<scene id>`)    title and id as in metadata.js; only scenes with notes
## Penutup dan AR    closing page and AR model
## Belum dikerjakan  only while something is unfinished
```

Extra headings inside a section are `###`.

## 3. A scene, built on the shared helpers

The example below still shows an opening (`MEADOW_STEPS`, `MEADOW_INTRO`), as older stories
have. A new scene replaces that part with a film: see [WATCH.md](WATCH.md).

```js
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createStoryClock, createActionClock, createStoryTap, hold, span, smooth, turnToward } from '../../core/story-timeline.js';
import { createPathMover } from '../../core/path-mover.js';
import { resetTravel } from '../../core/story-travel.js';
import { mergeRigidParts } from '../../core/merge-parts.js';

export const MEADOW_LAYOUT = Object.freeze({ hero: { x: 1.6, z: 2.4, yaw: -.4 }, house: { x: -4, z: -3 } });
// The height the camera must clear at (x, z): exported for tests/<id>-camera.test.mjs.
export const meadowGround = (x, z) => (Math.hypot(x - MEADOW_LAYOUT.house.x, z - MEADOW_LAYOUT.house.z) < 3 ? 5 : 0);
export const MEADOW_STEPS = Object.freeze({ walk: [1, 4], wave: [4.4, 6], settle: 12 });
export const MEADOW_INTRO = Object.freeze({ duration: 12, keys: [/* camera keys in step with the STEPS */] });
export const DANCE = Object.freeze({ end: 6 });
export const DANCE_CINEMATIC = Object.freeze({ duration: 6.6, fromPose: true, absolute: true, keys: [/* … */] });

export function createMeadowScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: MEADOW_INTRO });
  // … kit, lighting, set, characters (each with `travel`, `busy`, `onTap`, `reset`) …
  const S = MEADOW_STEPS, path = createPathMover([[-3, 0, 6], [0, 0, 4], [1.6, 0, 2.4]]);
  let heading = 0;
  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => !hero.busy, onSettle: () => { resetTravel(hero.travel); hero.reset(); } }); // back on its spot, taps from the first reaction
  const opening = {
    update(dt) {
      const t = clock.update(dt);
      if (clock.settled) return;                     // play has started
      const place = path.progress(smooth(span(t, S.walk)));
      heading = turnToward(heading, place.yaw, dt);
      Object.assign(hero.travel, { weight: 1, x: place.position[0], z: place.position[2], yaw: heading,
        walk: hold(t, S.walk, .4), wave: hold(t, S.wave, .7) });   // a wave needs edges of at least .7 s
      if (clock.passed(S.wave[0])) sound('hello');
    },
    reset() { clock.reset(); heading = 0; },
  };
  const dance = createActionClock(DANCE.end, { onEnd: () => { hero.travel.dance = 0; } });
  const story = createStoryTap({ plan: DANCE_CINEMATIC,
    ready: () => clock.settled && !dance.active && !hero.busy, playing: () => dance.active,
    start: () => { dance.start(); sound('dance'); }, react: hit => hero.onTap(hit) });

  const targets = [{ ...hero, cinematic: story.cinematic, onTap: story.onTap }, house, …];
  const things = [opening, { update: dt => dance.update(dt), reset: () => { dance.reset(); story.reset(); } }, hero, house, …];
  mergeRigidParts(THREE, scene);                     // last: fewer draw calls on phones
  return template.complete({ tapTargets: targets.map(toTapTarget), music,
    update(dt) { for (const thing of things) thing.update(dt); },
    reset() { for (const thing of things) thing.reset(); } });
}
```

A character a scene moves gives `travel` from `core/story-travel.js`
(`createTravel`, `createTravelMover`, `createWalkCycle`, `walkPose`, `carryPose`,
`wavePose`, right hand by default) and a `busy` flag that is true while a reaction plays.

### Optional coloring mode

When requested, add a coloring page to The Complete Story using the shared engine.
Follow [COLORING.md](COLORING.md) for the adapter, painted model, Play setting,
shadow, camera focus and story-specific test checklist. No duplicate UI or renderer.

### Optional puzzle mode

When requested, add a puzzle to The Complete Story: follow [PUZZLE.md](PUZZLE.md).

## 4. Tests for the story

Copy these and fill in the story's own lists:

- `tests/<id>-scale-tempo.test.mjs`: `checkScaleAndTempo(story, { main, scenery })`.
- `tests/<id>-camera.test.mjs`: `checkCameraClearance('<id>', [{ name, plan, ground, reach }])`
  for every story-tap `*_CINEMATIC` (and `*_INTRO` of an older scene), using the ground functions the scenes
  export.
- `tests/<id>-merge.test.mjs`: `checkMergeSafety(story)`.
- A test per scene for its story beats (who is where at which step, the story tap
  alternating), as the existing `<story>-<scene>-story` tests do.

These run without any change elsewhere: `stories.test.mjs` (metadata, taps, update and
reset), `story-replay.test.mjs` (openings of at most 14 s replay their sounds),
`wide-places.test.mjs` (wide ground and rich scenery),
`performance-budget.test.mjs` (700 visible meshes, 500k triangles, no light limit; quality first)
and `story-helpers.test.mjs` (every `sound('…')` name exists).

## 5. Checklist for each scene

- [ ] Outdoors a wide, rich place: near, middle and far layers up to the horizon. Indoors no wide
      map: a ceiling above the camera and only what the windows show (`tests/wide-places.test.mjs`).
- [ ] Every important object is a tap target with a short, repeatable reaction; small
      objects have a hit box (`createHitBox`).
- [ ] No tappable figure smaller than 1.4; the scene's main character is the largest.
- [ ] Reactions 1.6 to 2.6 s, driven by phase clocks; waves eased over ≥ .7 s; story code
      never re-triggers a figure while it is `busy`.
- [ ] The film shows the beat ([WATCH.md](WATCH.md)), passes `checkFilms` and
      `scripts/check-watch.mjs`, and `reset()` puts everything back.
- [ ] One story tap with `createStoryTap` (every other tap) and a `fromPose` cinematic.
- [ ] Camera keys clear roofs and props in landscape and portrait (1.45×), move less than
      .45 per frame (allow ≥ 2.4 s for a far jump), and never enter an interior's walls
      (`turnLimit` for doll's-house interiors).
- [ ] `mergeRigidParts` at the end of the build; animated parts have names. A scene with many
      characters can call `mergeColoredParts` instead with `checkColorMerge(story, sceneId)` in
      its merge test: about half the meshes, same picture.
- [ ] Sounds named in `SOUNDS`; one music score per story, or one per scene for a band
  (`core/score.js`, instruments in `core/instruments.js`; ready accompaniment in `core/band.js`; see `stories/thor/music.js`; test it with `checkBandMusic`).
- [ ] `node scripts/generate-sw.mjs`, then the test files of this story; for a new story or entry-point change, also run `tests/bundle-site.test.mjs` to verify production packaging (the whole suite runs on GitHub at the deploy).
- [ ] SCENES.md updated (rules and pitfalls only); the user tests by hand in the browser.
