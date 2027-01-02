# Puzzle mode

A puzzle on a story's closing page (The Complete Story): the child drags the story's own
things out of a white box onto their silhouettes, and each comes alive in its place (user,
2027-01-01). Reference: Little Mermaid (`stories/little-mermaid/puzzle.js`, `puzzle-sea.js`); also The Three Little Pigs (`puzzle.js`, `puzzle-meadow.js`), Rapunzel (`puzzle.js`, `puzzle-clearing.js`) Pinocchio (`puzzle.js`, `puzzle-square.js`) and Jack and the Beanstalk (`puzzle.js`, `puzzle-farm.js`, hide and seek) and Aladdin (`puzzle.js`, `puzzle-hill.js`) and Cinderella (`puzzle.js`, `puzzle-garden.js`) and Beauty and the Beast (`puzzle.js`, `puzzle-lawn.js`) and Snow White (`puzzle.js`, `puzzle-glade.js`).
Add it to another story only when asked. Do not copy the screen into a story.

## User experience (same for every story)

- The homepage Puzzle menu lists only stories with puzzles (from `stories/activities.js`), opens the puzzle directly behind an opaque loading cover until its canvas is ready and returns to the list on Back. The puzzle button on the closing page still returns to the story. One item at a time, in a
  fixed order, with a small counter above the box.
- **Box** (bottom left): large and white (40% of the short side, 150 to 230 px), the item filling it, the counter on its top edge; the item shows in full color, seen from a little above, turning slowly.
  It is empty while the item is out. Let go in a wrong place, the item glides back.
- **Silhouettes:** one flat opaque shape from the exact model coverage at full drawing-buffer resolution; no glow, expanded outline or background showing through.
  All unplaced silhouettes look identical throughout dragging: no pulse, glow, color change,
  or correct-position highlight. The carried item follows the finger at constant size without
  magnetic snapping. Check the drop only on release; let the child find the position unaided
  (user, 2027-01-01).
- **Action:** an item plays its action (about two seconds, with its sound) as soon as it is placed.
  The next item never waits for it. A tap on a placed item plays it again.
- **All placed:** everything moves together for a moment, the background joins in, with one sound. No words of praise
  on the screen (user, 2027-01-01); the counter stays at 7 / 7.
- **Play again** is an icon only, beside Back at the top left; it shows when all are placed.
- **App logo** at the bottom right, as in the story; it takes no taps.
- **Looking around:** the camera stands still and turns its head left and right (user, 2027-01-01); it never circles
  round a point or slides. A drag on the free part of the screen turns it, the place following the finger. The turn is
  modest: just enough to see the whole place (`spread`), at most `yawLimit`.
- **All round** (user, 2027-01-02; Rapunzel first, then Three Little Pigs; the others only when asked): `camera.eye` (with `pitch`)
  instead of `direction`, `target`, `fit`: the camera stands there and turns up to `turn` to either side (Rapunzel and Three Little
  Pigs: 180 degrees in all, 360 and then 240 were too wide; user, 2027-01-02). The places
  lie in an arc round it, within that turn, each on its own bearing (silhouettes never one above another, hidden or jumped out), and near,
  so they are big (tall thing farther, small thing closer). The floor is flat, the scenery complete on every side, with
  nothing tall behind the ring near a place. A held item turns to face the front wherever it is carried.
  Check with `checkRound` instead of `checkSpread` (`tests/helpers/puzzle-checks.mjs`).
- `shuffle: true` (user, 2027-01-02; Rapunzel and Three Little Pigs): the box gives the items in a new random order each game, never the
  order of the places.
- An item held near the left or right edge turns the view along. While its place is outside the view a small
  pulsing arrow shows the way; nothing ever points at a place that is in view.
- No score, timer, other hints or music. Tap sounds play (the shell keeps them on while the puzzle is open).

## Hide and seek

The arrangement of every puzzle (user, 2027-01-01).

- Spread the places over the whole width, near and large, far and small, high and low: no rows. Some lie outside the
  first view or behind the box until the child looks around; three or more are free at once.
- Characters peek out from behind something of the story (a tree, a hay bale, a cart), houses may be partly covered. At least about half
  of each silhouette stays in sight, and silhouettes stay apart from each other. Never hide one item behind another: unplaced shapes would melt into one.
- Name these things in `covers`: only then do they hide the part of the silhouette behind them. Use still, batched copies
  of story objects; leave the scenery that is already there as it is.
- A character that hid jumps out once placed (`out`), greets (`act({ first: true })`) and stays there in the open.
  `out` is free of the hiding place and of the other silhouettes. His shadow goes along (`moved`).
- Each story keeps its places in `PUZZLE_PLACES` and what hides them in `HIDEOUTS`; `core/puzzle-hide.js` builds the rest
  (`createHideouts`, `jumpOut`, `levelSpots`).

## The place

- A recognizable place of the story, built from the objects its scenes already have: the ground,
  the background to the horizon, and the characters and animals that live there. No new props
  (hiding places are copies of the story's own things), no plates or pedestals under the items, no row of the same plant.
- Scenery stands beside and far behind the places. Apart from `covers`, nothing solid stands in front of or directly
  behind a silhouette: a busy background makes it hard to read.
- The ground is the story's own, in its colors, without steps or smears of another color: a gentle slope lifts the back row,
  and it lies level under each place. Put a soft shadow on every place.
- Keep the phone budget (700 visible meshes, 500k triangles).

## Shared engine

- `core/puzzle.js`: `openPuzzle` (screen, box, dragging, taps, celebration, clean-up), `placePiece`
  (size and standing height), `framePuzzle` (the camera for any screen).
- `core/puzzle-glow.js`: the silhouettes, drawn through one mask. `SILHOUETTE_LAYER` and `MODEL_LAYER`
  are camera layers; a story must not use layers 1 and 2.
- `core/puzzle-floor.js`: `levelPlaces` makes the story's slope level under each place.
- `core/puzzle-action.js`: `createPuzzleAction`, an item's own action that always ends in exactly its silhouette's pose.
- `core/puzzle-hide.js`: the hiding places and the jump out of them.
- Words: `puzzle.*` in `core/lang/en.js` and `id.js`. The button and `puzzleOpen` are in `core/story-shell.js`.

## Adding a story

1. Add `stories/<id>/puzzle.js` and register `puzzle: { 'full-story': factory }` in the story's `index.js`, and add its entry to the puzzle list in `stories/activities.js`.
2. The factory takes `{ THREE, audio, reducedMotion }` and returns the config described above `openPuzzle`:
   - `scene`, and `pieces` in the order of the box: `{ id, model, position, rotation, size, act({ together, first }), reset(), out, moved(k, height) }` (the last two only for hide and seek).
     `size` is the longest side; `position[1]` is the height its lowest point gets.
   - `camera`: `direction` (from the target), `target`, `fit` ([half width, half height] that must stay in view),
     `spread` (half the width of the whole place; 1.5 × the half width of `fit` without it), `yawLimit`, and `fog` ([near, far] counted from the target, for a scene with fog).
   - `covers` (the hiding places), `update(dt, time)`, `celebrate()`, `reset()`, `dispose()`, `reducedMotion()`, `snapPixels`.
3. `model` is the live model in its own group, built by the story's usual factory at 0, 0 on a floor of height 0,
   so its tap reaction works anywhere. Run one `update` before returning: the silhouettes are made
   from that pose. Hit areas and hidden effects are left out by themselves.
4. An action ends in exactly the pose of the silhouette, also when it is started again halfway. A reaction
   that adds up its turn from a speed does not (the spoon's): give it its own action.
5. Lay flat things (a spoon, a starfish) tilted toward the camera against a stone, or their silhouette is a line.
6. Play one sound when all act together (`together`).
7. Record the choices in `SCENES.md`, and run `node scripts/generate-sw.mjs`.

## Verification

Copy `tests/three-little-pigs-puzzle.test.mjs`. It checks, without a browser, that on five screens (phones and tablets,
both ways) every place can be found by looking around, apart from the others and clear of the box; that about half or more
of each is in sight with nothing but `covers` before it (both in `tests/helpers/puzzle-checks.mjs`; `SHOW=1` prints the shares);
that every item moves and comes back to its pose; and a whole play-through (wrong place, all placed, tap, play again, Back).
