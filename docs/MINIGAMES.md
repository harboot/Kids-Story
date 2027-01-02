# Mini Games

The homepage card Mini Games opens a list in the Choose Story dialog (user, 2027-01-02: never a game directly); a card
opens the game's page. Add a game to `minigames/catalog.js` and its page module to the entries of `scripts/bundle-site.mjs`.
The homepage artwork represents Mini Games as a whole (440 × 352 WebP); each game's
catalog entry points to its own 480 × 270 WebP thumbnail, with no embedded title or HUD.
Reuse established WebP navigation and sound icons. The shared how-to-play icon
(`assets/icons/actions/how-to-play.webp`) identifies a game's tutorial without replacing its localized label.

The page links the app's `style.css` and uses its classes and ids for buttons, story
card, subtitles and logo (user, 2027-01-02: same size, color and style as the rest); `shared/game.css` holds what
every game adds, the game's own `game.css` the rest. The game is kept offline with the app (user, 2027-01-02): the service worker answers `minigames/<name>/` with its `index.html`.

`minigames/shared/` is what every game is built on; do not copy it or import from another game's folder:
`game.css` (readouts, card, Skip, hand), `stars.js` (the three stars and the result), `cinema.js` (plays films given as data: `films` and `poses`), `audio.js`
(`createGameAudio`: app's mute and volume, limiter, tune, optional echo and own loops), `synth.js` (sounds made by
code) and `maker.js` (modelling helpers). Words that every game uses are `minigame.*` in `core/lang/`. Only the Skip
button skips a film, in every game.

## Time, stars and difficulty (user, 2027-01-02; players are 4 to 7 years old)

- Every game is played until the time is up; nothing ends a round early. What was counted by then earns 1 to 3 stars, which
  replace winning and losing. No level picker. The state `won` means at least one star and plays the happy film; without a star
  (`lost`) a kind film plays.
- 1 star suits a 4-year-old, 3 stars are a real challenge for a 7-year-old. Each game has its own numbers: `STARS` and
  `ROUND_SECONDS` in its `game.js`. `tests/stars-minigame.test.mjs` plays rounds with simulated children; run it after a change.
  The children there are estimates, so a real child's result wins over the test.
- A round begins calm (the first 10 s teach) and is hardest in the last 10 s.
- `shared/stars.js` is the only star display: `show(count)` fills the three stars beside the count, `result(count)` fills the
  card. It reads the words `<game>.instructions`, `.counted` and `.result`.

| Game | Time | 1, 2, 3 stars | What gets harder |
| --- | --- | --- | --- |
| Stop the Splash! | 40 s | 8, 13, 17 faucets | one faucet, then two, then three at once |
| Catch the Eggs | 40 s | 10, 16, 22 eggs | eggs come sooner and fall faster |
| Little Gardener | 40 s | 8, 14, 19 flowers | more flowers wilt at once, and sooner |
| Traffic Helper | 40 s | 10, 17, 23 of 26 cars | cars come closer together, first one and later three in a row from a side |
| Clean Up Time | 60 s | 10, 17, 24 of 32 toys | two kinds lie on top; below all four are mixed and hidden |
| Feed the Animals | 40 s | 12, 16, 19 animals | four kinds of animals, then six, then eight; they come and eat faster |

User approval 2027-01-02: test Stop the Splash! on its own route, `/minigames/faucet/`
(now also linked from the homepage). Its page module is a bundle entry. The page uses the
existing language selection (or `?lang=id`), renderer defaults, lighting and render loop.
No change to story gameplay, Watch narration or CORE audio mixing.

The first game uses four tap targets and a single hollow sink. Each activated
faucet requires three taps, with water intake proportional to its current stage.
Only an entirely closed set drains the sink. The first two ten-second stages
have a single active faucet, the third allows two and the last three (`pace`). Do not immediately
reopen a stopped faucet. A full sink spills over
while play goes on and never ends the game. Hidden tabs pause;
start again resets the full game. Use generous target hit areas over the colored
handles and preserve fixed camera framing for both device orientations.

Game rules are separated from presentation in `game.js` so they can be tuned
after the prototype is tested by the user. Keep the mini-game's code isolated from the stories. No external assets or paid audio generation.

## A tap brings the camera closer (user, 2027-01-02)

- Stop the Splash 20%, Little Gardener 12%, Traffic Helper 10%: `TAP_PUSH` beside each game's poses, `createPush` in
  `shared/cinema.js`. Not in Catch the Eggs (all hens must stay in view) and not in Feed the Animals (the animal eats far from the tapped food).
- The camera never turns or shakes: what was tapped stays under the finger, tap areas follow the picture, and everything
  that can be tapped stays in view on a phone. Off with reduced motion.

## Bathroom and films (user, 2027-01-02)

- The play area is a bathroom: `room.js` builds the still scenery (`buildRoom`, merged) and the
  things that move (`createFriends`: rubber duck, brush cups, soap, slippers). Shadows are drawn
  once, so anything that leaves its place has `castShadow` off.
- Wide screens see the counter and the toilet beside the sink; upright screens see the mirror and
  shelf above and the floor below. Put a new object where both, or the films, can show it, and never
  in front of a knob. The duck floats on the water, so its height also shows the level.
- `cinema.js` holds camera poses and films as data: `intro` (how to play, before the first game and
  from How to play; a replay skips it), `won`, `lost` (the sink spills over) and `back`. Only the Skip button at the bottom
  left skips a film, never a tap elsewhere (user, 2027-01-02). Reduced motion keeps the camera on the playing pose. The endings in `scene.js` are pure
  functions of the film's time; `reset()` must put every friend back.
- The game's clock runs only after the opening. `tests/faucet-minigame.test.mjs` covers framing,
  films, the spill and the rules.

## Sound (user, 2027-01-02: better quality)

`sounds.js` makes every sound without a browser (stereo samples, rendered while the first card is open); `audio.js`
plays them. Water is a soft rush plus many ringing bubbles, never plain noise; loops blend their end into their start.
Three taps climb a small scale. Audio goes through a limiter and an optional tiled-room echo.
The 32 kHz impulse response is resampled to the actual AudioContext sample rate before
assigning ConvolverNode.buffer; an unavailable echo never disables the dry sounds.
Mute and volume are
the app's own saved settings. The tune (`BATH_TIME`) is rendered by `core/score.js`, below the water and the taps.
A film cue plays the sound of the same name. Claude cannot hear it: levels are balanced by numbers only.

## Catch the Eggs (`minigames/eggs/`; user, 2027-01-02)

- Asked for: four hens lay in turns; slide the basket to catch the eggs before they fall. Chosen by Claude, the user may
  change it: the hens speed up (numbers in `game.js`). A hen sits down and
  clucks before she lays. The last egg always lands before the clock runs out.
- The basket goes under the finger wherever it touches; a mouse moves it without pressing, the arrow keys too.
- The henhouse stands higher on upright screens (`perchHeight`, `setHeight`) for a longer fall. An egg's way down is
  `q` in the rules (1 = basket rim), never a height. Draw the still shadows again after `setHeight`; what moves has a soft disc instead.
- Keep the eggs' way and the basket's path free: the front of the meadow has only grass and flowers.
- `thumbnail.webp` is a polished illustration based on the game's own scene, not the generic menu artwork.

## Little Gardener (user, 2027-01-02)

- User: nine flowers in 3 × 3 wilt at random; tap a flower to water it until it blooms again.
- Chosen by Claude, the user may change them (all in `gardener/game.js`): 2 taps for a flower that just
  wilted, 3 later; a withered flower can always be revived.
- One number per flower, its droop, drives everything (`flowers.js`): stem, petals (a morph target), colors and face.
  The drops above it are the taps it needs.
- The bunny stands beside the bed on wide screens and behind it on upright ones (`bunnySpot`), so call `place(aspect)`
  on a resize. Keep the space in front of the bed free of trees: the upright camera stands far back.
- Flowers move, so shadows are live (`core/shadow-clock.js`); the page refreshes them when the scene asks.
- `thumbnail.webp` is a polished illustration based on the game's own scene, not the generic menu artwork.

## Traffic Helper (`minigames/traffic/`; user, 2027-01-02)

- Asked for: a crossing of four roads seen from above at all times, colored cars, lights, trees and buildings; a tap on
  a light changes which road is green; 18 to 20 cars in 30 seconds, closer and closer together. Now 26 in 40 seconds.
- **The light you tap is the one that goes** (user, 2027-01-02: toggling two roads at once was confusing). One side is green,
  the three others red; tapping the green light changes nothing. The tapped light and its arrow turn yellow while waiting (`ready`); both only turn
  green when its lane can go (`target`; user, 2027-01-02). Only the car that waits longest (`calling`) honks and carries the sign; its light grows.
- Every light is red at the start, so the first tap shows what a tap does and a round without one earns no star.
- Cars drive on the left (Indonesia) and only straight on. After a tap: old side yellow, then red; the requested side stays yellow until `inCrossing()` is
  false, then green; a tap in between may still choose another side. So cars can never touch; `tests/traffic-minigame.test.mjs` plays many rounds to check it. Turning cars would need new rules.
- The rules also drive the films: the opening is a small game of its own (`DEMO_PLAN`), and in the endings `coast()` lets the
  lights take turns until every road is empty.
- All four lights face the viewer, and the stop line shines in the color of its light. Keep near-side houses low and
  nothing in front of the lanes or lights. The town's shadows are drawn once; cars and the puppy have soft plates instead.
- `thumbnail.webp` is a polished illustration based on the game's own scene, not the generic menu artwork.

## Clean Up Time (`minigames/cleanup/`; user, 2027-01-02)

- User: 32 toys of four kinds (cars, blocks, cuddly toys, balls) lie in heaps in a child's room; drag each to the box with its
  picture. The wrong box sends a toy back to its place; never highlight the right box. A covered toy shows once the toys on it
  are gone.
- Chosen by Claude, the user may change it: the puppy and both endings, eight heaps of four in a new random order every game,
  and letting go beside the boxes also sends the toy back.
- A toy's number is its kind and model (`game.js`); only its place is random. Taking a toy away lets those above it sink.
- The heaps lie four by two on wide screens and two by four on upright ones (`heapAt`), so `place()` must follow every change
  between them. Keep the back row clear of the boxes: a toy let go over a box's column counts (`boxUnder`).
- Toys move, so shadows are live (`core/shadow-clock.js`). `thumbnail.webp` is a polished illustration based on the game's own scene, not the generic menu artwork.

## Feed the Animals (`minigames/animals/`; user, 2027-01-02)

- User: a 3D animal farm; animals come one by one and ask for food; four foods at the bottom, tap one (never drag). Right: it eats
  in a funny way, is glad and leaves. Wrong: it shakes its head and the child tries again. 40 s to the end, at least 12 animals.
- User's pairs: rabbit and greens, chicken and grain, cow and grass, cat and fish. Chosen by Claude, the user may change it: duck (grain) and
  sheep (grass) join after 10 s, tortoise (greens) and heron (fish) after 20 s (`ANIMALS` in `game.js`).
- Only the first four animals show their food in a bubble. Never mark the right food later, also not after a wrong one.
- A right food counts at the tap. A tap while an animal still steps forward is kept until it is there; taps while it eats or
  shakes its head do nothing, so tapping all foods in turn is slow.
- The next animals wait in line in view, so an older child can think ahead. Two actors of each kind (`scene.js`) are enough because the
  same animal never comes twice in a row. A visitor keeps its actor until it has left.
- `createAnimal` gives every animal the same parts (head, jaw, cheeks, arms, tail, `mouth`), and `pose` moves them all. A new animal needs
  only a model, a pair in `ANIMALS`, a place in `PARTY`, a voice in `sounds.js`.
- Shadows are drawn once; animals have soft discs. Keep the line's path, the front and the way out to the right free (`clear` in `farm.js`).
- `thumbnail.webp` is made from the game's own scene.
