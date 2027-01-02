# Mini Games

The homepage card Mini Games opens the game directly (user, 2027-01-02: the menu was asked for; with a second
game it should open a list). The page links the app's `style.css` and uses its classes and ids for buttons, story
card, subtitles and logo (user, 2027-01-02: same size, color and style as the rest); `game.css` holds only what
the app does not have. The game needs internet: the card says so when offline.

User approval 2027-01-02: test Stop the Splash! on its own route, `/minigames/faucet/`,
(now also linked from the homepage). Like the independent music page, standalone games are
bundled at deploy but not added to the app's offline downloads. The page uses the
existing language selection (or `?lang=id`), renderer defaults, lighting and render loop.
No change to story gameplay, Watch narration or CORE audio mixing.

The first game uses four tap targets and a single hollow sink. Each activated
faucet requires three taps, with water intake proportional to its current stage.
Only an entirely closed set drains the sink. The first two ten-second stages
have a single active faucet; the final ten seconds allow two. Do not immediately
reopen a stopped faucet. Win at 30 seconds without overflow. Hidden tabs pause;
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
