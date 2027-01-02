# AR (WebXR, Android)

Markerless AR in Chrome on Android with Google Play Services for AR, over HTTPS. The camera
picture never leaves the phone. Elsewhere the AR button explains what is needed. Only the
user can test on a real phone: never claim that a model was validated there.

## How it works

- `core/ar/ar-engine.js` owns the immersive session and its render loop, on the app's own
  renderer. The story and its audio pause and resume on exit.
- `core/ar/ar-placement.js` prepares the model before scanning, accepts upward planes within
  25° of horizontal, and places the model by itself once hits stay within 30 cm for 3 s. A
  tap or the place button does it sooner (a hit up to 1500 ms old is still good). It never
  places without a real hit. Also Move, scale (33–300%, five presses
  from the normal size either way) and 45°
  turns; size and turn glide for 500 ms (user, 2026-12-26). Everything is disposed at the end
  of the session.
- A story with several models (`arModels` for more than one scene) shows ‹ name › in AR (user,
  2026-12-27): `placement.swap` puts the next one on the same spot, with the reader's size and
  turn. One model at a time; the old one is disposed.
- `core/ar/ar-guide.js` is the shared search hint: move in a small circle, suggest a different
  area after 5 s, then lighting/texture and reflections after 10 s. The DOM guide shows a
  fixed floor, orbiting phone and scan sweep; the tap cue leaves the real hit ring clear.
  No new 3D scene work, and motion is reduced with the system setting. It hides on placement.
- Hide UI leaves the model and the logo for the phone's own screenshot. There is no photo
  capture in the app.
- `?arDebug=1` shows status, hits, stability, readiness, placement method and errors.

## Adding a model

- The story definition gives `arModels` (a factory per scene id) and may give `arText`
  (`{ character, place }`, or one such object per scene id) for the wording. A reading page
  may opt in too; most stories have AR only on their last page (`full-story`).
- The factory lives in the story's `ar-adapter.js` and builds its own instance. It may return
  `yaw` (the angle to the viewer, 45° by default) and gets `reducedMotion`.
- The model stands on the real floor and plays a silent program by itself; there are no taps
  on it. Leave out invisible hit boxes and habitat props before measuring its size.
- Every figure that stands apart has a soft shadow: `createSoftShadow` in
  `core/ar/ar-shadow.js` (`radius` may be `[x, z]`, `setHeight` while it rises). Checked by
  `tests/ar-shadow.test.mjs` (user, 2026-12-23).
- Do not add water, ground or other things that the real room does not have, unless the model
  needs them.

## Decisions per story (user, 2026-12-23 unless noted)

- Dinosaur World: all ten scenes, one adapter, each dinosaur one meter long.
- When I Grow Up: a model per scene (`ar-*.js`). Doctor: a friendly giant syringe with a
  bubble wand, no needle. Police: only the officer. Pilot: the parked plane is smaller than
  true to scale and stands still. Farmer: no tractor. Astronaut: no Earth, Moon or other
  things.
- Prambanan: only the main temple and Rara's statue, no animation.
- Malin Kundang: the stone Malin with shore rocks, no animation.
- Danau Toba: the fish swims in the real floor; no water or splash, only rings of ripples. A
  sheet with `colorWrite: false`, drawn first, hides what is below the floor.
- Monkey King: Wukong alone, both feet always on the floor.
- Thor: alone; lifting Mjolnir calls a small cloud with one soft lightning flash.
- Cinderella: alone; her old dress becomes the ball gown inside an opaque light, and later
  back again, with one glass slipper left in her hands (2026-12-24).
- Rapunzel: a finer model of its own (`stories/rapunzel/ar-model.js`).
- Pinocchio: the nose may grow here.
- The Ugly Duckling: duckling and swan change places inside an opaque egg.
- The Journey of a Water Drop: a small cloud that rains on Plip and Plop, with rings where the
  drops land.
- Leonardo da Vinci: only Leonardo on a chair painting at his easel (2026-12-26).
- ABC Land: an endless parade of the letters A to Z only (no numbers, no kid, robot or alien), out of the
  right portal and into the left one, so A walks in front and it reads A B C (2027-01-01). Invisible boxes
  (`colorWrite: false`) behind the portals hide the letters that are not on their way.
- Bees and Honey: a hive on a branch, open in front like a doll's house, and a flower that Bibi
  visits (2026-12-25).
- Christopher Columbus: the Santa María rocking on a small round slab of sea, a big wave and a
  leaping dolphin by themselves, no shouting (2026-12-25).
- Neil Armstrong: a rocket that launches from the floor and flies only a little way up, then
  lands again, no Moon (2026-12-26). Closing page only.
- From Egg to Butterfly: the big caterpillar on a bamboo arch; rainbow bands, a blossom hat,
  creeping and rolling. Two shadows, one under the arch and one that follows her.
- The Little Monkey Who Wanted to Fly: Miko alone; wings grow, he floats a small round above his
  shadow, lands and loses the wings again (2027-01-02, Claude's choice).
