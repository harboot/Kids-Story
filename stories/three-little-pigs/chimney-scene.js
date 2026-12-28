import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createBubbles } from '../../core/effects/bubbles.js';
import { createSplash } from '../../core/effects/splash.js';
import { metadata } from './metadata.js';
import { createPig, createWolf } from './characters.js';
import { createFireflies } from './forest.js';
import { createBrickHouse, createOwl, createSheep } from './bricks.js';
import { BRICKS_LAYOUT, NIGHT, NIGHT_LAND, buildBrickHill } from './bricks-scene.js';
import { createBrickInterior, createCat, createSoapTub, createSoupPot, createWashing } from './interior.js';
import { createStorySound } from './audio.js';
import { createChimneyFilm } from './chimney-watch.js';
import { MUSIC } from './music.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'chimney');
const L = BRICKS_LAYOUT; // Penny's hill from scene 4, at night again
const H = L.house, W = 3.5, D = 2.8, CHIMNEY_Z = -D * .45; // the house's half width and depth; the chimney's place along the right wall
// Two torches by the front corners, out to the sides so they never block the view inside (house space).
const SIDE_TORCHES = [{ x: -W - 1.1, z: D - .4 }, { x: W + 1.1, z: D - .4 }];
const local = (x, z) => ({ x: H.x + x, z: H.z + z });
const face = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);

// The brick house with its front wall taken away (only drawn as lines) like a doll's
// house: inside, the pigs, the soap tub in the fireplace right under the chimney,
// the stove with the soup pot, the washing and a cat. Wolfie starts on the roof.
const TUB = local(W - .9, CHIMNEY_Z);
export const CHIMNEY_LAYOUT = Object.freeze({
  tub: TUB,
  pip: { ...local(-2.2, 1.7), scale: 1.15 },
  pod: { ...local(.3, 1.7), scale: 1.15 },
  penny: { ...local(1, .1), scale: 1.15 },
  cat: { ...local(-2.75, -.6), yaw: Math.PI / 2 },
  washing: local(0, -.6),
  wolfie: { ...local(2, CHIMNEY_Z), y: 4.67, scale: 1.25 }, // on the right roof slope, next to the chimney
  owl: { x: -7.2, z: -1.4, yaw: .8 }, sheep: L.sheep,
});
const C = CHIMNEY_LAYOUT;
for (const id of ['pip', 'pod', 'penny']) C[id].yaw = face(C[id], TUB);

export const SNEAK_FROM = Object.freeze({ x: C.wolfie.x, z: C.wolfie.z + 1.7 }); // further along the roof slope

// The story tap on Wolfie in the tub (every other tap): he climbs back up the chimney
// and slides down again, the camera following him up and down.
export const CLIMB = Object.freeze({ down: 3.4, end: 7.8 });
export const CLIMB_CINEMATIC = Object.freeze({
  duration: 8, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.2, look: [H.x + W + .3, 3.2, H.z + CHIMNEY_Z], angle: .8, distance: 6, height: .4 },
    { t: 3.2, look: [H.x + W + .5, 6.6, H.z + CHIMNEY_Z], angle: .6, distance: 4.6, height: .6 },
    { t: 5.2, look: [TUB.x, .9, TUB.z], angle: .7, distance: 6.6, height: 1.2 },
    { t: 6.6, look: [H.x - .6, 1.2, H.z + 1], angle: -.1, distance: 6.6, height: 1.6 },
  ]),
});

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const lerp = (a, b, t) => a + (b - a) * t;
const hold = (t, a, b, edge) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));

// Scene 9: Wolfie slides down the chimney and lands, plop, in the tub of soap foam.
export function createChimneyScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const target = [H.x, 1.8, H.z + .6];
  const template = createStoryScene({ ...SCENE, renderScene: scene, target, position: [H.x, 5.2, H.z + .6 + 10.5] });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: NIGHT.sky, fog: [30, 105], fogColor: NIGHT.fog,
    hemisphere: [0x9aaae0, 0x3a3a50, 1.6], // a bright moonlit night, as in scene 4
    sun: { color: 0xd0dcff, intensity: 1.5, position: NIGHT.moon },
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 48 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const { stars, clouds } = buildBrickHill(ctx, NIGHT_LAND);

  // The finished house, front wall cut away; the rooms inside and their warm lantern.
  const house = createBrickHouse(ctx, { ...H, finished: true, cutaway: true, torches: SIDE_TORCHES });
  const inside = createBrickInterior(ctx, H);
  const lamp = new THREE.PointLight(0xffc070, 3, 9, 1.2);
  lamp.position.copy(inside.lantern);
  scene.add(lamp);
  const bubbles = createBubbles(THREE, scene, { count: 60, ceiling: 3.4 });
  const splash = createSplash(THREE, scene, { count: 80, color: 0xffffff, gravity: 6 });
  const tub = createSoapTub({ ...ctx, sound }, { ...TUB, bubbles, splash });
  const pot = createSoupPot(ctx, inside.stove);
  const washing = createWashing(ctx, C.washing);
  const cat = createCat(ctx, C.cat);
  const pigs = [createPig(ctx, 'pip', { ...C.pip, laugh: true }), createPig(ctx, 'pod', { ...C.pod, laugh: true }), createPig(ctx, 'penny', C.penny)];
  const owl = createOwl(ctx, C.owl);
  const sheep = createSheep(ctx, C.sheep);
  const fireflies = createFireflies(ctx, { count: 40, seed: 9, area: [[-12, 12], [-12, 6]] });

  // Wolfie: on the roof; a tap and down the chimney he goes (Wheee!), plop into the
  // tub. In the tub a tap makes him blow or sneeze foam about, and every other tap (in
  // play) he climbs back up the chimney and slides down again (CLIMB_CINEMATIC).
  const at = new THREE.Vector3();
  const foamPuff = () => { bubbles.emit(at.set(TUB.x, tub.rim + .9, TUB.z), { amount: 14, spread: .4, speed: 1.2, size: .1 }); sparkles.emit(at, { amount: 10, spread: .4, speed: 1.2, size: .1, life: 1.2, tint: 0xffffff }); };
  const wolfie = createWolf({ ...ctx, onBlow: foamPuff, onSneeze: foamPuff }, { ...C.wolfie, yaw: Math.PI / 2 });
  const top = house.chimneyTop, roof = { x: C.wolfie.x, y: C.wolfie.y, z: C.wolfie.z }, inTub = { x: TUB.x, y: tub.rim - 1.05, z: TUB.z };
  let slide = 3, state = 'roof', clock = 0, tubTaps = 0, plopped = false, again = false;
  const SLIDE = 3;
  const pose = (s, down) => { // s: 0 on the roof .. 1 in the tub
    let px, py, pz = roof.z, yaw;
    if (s < .25) { const u = smooth(s / .25); px = lerp(roof.x, top.x, u); py = lerp(roof.y, top.y + .1, u) + Math.sin(Math.PI * u) * .7; yaw = Math.PI / 2; }
    else if (s < .6) { const u = smooth((s - .25) / .35); px = top.x; py = lerp(top.y + .1, house.flueBottom.y, u); yaw = Math.PI / 2 + u * Math.PI / 2 * (down ? 1 : -1); }
    else if (s < .85) { const u = smooth((s - .6) / .25); px = lerp(top.x, inTub.x, u); py = lerp(house.flueBottom.y, inTub.y, u) + Math.sin(Math.PI * u) * 1.6; pz = lerp(roof.z, inTub.z, u); yaw = lerp(Math.PI, 0, u); if (!down) yaw = 0; } // climbing back: facing the room until he turns in the flue
    else { const u = (s - .85) / .15; px = inTub.x; py = inTub.y + Math.sin(Math.PI * Math.min(1, u * 1.5)) * .15 * (1 - u); pz = inTub.z; yaw = 0; }
    wolfie.root.position.set(px, py, pz);
    wolfie.root.rotation.y = yaw;
  };
  pose(0, true);
  const wolfTarget = {
    id: 'wolfie', object: wolfie.root, hit: wolfie.hit,
    onTap() {
      if (state === 'roof') this.drop(SLIDE);
      else if (state === 'tub') {
        const climb = tubTaps % 2 === 0;
        tubTaps++;
        if (climb) { slide = SLIDE; state = 'up'; clock = 0; again = true; sound('huff'); } else wolfie.onTap();
      }
    },
    /** Down the chimney from the roof in `seconds` (the film takes it a little slower). */
    drop(seconds) { if (state === 'roof') { slide = seconds; state = 'down'; clock = 0; plopped = false; sound('whee'); } },
    get state() { return state; },
    get climbing() { return state === 'tub' && tubTaps % 2 === 0; },
    update(dt) {
      wolfie.update(dt);
      if (state === 'down' || state === 'up') {
        clock += dt / slide;
        const s = state === 'down' ? clock : 1 - clock;
        pose(Math.min(1, Math.max(0, s)), state === 'down');
        if (state === 'down' && clock > .85 && !plopped) { plopped = true; tub.plop(); for (const pig of pigs) { pig.onTap(); pig.cheer(); } }
        if (clock >= 1) { state = state === 'down' ? 'tub' : 'roof'; clock = 0; pose(state === 'tub' ? 1 : 0, true); }
      } else if (state === 'roof' && again) { // up again: a breath at the top, and down he goes once more
        clock += dt;
        if (clock > CLIMB.down - SLIDE) { again = false; slide = SLIDE; state = 'down'; clock = 0; plopped = false; sound('whee'); }
      }
    },
    /** In the tub at once (play starts after the opening, or with reduced motion). */
    land() { wolfie.reset(); state = 'tub'; clock = 0; again = false; pose(1, true); },
    reset() { wolfie.reset(); state = 'roof'; clock = 0; tubTaps = 0; again = false; pose(0, true); },
  };

  const things = [wolfTarget, ...pigs, tub, pot, washing, cat, owl, sheep];

  // Watch mode's film (chimney-watch.js).
  const film = createChimneyFilm({ wolfie, wolf: wolfTarget, pigs, pot, sound, layout: C, house: H, halfWidth: W, chimneyZ: CHIMNEY_Z, from: SNEAK_FROM });
  const ready = () => !film.playing && wolfTarget.climbing;
  const wolfStoryTarget = { ...wolfTarget, cinematic: () => (ready() ? CLIMB_CINEMATIC : null), onTap() { wolfTarget.onTap(); } };

  return Object.assign(template.complete({
    tapTargets: things.map(thing => (thing === wolfTarget ? wolfStoryTarget : thing)).map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.chimney,
    update(dt) {
      for (const thing of things) thing.update(dt);
      house.update(dt);
      bubbles.update(dt);
      splash.update(dt);
      stars?.update(dt);
      clouds.update(dt);
      fireflies.update(dt);
      sparkles.update(dt);
    },
    reset() { bubbles.clear(); splash.clear(); sparkles.clear(); house.reset(); for (const thing of things) thing.reset(); film.reset(); },
  }), { watch: film });
}
