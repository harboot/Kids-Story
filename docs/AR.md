# Markerless AR — Android first

Phase 1 is a camera-only foundation: Triceratops has an AR button, capability
detection, immersive WebXR session (HTTPS, compatible Chrome/ARCore with Google
Play Services for AR), DOM overlay and exit. No marker or camera upload.
The story is suspended, not reset, and resumes on exit. Other scenes are unchanged.

Phase 2 adds a viewer-space hit test against real-world planes, an upward-facing
horizontal surface filter (within 15 degrees), a green reticle and one 22 cm
test cube. Aim the center of the view and tap to place. The cube stays in local
XR coordinates; later taps do nothing. No placement without a current hit.
The source and visuals are cleaned up on exit, and reopening starts empty.

Phase 3 replaces the probe in Dinosaur World with the existing Triceratops.
The adapter creates a separate instance on placement, normalizes its maximum
horizontal dimension to one meter and centers its base on the surface. It
plays the existing idle and auto-cycles nod, stomp and eat (first after 3.5s,
then every 5.5s), silently and without walking away or responding to taps.
The model has basic lighting, but no real-world light estimation or occlusion.
Story definitions register scene factories via `arModels`, and the CORE owns
placement, per-frame updates and cleanup. Normal Story Mode taps are unchanged.

Phase 4 adds Move (scan a new surface, then tap to reposition or cancel),
smaller/bigger (25–300% of original size), and 45-degree rotation. Moving
preserves the same character, animation and transform settings.

Android follow-up: the native camera screenshot is preferred. In-app photo
capture, preview, download and raw camera-access requests have been removed.
Choose Hide UI to show only the dinosaur, real environment and Harboot logo
at the bottom right. Take a native Android screenshot (usually Power + Volume
Down). Tap anywhere to restore the controls; the logo is always visible in AR.

Placement reliability update: the model is prepared before scanning. An
upward-facing plane within 25 degrees of horizontal is accepted, allowing for
noisy estimates. Once valid hits remain within 30 cm for 3 seconds, the dinosaur
appears automatically at the latest reticle pose. Tap anywhere or use Place
Dino to confirm sooner; brief tracking gaps keep the last pose available for
manual placement for up to 1500 ms. Auto placement requires a fresh hit and
never invents a plane. Actual plane detection is controlled by ARCore; aiming
at textured floor or table edges can help. Move remains manual (Move here or
tap anywhere), with Cancel move available.
Add `?arDebug=1` (or `&arDebug=1` if a query already exists) to the page URL
to show status, hit count/age, stability, model readiness, placement method
and errors. No debug data is uploaded. Reopen the app after the new service
worker updates. Real Android validation is still required.

Phase 5, Scene 2: Stegosaurus now opts in using the same reusable dinosaur
adapter and its existing detailed model, fitted to a one-meter length.
It breathes, nods, sweeps its tail and eats automatically without taps
or movement across the real surface. Triceratops is unchanged. Both use
the shared placement, transform and branded screenshot controls.

Phase 5, Scene 3: Velociraptor uses the original feathered model, with
idle breathing, silent chirp gesture, feathered forelimb display and feeding
on the same automatic cycle. Invisible story tap geometry is removed before
AR normalization, keeping the visible model grounded and one meter long.

Phase 5, Scenes 4–5: Ankylosaurus uses its original armored model and
auto-cycles tail club swing, stomp and feeding. Parasaurolophus uses its
original crested model with silent trumpet gesture, nod and feeding.
Both reuse the grounded one-meter AR adapter and all shared controls.

Phase 5 complete (Scenes 6–10): Dilophosaurus (call gesture, display, feeding),
Brachiosaurus (call gesture, nod, browsing), Spinosaurus (call gesture, tail
sweep, dry-land hunting), Tyrannosaurus (call gesture, stomp, feeding), and
Argentinosaurus (call gesture, stomp, browsing). All ten scenes now opt in.
Long-neck geometry remains dynamic; the AR adapter excludes invisible habitat
props from initial sizing and uses a consistent forward orientation. The
Spinosaurus does not invent real-world water or show a caught fish on dry land.
All actions are silent, independent of user taps, and use one-meter initial
length with existing resizing and screenshot controls.

Next: validate all ten scenes on Android.

The Little Mermaid, last scene (11, The Complete Story): the AR button is only on this
reading page. It shows the Little Mermaid of scene 1 built fine and smooth (about 215k triangles, `fine: true`), one meter from
fin to head, floats 15 cm above the surface with a soft shadow below. Bubbles rise
within about 30 cm of her body and six small fish circle her at 17–37 cm. She spins
or cheers by herself (first after 3.5s, then every 7s); the fish give way just before
that, up to about 57 cm, and come back. Silent, no taps, same shared controls
(`stories/little-mermaid/ar-adapter.js`). Not yet validated on a real Android phone.

The Three Little Pigs, last scene (11, The Complete Story): Pip, Pod and Penny stand
close together, one meter across in all. Pip holds a sheaf of straw, Pod a bundle of
sticks, Penny a stack of three bricks. Each has its own program of gestures over 16 s
(Pip dances, waves, giggles; Pod shows his sticks, marches, hops his hat; Penny tosses
a brick, shows her bricks, sways), ending with one cheer all together. Each has a soft
shadow under the feet that shrinks and fades while the pig is in the air
(`core/ar/ar-shadow.js`, also under the Little Mermaid)
(`stories/three-little-pigs/ar-adapter.js`). The row faces the viewer: a factory may
return its own `yaw` instead of the usual 45 degrees. Not yet validated on Android.

Pinocchio, last scene (11, The Complete Story): the wooden puppet, one meter to the top
of his hat. Over 29 s he waves, dances with high knees, tells a fib (his nose grows in
three steps to about half a meter, leaves sprout, a sparrow lands; he turns aside so it is seen from
the side, says sorry and it pops back), flops down in a heap and gets up, dances with
kicks and hops for joy (`stories/pinocchio/ar-adapter.js`). The nose has its own long
shadow. Not yet validated on Android.

Jack and the Beanstalk, last scene (9, The Complete Story): a beanstalk 1.6 m tall out
of a round patch of soil, its top hidden in a cloud. Halfway up Jack hangs from two
vines on a side branch; over 24 s he swings, pedals, lets go with one hand to wave and
pulls himself up (`stories/jack-and-the-beanstalk/ar-adapter.js`). Not yet validated
on Android.

Rapunzel opts in on her last scene (11, The Complete Story) with
`stories/rapunzel/ar-adapter.js`: Rapunzel up close, one meter tall,
standing on the real floor. She has a model of her own for AR (`stories/rapunzel/ar-model.js`:
smooth, sculpted, about 185,000 triangles in some 40 draw calls) on the joints of the
story's figure; the scenes keep the simpler one. Her very long braid, with flowers in it, lies in a spiral round her; its plaits are
instanced and laid along a path each frame. A 31 second program has her sing (notes rise),
spin while the braid flies out round her, wave, and hold out her hand for a songbird.

The Ugly Duckling opts in on its last scene (11, The Complete Story) with
`stories/ugly-duckling/ar-adapter.js`: a 45 second program. The grey duckling waddles in a
circle, hops, pecks, is sad and looks up; a swirl of feathers closes round him into a
glowing egg, turning from grey to white, and it bursts: he is a swan, 90 cm tall, who bows,
flies a round and beats his wings. Then the feathers close again and the duckling hops out.
The two swap while the egg is opaque. Not yet validated on Android.

Nezha opts in on his last scene (11, The Complete Story) with `stories/nezha/ar-adapter.js`:
the reborn hero, one meter tall on his burning Wind Fire Wheels, just above the floor, while
Ao Bing circles him as a small dragon (about 1.4 m across, low in front and high behind). A
32 second program: he waves, twirls and points the Fire-Tipped Spear, lets the Universe Ring
turn above his hand, spins up into the air and bows. Five small shadows follow the dragon's
body. Not yet validated on Android.

Thor opts in on his last scene (11, The Complete Story) with `stories/thor/ar-adapter.js`:
Thor alone, one meter tall, standing on the floor. A 29 second program: he waves, lifts Mjolnir
to a small cloud that answers with a small lightning flash (user, 2026-12-23), laughs, throws the
hammer once round himself (about 80 cm out), catches it and calls the lightning again. With
reduced motion the hammer stays in his hand. Not yet validated on Android.

Monkey King opts in on his last scene (11, The Complete Story) with
`stories/monkey-king/ar-adapter.js`: Sun Wukong alone, one meter tall, with his golden
staff. A 27 second program: he waves, shades his eyes and looks far away, twirls the staff,
takes a kung fu stance and thrusts the staff, and bows. He never flies, jumps or
somersaults: both feet are set on the floor every frame. Not yet validated on Android.

Prambanan opts in on its last scene (11, The Complete Story) with
`stories/prambanan/ar-adapter.js`: only the main temple, one meter tall, and Rara's statue
in its niche (45 cm, larger than true scale) beside the steps. Both stand still, with no
animation (user, 2026-12-23). Not yet validated on Android.

Malin Kundang opts in on his last scene (11, The Complete Story) with
`stories/malin-kundang/ar-adapter.js`: Malin as the gray stone of scene 10, kneeling on a
low slab (80 cm tall), with nine shore rocks round him, the front ones low. No animation
(user, 2026-12-23). Each rock has its own small shadow. Not yet validated on Android.

From Seed to Rice opts in on its last scene (11, The Complete Story) with
`stories/seed-to-rice/ar-adapter.js`: the truck of scene 6, 80 cm long and full of rice sacks,
with its driver and the dog. A 26 second program: he honks and waves, a wave runs through the
sacks, the top sacks leap up, turn and land again, and the truck drives half a metre forward and
back. With reduced motion it stands still and only the driver waves. Not yet validated on Android.

Danau Toba opts in on its last scene (11, The Complete Story) with
`stories/danau-toba/ar-adapter.js`: the golden fish (46 cm) swims a round of about 1.1 m in
the real floor as if it were water, dives, leaps half a meter out of it and slips back in,
then takes two small hops. No water and no splash, only rings of ripples (user, 2026-12-23).
An invisible sheet at floor height (`colorWrite: false`, drawn first) hides everything below
the floor. The body bends along its path (`ar-fish.js`). Not yet validated on Android.

When I Grow Up gets AR scene by scene, each scene its own model (user, 2026-12-23). Scene 1
(`stories/when-i-grow-up/ar-fire-truck.js`): the fire truck, one meter long, with its driver, two
firefighters on the roof and one in the rescue basket. In a 36 second program she sprays an arc of
water onto the floor, the ladder rises and slides out with the basket (about 1.1 m up) and comes
down, and she sprays again. Not yet validated on Android.
Scene 2 (`stories/when-i-grow-up/ar-syringe.js`): a friendly giant syringe, 1.2 m tall, so that
children need not fear one (user, 2026-12-23): a smiling face, little arms and a bubble wand
instead of a needle. The doctor keeps an arm round it. In a 30 second program they wave, it
bobs on its plunger and blows bubbles, they hug, it blows stars and hops. Not yet validated on Android.
Scene 3 (`stories/when-i-grow-up/ar-police.js`): only the police officer, one meter tall, without
car, lights or crossing (user, 2026-12-23). In a 31 second program he directs the traffic: whistle,
a raised hand, both arms out, waving the cars on from either side, a salute. Not yet validated on Android.
Scene 4 (`stories/when-i-grow-up/ar-pilot.js`): the pilot (40 cm) standing beside the parked plane
(1 m from tip to tip, on purpose smaller than true to scale), its propeller still and blocks at its wheels (user, 2026-12-23). The pilot
waves, shows the plane and salutes. Not yet validated on Android.
Scene 5 (`stories/when-i-grow-up/ar-digger.js`): a small digger (70 cm) with its driver, the builder
(42 cm) beside it and two heaps of soil. In a 29 second program the arm scoops from one heap, swings
round and tips the soil onto the other; the builder waves, points and cheers. Not yet validated on Android.
Scene 6 (`stories/when-i-grow-up/ar-robot.js`): the IT engineer (80 cm) with a laptop and a little
robot (50 cm). In a 29 second program she types, bits of code fly to the robot and it dances, twice;
she nods along and cheers. Not yet validated on Android.
Scene 7 (`stories/when-i-grow-up/ar-chef.js`): the chef, one meter to the top of his hat. In a 37
second program he throws the dough twice, the toppings dance down onto it, he tosses the pizza into
the air, catches and shows it, and juggles three tomatoes. Not yet validated on Android.
Scene 8 (`stories/when-i-grow-up/ar-farmer.js`): the farmer (75 cm) behind one round patch of soil,
without a tractor (user, 2026-12-23). In a 37 second program she plants a seed, waters it, waits while
one vegetable grows, lifts it high and eats it, and rubs her rounder belly. Each round grows another
vegetable: carrot, cabbage, pumpkin. Not yet validated on Android.
Scene 9 (`stories/when-i-grow-up/ar-teacher.js`): the teacher (90 cm) with an open book beside a small
blackboard. In a 42 second program A, B, C and then 1, 2, 3 leap out of the book, dance above him and
settle on the board; he points at them, and they hop back into the book. Not yet validated on Android.
Scene 10 (`stories/when-i-grow-up/ar-astronaut.js`): only the astronaut (75 cm), floating a little
above the floor, without Earth, Moon or other things (user, 2026-12-23). In a 38 second program the
jetpack flies the astronaut up and round, a slow somersault follows, then a landing: a flag with
the game's logo is planted, saluted and taken along again. Not yet validated on Android.

Every AR model has a soft gradient shadow on the surface (`core/ar/ar-shadow.js`); the
ten dinosaurs have an oval one under the whole body. A new model needs one too:
`tests/ar-shadow.test.mjs` checks every story's `arModels`.

While AR looks for a surface, a picture shows a phone over a floor moving left and right
("Point your phone at the floor and move it slowly from side to side."). Once a surface is
found it becomes a tapping finger ("Tap to place …"); without a tap the model still appears
after 3 seconds held steady. After 10 seconds without a surface the text suggests a brighter
spot or a patterned floor. Shared by every story and by Move (`core/ar/ar-guide.js`, drawn
in the DOM overlay; user, 2026-12-23). Not yet validated on Android.

A story's `arText` (`{ character, place }`) gives the wording of the scanning hint
and of the place button; without it they stay neutral.
A story with a model per scene gives them under each scene's id (`{ firefighter: { character, place } }`).

Manual Phase 1 check: open Dinosaur World/Triceratops over HTTPS on a supported
Android phone, tap AR, grant any camera permission, verify live passthrough,
exit using X or Android back, and verify the same scene resumes. Repeat.
On unsupported devices the button explains the prerequisites.

Manual Phase 2 check: aim at a floor or table, move slowly until the green
ring appears, allow automatic placement or press Place Dino, and walk/view around the model. A wall must not produce
a placement reticle. A tap without a recent valid hit must not place a model. Exit and
reopen to verify a fresh scan. The probe was used in Phase 2; in Phase 3 verify the Triceratops appears instead.


Manual Phase 4 check: place Triceratops, change its scale and orientation,
move to another flat surface and confirm those settings persist. Cancel a
second move. Confirm the Harboot logo is visible in AR, tap Hide UI, take a
native screenshot, then tap anywhere to restore controls. Exit/reopen to
verify cleanup.
