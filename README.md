# Kids Story

Kids Story is an interactive 3D story for young children. It runs in landscape and portrait. Pick a story
under Choose Story; each story is told in a few scenes. Drag across the screen to turn a scene all the way around, and
tap the characters and objects to see them react: fish blow bubbles, the octopus
waves all of its tentacles.

The first story is **Little Mermaid**. Scene 1 shows her life under the sea with
fish, crabs, starfish, an octopus and her two older sisters.

## Status

- Stage 1: CORE modules copied from [Kids-World](https://github.com/harboot/Kids-World).
- Stage 2: story shell with the story card, 360° finger-drag rotation, scene
  navigation and a test scene with a starfish that reacts to taps.
- Stage 3: the round undersea diorama for scene 1: sandy floor, a ring of rock
  cliffs, coral gardens, swaying kelp, a water dome, light rays, ambient bubbles and
  the sea king's palace in the distance.
- Stage 4: sea creatures with idle animation and a tap reaction each: three kinds of
  fish in schools (bubbles from their mouths), two crabs, three starfish, a clam, two
  jellyfish and an octopus that waves all eight tentacles.
- Stage 5: the Little Mermaid and her two sisters in the middle of the scene:
  Universal Humanoid upper bodies with jointed tails, floating and swimming; a tap
  spins the Little Mermaid (with a wave) and flips a sister.
- Stage 6: a second reaction for every animal and mermaid (taps alternate), tappable
  kelp and coral, procedural sounds for every tap and a gentle underwater waltz.
- Choose Story menu at start (Fullscreen, Sound, Choose Story at the top right) and
  portrait support.

- Stage 7: phone performance (static scenery baked into instanced meshes, one
  instanced mesh for all kelp, hit boxes without draw calls: scene 1 went from 723 meshes
  to 462, of which 424 draw), app icons, an installable manifest and an
  offline service worker with automatic startup checks and download progress.

- Opening cinematic on every scene start that follows the story text (10 seconds),
  replayable from the round button at the start of the story card.

- Scene 2 "Treasures from Above": a little shipwreck, a rusty silver spoon, a
  cracked mirror, an old music box with a dancer and an open chest; the Little
  Mermaid wonders at them. It reuses scene 1's sea floor, mermaid and creatures.
  Use the ‹ › buttons at the top left to move between scenes.
- Scene 3 "The Fifteenth Birthday": the sea surface at night with a starry sky, a
  big moon half set into the sea with a path of moonlight (tap: glow, twinkle),
  fireworks (tap the sky), a ship strung with lanterns, the laughing prince on deck,
  four dolphins (more leaping far out at sea), the sisters far off (wave, then dive)
  and the Little Mermaid rising from the water with a tail splash.
- Scene 4 "The Storm": tall waves (tap: higher), dark clouds with rain and soft
  lightning (tap the sky), the ship heeling over, four floating planks and drifting wreckage, and the Little
  Mermaid holding the prince (tap: she holds him tighter, then swims on).
- Scene 5 "Saved on the Shore": a morning beach with the prince lying on the sand
  (tap: he lifts his head and looks round, then lifts a hand), a kind girl (tap:
  she hurries over and kneels to help, then waves for help), two crabs, a pelican
  on a big rock (wing beats, then a gulp), a half-sunk shipwreck, a far chapel
  bell with a village and palms behind the beach, an orange tree, a shell, and the
  Little Mermaid hiding behind a rock (tap: she
  peeks out, then slips back under the water).
- Scene 6 "The Palace by the Sea": scene 5's coast (rocks, palms, trees) at dusk,
  with the prince's great marble palace far inland (tap: the windows light up one
  by one), its balcony (tap: the prince steps out and looks
  over the sea), a little boat, two swans (wing beats, then a dip), the Little
  Mermaid resting on a rock (tap: she sighs, then dreams) and her sisters (tap:
  one swims over and hugs her).
- Scene 7 "The Sea Witch's Cave": a soft purple-and-green glowing cave with a
  bubbling cauldron (colored bubbles, the brew changes color), glowing anemones,
  the potion bottle, three pufferfish, a friendly shark circling overhead, a
  crocodile resting on the floor (big grin), a little whirlpool at the entrance, a gentle old
  sea witch (tap: she raises her shell staff) and the Little Mermaid (tap: little
  music notes float from her mouth into the bottle).
- Scene 8 "Dancing at the Palace": the palace garden on a sunny morning, with the
  great palace far back; a guard, a gardener and two children (tap: salute, water,
  jump, wave); the Little Mermaid on her new legs (tap: she twirls with her dress
  flaring, then dances an arabesque), the prince (claps, then bows), a fountain
  (springs up high, then a ring of spray), flower beds (bloom, butterflies), doves
  on a bench (fly round and land, then coo) and a harp player (notes float up).
- Scene 9 "The Party Ship": a big ship at night on a calm sea, with a striped tent,
  strings of lanterns (tap: they light up in new colours, then blink in turn), a
  big flag, the prince dancing with the girl from the beach (twirl, then a bow),
  guests, a sailor, a child and a harp player, fireworks, the moon set in the sea,
  waves splashing the hull, and the Little Mermaid at the rail (tap: she gazes at
  the sea and sighs, then wishes them joy, hand on her heart).
- Scene 10 "Daughter of the Air" (the last scene): a diorama in two layers. Below,
  the sea at sunrise (orange and pink sky; tap the sun: it rises a little and its
  rays shine out), her two sisters saying goodbye (wave, then blow a kiss), dolphins,
  the ship sailing away and the sparkling foam (tap: it bursts into lights that
  float up to the clouds). Above, puffy clouds (tap: a soft bounce), a rainbow (its
  colours light up in turn), daughters of the air holding hands (they whirl round,
  then swing and kick up their heels) and the Little Mermaid as a daughter of the
  air (tap: she spins, leaving a sparkle trail; then sends a breeze of kind wishes).

Live site: https://harboot.github.io/Kids-Story/ (deployed by hand with the
"Deploy to GitHub Pages" workflow). The workflow picks the tests by itself from what
changed since the last release:

- only pictures, CSS or notes: no tests, it deploys at once;
- one or more stories: a quick test of those stories;
- CORE or the app shell: the full test.

Status page: `status.html` on the live site (no link from the app, not kept offline) shows the
totals and, per story, scenes, AR scenes, files, sizes and the last update. Its Music
button plays the first five seconds or so of every scene's music, one after another. Its figures
(`status.json`) are made at every deploy by `scripts/build-status.mjs`; to see it locally run
`node scripts/build-status.mjs .` first.

## Structure

- `story.js` registers the stories; `core/story-shell.js` plays one story.
- `core/story-scene.js` is the scene template (`createStoryScene(...).complete({ tapTargets, update, reset, unload, music })`).
- `core/story-picker.js` renders Choose Story; `core/story-framing.js` adapts the camera to portrait.
- `core/story-intro.js` plays each scene's opening cinematic from camera keys in the scene (replay button on the story card).
- `core/tap-focus.js` moves the camera 30% toward a tapped object while it reacts, then back (further for a small object, and 50% on a double tap); a tap on anything else in the scene moves it toward that point too.
- `core/scene-orbit.js` turns the camera around the scene when the child drags.
- `core/tap-reactions.js` runs short, repeatable tap reactions.
- `core/scene-loader.js` builds one scene at a time and disposes it on leave.
- `stories/<story-id>/` holds a story's `metadata.js`, `index.js` and scene modules.
- `stories/<story-id>/SCENES.md` describes every scene of that story as built (location, taps, text, cinematic) and the story's rules.

### The Three Little Pigs (in progress)

The second story (`stories/three-little-pigs/`, ten scenes and a closing page, with upright pigs
Pip, Pod and Penny, Mother Pig and a friendly wolf, Wolfie). Stage 1 is the
foundation: the story is listed in Choose Story, and the
fading wall panels (`fading-walls.js`, `houses.js`: box and round houses) are ready
for the houses the pigs build (Mother Pig's wooden cottage in scene 1 is decoration
only). Open it with
`?story=three-little-pigs` (`&scene=farm`, `&scene=straw`, `&scene=sticks`, `&scene=bricks`, `&scene=huff`, `&scene=puff`, `&scene=chase`, `&scene=strong`, `&scene=chimney` or `&scene=dinner`).

Characters (`characters.js`) walk upright: the Universal Humanoid body with a pig or
wolf head, white gloves and a tail. Pip (yellow scarf, flute), Pod (straw hat),
Penny (green apron, shovel), Mother Pig (dress, apron, red kerchief, handkerchief)
and Wolfie (patched red scarf, bushy tail; huffs and puffs, sneezes).

- Scene 1 "Off Into the World": Mother Pig's farm in the morning. Tap Mother Pig
  (waves her handkerchief, then hugs), Pip (plays his flute, notes float up), Pod
  (throws his straw hat up and catches it), Penny (raises her shovel, then salutes),
  the hen and chicks (trot round in a line, then flap and hop), three birds on the
  cottage roof (hop and chirp, then flutter round), the well (bucket up with a
  splash), the clothesline (clothes flap), apple trees, the wooden cottage and the
  windmill far away. Vegetable patch, flowers, butterflies, many clouds, trees and
  mountains all round.
- Scene 2 "The Straw House" (`straw-scene.js`, props in `meadow.js`): a yellow
  meadow by the country road, with a footpath to Pip's door and a little stream with
  a footbridge at the back. Tap Pip (dances while he plays his flute, then waves),
  his big round straw house (bundled walls, plank door, round windows, three-tier
  thatch; the roof wobbles and straw floats off, then the house sways; solid, no
  fading walls, as nobody goes inside), the straw cart (rolls with straw bouncing,
  then tips its load), the cow (big yawn and a moo, then a tail swish), the ducks
  round a puddle (waddle round in a line, then splash), two rabbits (hop, then sit up
  and sniff), the sparrows (fly onto the straw roof, then hop and peck) and the
  wheat field (a wave rolls across). No people. Instanced grass tufts and rocks,
  muddy puddles, hay bales, an apple tree, flowers, butterflies, clouds, hills and
  mountains (from scene 1).

- Scene 3 "The Stick House" (`sticks-scene.js`, props in `forest.js`): the edge of
  the woods in the late afternoon (low golden sun on the horizon, warm sky, long
  evening shadows, fireflies). Tap Pod (plays his fiddle and turns round, then
  waves), his very detailed stick house (upright stick walls bound with vines, round
  door, glowing crossed-stick windows, porch with a lantern, layered stick roof with
  moss and leaves, twig chimney, bird box, woodpile, little fence; the roof wobbles
  and creaks, then loose sticks hop; decoration only, no fading walls), the stick
  pile (sticks hop and stack again), two squirrels on a log (race up the oak, then
  chatter), the rabbits, the toadstool ring (bounce and puff glittery spores), a deer
  (looks up, then prances) and the oaks (leaves drift down). No people. Oak and fir
  woods, a stream with a footbridge, bushes, small mushrooms, fallen leaves, grass
  tufts and rocks.

- Scene 4 "The Brick House" (`bricks-scene.js`, props in `bricks.js`): night on the
  hill (moon, twinkling stars, fireflies) with flickering torches lighting the
  building site. Penny, the same size as her brothers but standing up on a stack of bricks, is still busy building (always working; tap: lays a brick,
  then lifts her shovel proudly). Her very detailed half-built brick house has
  instanced bricks in running bond with mortar, walls stepped where the work stopped,
  a door frame and windows, a big hollow chimney (wide enough for Wolfie later), part of the roof frame with a few tiles,
  scaffolding and a ladder (tap: the top bricks hop as if laid again, then the
  torches flare). Also the brick pile (bricks hop into a neat row), Pip and Pod
  (laugh, then wave), an owl on a birch stump (hoots and looks round, then spreads
  her wings) and two sheep (baa, then hop). Wheelbarrow, mortar tub, sand heap, birch
  and poplar woods. No people.

- Scene 5 "Huff and Puff" (`huff-scene.js`): the same meadow as scene 2 on the
  same day (shared `buildMeadowLand`), now windy: wind streaks, straw and grass bits
  blowing across, the wheat bending. Only Wolfie blows the straw house down: tap him
  (big breath, puffed cheeks, then a huge blast of wind from his mouth, dust, leaves
  and straw flying, the whole wheat field bending; the house rocks, then falls; or a
  giant sneeze). Tap the standing house and it only wobbles; tap the heap and it
  swirls back into the house. Pip hides inside and is seen panicking in the heap once
  it falls. Also the cart, the cow, the ducks, the rabbits, the sparrows and the wheat.

- Scene 6 "The Sticks Tumble Down" (`puff-scene.js`): the edge of the woods of
  scene 3, the same evening (shared `buildWoodsLand`, `setupEveningLight`). The same
  play as scene 5 with the stick house: every tap on Wolfie (huff or sneeze) blows it
  down into a heap of sticks, twigs, autumn leaves and dust flying; tap the standing
  house and it wobbles, tap the heap to rebuild it. Pod and Pip hide inside and are
  seen panicking in the sticks. Also the stick pile, squirrels, rabbits, mushrooms,
  deer and oaks.

- Scene 7 "Run to Penny's House" (`chase-scene.js`): the very place of scene 8, Penny's
  hill at a cloudy dusk. The opening is the chase: Pip and Pod run up the hill, Penny
  calls from the open door (`createBrickHouse` option `openingDoor`) and it slams right
  before Wolfie's nose. Tap Wolfie (slips, sits down with a bump and shakes the dust
  off; then huffs or sneezes), Pip and Pod at the windows (scurry out round the yard and
  back in; then giggle or wave), the door (SLAM again; then Penny opens and waves), her
  lantern, the ducks, the rabbits, the sheep, the brick pile and the house.

- Scene 8 "The Strong Brick House" (`strong-scene.js`): Penny's hill from scene 4
  (shared `buildBrickHill`) at the same cloudy, windy dusk, the brick house now finished
  (`createBrickHouse` option `finished`: full walls and brick gables, a whole tiled
  roof, open windows with shutters; solid, no interior shown). The three pigs hide
  inside and peek out of the windows, ducking now and then (`createPig` option
  `peek`). One tap on Wolfie (`huffs: 3`): three big huffs with the same wind as
  scenes 5 and 6, the house only shivers, the pigs duck; then Wolfie is out of breath
  (bent over, hands on knees, tongue out, panting) and the pigs peek out giggling.
  Also the brick pile, sheep, rabbits and ducks.

- Scene 9 "Down the Chimney" (`chimney-scene.js`): the same hill at night, the brick
  house with its front wall taken away like a doll's house (`cutaway`: the wall, its
  door and windows drawn only as thin lines) and furnished inside (`interior.js`:
  plank floor, rug, three little beds, table and stools, shelf, clock, lantern, stove
  with the soup pot, the soap tub in the fireplace under the chimney, washing on a
  line, a cat in an armchair). Tap Wolfie on the roof: he slides down the chimney
  (Wheee!) and lands plop in the foam, the pigs laugh; in the tub a tap makes him
  blow or sneeze foam, and every third tap he climbs back up. Also the pigs, tub,
  soup pot, washing, cat, owl and sheep.

- Scene 10 "Friends for Dinner" (`dinner-scene.js`): the same open-front brick house
  at night, now a dining room (`createBrickInterior` option `dining`: a long table
  with a checked cloth, bowls of soup, bread, cups of milk, flowers and the apple
  pie) and the soup pot on a little fire in the hearth. Tap Wolfie (`dinner`: his
  tummy rumbles and he bows his head, sorry; then he eats with his spoon, tail
  wagging), Mother Pig (waves her hanky, then hugs), Pip and Pod (laugh, wave),
  Penny (`ladle`: offers soup, then salutes), the soup pot, the washing, the cat,
  the owl and the sheep. Between taps everyone keeps busy (`createPig` option `party`): Pip
  sings with music notes, Pod laughs, Penny raises toasts, Mother Pig sways and
  claps, and Wolfie eats spoonful after spoonful, tail wagging.

Without parameters the page opens Choose Story. Open a scene directly with `?story=little-mermaid&scene=under-the-sea` (or `scene=treasures`, `scene=birthday`, `scene=storm`, `scene=beach`, `scene=palace`, `scene=cave`, `scene=garden`, `scene=party`, `scene=air`). Add
`&view=fps` for the frame meter. Arrow keys also turn the scene.

### Pinocchio

The third story (`stories/pinocchio/`, ten scenes after Collodi's novel, with
Pinocchio, Geppetto, Chirp the cricket, Stella the star fairy, Bruno the bear, Wick
the rabbit and Big Blue the whale; see `stories/pinocchio/SCENES.md`). Stage 1 is the
foundation: the story is listed in Choose Story, and scene 1
has Geppetto's workshop on a golden afternoon as a doll's house (`rooms.js`:
`createWorkshopRoom`, solid plaster walls with a round window, a tiled roof, the
front wall, door and window drawn only as lines with `createOutline`; no fading
walls). Stage 2 adds the characters (`characters.js`: Pinocchio, one child rig as a
wooden puppet or, after `becomeBoy()`, a real boy, with a nose that grows a step a
tap; Geppetto; Chirp; Stella; Bruno; Big Blue) and fills scene 1 (`workshop.js`:
workbench, shavings, fireplace, cuckoo clock, toy shelf and ship, rocking horse,
bed, the village with lemon and olive trees). Scene 1 sits close to the workshop and
turns only round its open front (`turnLimit`, about ±46°), never behind a wall. Open it with `?story=pinocchio`
(`&scene=workshop`, `&scene=alive`, `&scene=square`, `&scene=show`, `&scene=treehouse`, `&scene=playtime`, `&scene=shore`, `&scene=belly`, `&scene=swim` or `&scene=home`). Scene 2 reuses the workshop at night
(`buildWorkshopSet(ctx, { night: true })`): Stella flies in as a falling star and
brings Pinocchio to life; Chirp sits on the bench, Geppetto wakes in his nightcap.
Scene 3 is the busy village square on a sunny morning (`square-scene.js`, `village.js`,
`folk.js`): Geppetto (his coat now hangs at the second-hand stall) waves Pinocchio
off to school among people and animal villagers; full 360° turn. Scene 4 reuses the
square at noon (`buildSquareSet`) with Bruno's puppet theatre (`stage.js`): Pinocchio
dances with the stage puppets and Bruno gives him five gold coins. Scene 5 is Stella's
tree house in the woods (`treehouse-scene.js`, `woods.js`): tapping Pinocchio plays a
camera close-up while his nose grows four times (leaves, then birds); tap again and
he says sorry and it pops back. Only scene 5 has the growing nose. Scene 6 is
Playtime Island at night (`playtime-scene.js`, `playtime.js`): a bright night fair
with a carousel, giant lollipops, balloons, fireworks and the lantern party boat;
Pinocchio bounces on a trampoline beside Wick the rabbit until donkey ears pop out.
Scene 7 is the rocky shore on a full-moon night (`shore-scene.js`, `shore.js`): Big
Blue surfaces and spouts, the lighthouse beam turns, and Pinocchio dives in to swim.
Scene 8 is inside the whale (`belly-scene.js`, `belly.js`), a doll's-house cutaway of
a pink arched belly with ribs (turn limited like the workshop): Geppetto hugs
Pinocchio, and three feather tickles make Big Blue sneeze. Scene 9 is the brave swim at
dawn (`swim-scene.js`, `swim.js`): the boat breaks on the big waves and Pinocchio
carries Geppetto on his back while the villagers light lanterns on the shore.
Scene 10 is the workshop on
the last morning (`home-scene.js`): the first tap on Pinocchio wraps him in Stella's
starlight and he becomes a real boy (`becomeBoy()`, same rig), while the friends
cheer at the door. All ten scenes are done.

## Development

The project uses native JavaScript modules and vendored Three.js and needs WebGL 2.
There is no build step. Tests need Node.js 22.

```sh
node scripts/test-plan.mjs quick   # only what changed since origin/main
node --test                        # everything
python3 -m http.server 8080
```

After changing any runtime file (HTML, CSS, JS, images), regenerate the offline
service worker with `node scripts/generate-sw.mjs`; a test fails while `sw.js` is
out of date. The service worker is not registered on localhost. App icons come
from `python3 scripts/make-icons.py`.

- [Repository instructions](AGENTS.md)
- [CORE source and local changes](core/SOURCE.md)

### Jack and the Beanstalk

The fourth story starts with **Off to Market**, an interactive farm diorama.
Jack's mother shows him the empty milk pail, hands him the cow's lead, and
waves goodbye as they head for market. Open it with
`?story=jack-and-the-beanstalk&scene=farm`. In **The Magic Beans**, Jack trades
the cow for three glowing beans on the road to market. Open it with
`?story=jack-and-the-beanstalk&scene=magic-beans`. In **The Beanstalk Grows**, the beans sprout at dawn. Open it with
`?story=jack-and-the-beanstalk&scene=beanstalk`. In **Above the Clouds**, Jack climbs to a castle beyond a stone bridge. Open it with
`?story=jack-and-the-beanstalk&scene=above-clouds`. In **The Giant’s Kitchen**, Jack watches the golden hen and harp. Open it with
`?story=jack-and-the-beanstalk&scene=giant-kitchen`. In **The Singing Harp**, Jack catches the hen and accidentally wakes the giant. Open it with
`?story=jack-and-the-beanstalk&scene=singing-harp`. In **Run Across the Clouds**, the giant chases Jack over bouncy clouds and gets stuck. Open it with
`?story=jack-and-the-beanstalk&scene=cloud-run`. In **Down the Beanstalk**, Jack returns to the farm with the hen. Open it with
`?story=jack-and-the-beanstalk&scene=down-beanstalk`. In **The Falling Beanstalk**, Mother chops it down. Open it with
`?story=jack-and-the-beanstalk&scene=falling-beanstalk`. In **A Happy Home**, the cow comes back and the family has a little party. Open it with
`?story=jack-and-the-beanstalk&scene=happy-home`. The ten scenes are outlined in
[the story plan](stories/jack-and-the-beanstalk/PLAN.md).

Open a story scene with `&view=drone` for a top-down map. Tap a surface to read its
world coordinates, then choose **Start Camera**. Drag to pan 360° from the
selected spot. **Top View** returns to the map to pick another point.
