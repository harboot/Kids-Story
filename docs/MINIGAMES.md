# Mini Games (prototype)

User approval 2027-01-02: test Stop the Splash! on its own route, `/minigames/faucet/`,
without a homepage menu. Like the independent music page, standalone games are
bundled at deploy but not added to the app's offline downloads. The page uses the
existing language selection (or `?lang=id`), renderer defaults, lighting and render loop.
No change to story gameplay, Watch narration or CORE audio mixing.

The first game uses four taps targets and a single hollow sink. Each activated
faucet requires three taps, with water intake proportional to its current stage.
Only an entirely closed set drains the sink. The first two ten-second stages
have a single active faucet; the final ten seconds allow two. Do not immediately
reopen a stopped faucet. Win at 30 seconds without overflow. Hidden tabs pause;
start again resets the full game. Use generous target hit areas over the colored
handles and preserve fixed camera framing for both device orientations.

Game rules are separated from presentation in `game.js` so they can be tuned
after the prototype is tested by the user. Keep the mini-game isolated until the
user approves homepage integration. No external assets or paid audio generation.
