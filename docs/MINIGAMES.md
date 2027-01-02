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
`game.css` (readouts, card, Skip, hand), `cinema.js` (plays films given as data: `films` and `poses`), `audio.js`
(`createGameAudio`: app's mute and volume, limiter, tune, optional echo and own loops), `synth.js` (sounds made by
code) and `maker.js` (modelling helpers). Words that every game uses are `minigame.*` in `core/lang/`. Only the Skip
button skips a film, in every game.

Every game is played until the time is up; only then a win requirement decides the result
(user, 2027-01-02: for example at least 12 cars). Nothing ends a round early. Show the requirement in the readouts and the card.

User approval 2027-01-02: test Stop the Splash! on its own route, `/minigames/faucet/`
(now also linked from the homepage). Its page module is a bundle entry. The page uses the
existing language selection (or `?lang=id`), renderer defaults, lighting and render loop.
No change to story gameplay, Watch narration or CORE audio mixing.

The first game uses four tap targets and a single hollow sink. Each activated
faucet requires three taps, with water intake proportional to its current stage.
Only an entirely closed set drains the sink. The first two ten-second stages
have a single active faucet; the final ten seconds allow two. Do not immediately
reopen a stopped faucet. Every round lasts the full
30 seconds; turning off `GOAL` faucets (10, chosen by Claude, the user may change it) wins. A full sink spills over
while play goes on and never ends the game. Hidden tabs pause;
start again resets the full game. Use generous target hit areas over the colored
handles and preserve fixed camera framing for both device orientations.

Game rules are separated from presentation in `game.js` so they can be tuned
after the prototype is tested by the user. Keep the mini-game's code isolated from the stories. No external assets or paid audio generation.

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
  change it: 40 seconds, 12 eggs to win; the hens speed up (numbers in `game.js`). A hen sits down and
  clucks before she lays. The last egg always lands before the clock runs out.
- The basket goes under the finger wherever it touches; a mouse moves it without pressing, the arrow keys too.
- The henhouse stands higher on upright screens (`perchHeight`, `setHeight`) for a longer fall. An egg's way down is
  `q` in the rules (1 = basket rim), never a height. Draw the still shadows again after `setHeight`; what moves has a soft disc instead.
- Keep the eggs' way and the basket's path free: the front of the meadow has only grass and flowers.
- `thumbnail.webp` is the game's own scene, rendered offline.

## Little Gardener (user, 2027-01-02)

- User: nine flowers in 3 × 3 wilt at random; tap a flower to water it until it blooms again.
- Chosen by Claude, the user may change them (all in `gardener/game.js`): 40 seconds; 2 taps for a flower that just
  wilted, 3 later; a withered flower can always be revived.
- A round always runs until the time is up, and only a goal decides if it is won (user, 2027-01-02, for every game):
  10 flowers in bloom again (`GOAL`; a tap every 1.5 s is enough). Nothing ends a round early; the count goes on past the goal.
- One number per flower, its droop, drives everything (`flowers.js`): stem, petals (a morph target), colors and face.
  The drops above it are the taps it needs.
- The bunny stands beside the bed on wide screens and behind it on upright ones (`bunnySpot`), so call `place(aspect)`
  on a resize. Keep the space in front of the bed free of trees: the upright camera stands far back.
- Flowers move, so shadows are live (`core/shadow-clock.js`); the page refreshes them when the scene asks.
- `thumbnail.webp` is the game's own scene, rendered offline.

## Traffic Helper (`minigames/traffic/`; user, 2027-01-02)

- Asked for: a crossing of four roads seen from above at all times, colored cars, lights, trees and buildings; a tap on
  a light changes which road is green; 30 seconds, 18 to 20 cars, closer and closer together; at least 12 cars across
  win (`WIN_CARS`; the number is also in the words, a test compares them).
- Chosen by Claude, the user may change it: opposite sides share a green light, any light changes it, cars drive on the
  left (Indonesia) and only straight on. Two changes cannot overlap: old road yellow, then all red until `inCrossing()` is
  false, then green. So cars can never touch; `tests/traffic-minigame.test.mjs` plays many rounds to check it. Turning cars would need new rules.
- The rules also drive the films: the opening is a small game of its own (`DEMO_PLAN`), and in the endings `coast()` lets the
  lights take turns until every road is empty.
- All four lights face the viewer, and the stop line shines in the color of its light. Keep near-side houses low and
  nothing in front of the lanes or lights. The town's shadows are drawn once; cars and the puppy have soft plates instead.
- `thumbnail.webp` is the game's own scene, rendered offline.

## Clean Up Time (`minigames/cleanup/`; user, 2027-01-02)

- User: 32 toys of four kinds (cars, blocks, cuddly toys, balls) lie in heaps in a child's room; drag each to the box with its
  picture. The wrong box sends a toy back to its place; never highlight the right box. A covered toy shows once the toys on it
  are gone. 30 seconds, played to the end; at least 12 toys win.
- Chosen by Claude, the user may change it: the puppy and both endings, eight heaps of four in a new random order every game,
  and letting go beside the boxes also sends the toy back.
- A toy's number is its kind and model (`game.js`); only its place is random. Taking a toy away lets those above it sink.
- The heaps lie four by two on wide screens and two by four on upright ones (`heapAt`), so `place()` must follow every change
  between them. Keep the back row clear of the boxes: a toy let go over a box's column counts (`boxUnder`).
- Toys move, so shadows are live (`core/shadow-clock.js`). `thumbnail.webp` is the game's own scene, rendered offline.
