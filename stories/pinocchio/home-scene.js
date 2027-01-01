import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { metadata } from './metadata.js';
import { mergeColoredParts } from './merge-parts.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createHomeFilm } from './home-watch.js';
import { createBruno, createChirp, createGeppetto, createMusicNotes, createPinocchio, createStardust, createStella, starGeometry } from './characters.js';
import { createVillager } from './folk.js';
import { createWick } from './playtime.js';
import { addPainted, leafGeometry, lobeGeometry, strandGeometry, turnedGeometry } from './finish.js';
import { createCloseUps } from './close-up.js';
import { MORNING, WORKSHOP_CLOSE_UPS, WORKSHOP_LAYOUT, buildWorkshopSet, createWorkshopShadows } from './workshop-scene.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'home');
const TAU = Math.PI * 2;
const R = WORKSHOP_LAYOUT.room;
const WINDOW = { x: R.x, y: 2.05, z: R.z - R.depth / 2 };
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const ease = (value, target, dt, rate = 7, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));
const CONFETTI = [0xff6b8a, 0xffd166, 0x7bdff2, 0xb69cff, 0x9be564, 0xff9f43];

// Where things stand (world space): scene 1's workshop on a bright morning, its side
// walls drawn as lines too, and the friends outside along both sides, looking in.
export const HOME_LAYOUT = Object.freeze({
  pinocchio: { x: .2, z: -.7, yaw: .2 },
  geppetto: { x: 1.75, z: -1.35, yaw: -.95 },
  stella: { x: -1.4, z: -1.25, yaw: .55, float: .55, wings: 3.1 },
  chirp: { x: .25, y: .99, z: -2.05, yaw: .3 }, // on the workbench, among the flowers
  soup: { x: -2.75, z: -3.05 }, // the pot in the fireplace
  friends: {
    // On the right (east) side.
    wick: { x: 4.3, z: 1, yaw: -1.7 },
    girl: { x: 4.2, z: -.5, yaw: -1.5 },
    boy: { x: 5.2, z: .3, yaw: -1.6 },
    hen: { x: 4.4, z: -1.9, yaw: -1.4 },
    lady: { x: 5.4, z: -1.1, yaw: -1.4 },
    pupkid: { x: 5.2, z: 1.5, yaw: -1.9 },
    // On the left (west) side.
    bruno: { x: -4.6, z: -1.6, yaw: 1.3 },
    badger: { x: -4.2, z: -.3, yaw: 1.5 },
    dog: { x: -5.3, z: .5, yaw: 1.4 },
    teacher: { x: -4.3, z: 1.1, yaw: 1.7 },
    chick: { x: -5.5, z: -.6, yaw: 1.4 },
  },
});
// Closer than scene 1: the camera sits just outside the open front.
export const HOME_VIEW = Object.freeze({ target: [R.x, 1.35, R.z - .2], position: [R.x, 3.1, R.z - .2 + 5.8] });
const H = HOME_LAYOUT;

// Close-ups of the small things (close-up.js); the ones on the walls are scene 1's.
export const HOME_CLOSE_UPS = Object.freeze({
  ...WORKSHOP_CLOSE_UPS,
  chirp: { look: [H.chirp.x, 1.3, H.chirp.z], angle: .35, distance: 1.7, height: .25 },
  soup: { look: [H.soup.x + .1, .85, H.soup.z], angle: .1, distance: 1.7, height: .5 },
  coat: { look: [3.2, 1.5, .85], angle: -.85, distance: 2.6, height: .2 },
});

// The story, told by the film (home-watch.js): Pinocchio walks in carrying the folded coat
// (COAT_WALK) and gives it to Geppetto, the coat goes up on its peg, a hug, Stella appears
// and waves, the friends clap.
export const HOME_STEPS = Object.freeze({ walk: [.3, 2.6], give: 3.2, coat: 3.9, hug: 4.8, stella: 6.2, wave: 7, friends: 8.4, settle: 12 });
export const GIVE_SPOT = Object.freeze({ x: H.geppetto.x + Math.sin(H.geppetto.yaw) * .82, z: H.geppetto.z + Math.cos(H.geppetto.yaw) * .82 }); // an arm's length from his papa
export const COAT_WALK = Object.freeze([[2, 0, 3.6], [.75, 0, 1.1], [GIVE_SPOT.x, 0, GIVE_SPOT.z]]);
// A tap on Geppetto: the boy comes to him, up in the air with a little dance, and down again (seconds).
const HUG = Object.freeze({ come: [0, .75], up: [.75, 1.5], down: [2.7, 3.3], back: [3.3, 4.1], end: 4.15 });
// Pinocchio's change into a real boy (tap him): seconds into it. He glows, becomes a
// boy, feels his soft cheeks, Geppetto lifts him up high, and everyone cheers.
export const CHANGE = Object.freeze({ glow: 1.6, become: 1.2, cheeks: [1.5, 2.8], lift: 3, cheer: 4.6, end: 7.2 });
// Tap the real boy: a puff of stardust and he is a wooden puppet again.
export const BACK = Object.freeze({ become: .6, end: 1.4 });
const PH = HOME_LAYOUT.pinocchio, G0 = HOME_LAYOUT.geppetto;
const LIFTED = [G0.x + Math.sin(G0.yaw) * .62, 1.55, G0.z + Math.cos(G0.yaw) * .62];
// The camera moment of the change (from the current camera and back): a close-up of
// Pinocchio becoming a boy, Geppetto lifting him, then wide to all the cheering friends.
export const CHANGE_CINEMATIC = Object.freeze({
  duration: 8.4, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1, look: [PH.x, 1.15, PH.z], angle: PH.yaw + .05, distance: 1.7, height: .15 },
    { t: 2.8, look: [PH.x, 1.2, PH.z], angle: PH.yaw - .15, distance: 1.6, height: .1 },
    { t: 4.4, look: LIFTED, angle: -.25, distance: 3, height: .3 },
    { t: 6.2, look: [R.x, 1.4, R.z + .2], angle: 0, distance: 9.5, height: 2.6 },
    { t: 7.4, look: [R.x, 1.4, R.z + .2], angle: 0, distance: 9.6, height: 2.6 },
  ]),
});

// Scene 10: in the morning Pinocchio gives Geppetto a warm new coat, Stella comes, and
// (tap him!) Pinocchio becomes a real boy; the friends come to celebrate.
export function createHomeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, target: HOME_VIEW.target, position: HOME_VIEW.position, turnLimit: WORKSHOP_LAYOUT.turnLimit });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: MORNING.sky, fog: [30, 95], fogColor: MORNING.fog,
    hemisphere: [0xfff4e4, 0x8a8a6a, 1.55],
    sun: { color: 0xfff0d0, intensity: 2.2, position: [-5, 9, -12] }, // the morning sun behind the round window
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 140 });
  const at = new THREE.Vector3();
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const set = buildWorkshopSet(ctx, { palette: MORNING, openSides: true });
  const notes = createMusicNotes(THREE, scene, { count: 12, color: 0xd85a7a });
  const stardust = createStardust(THREE, scene, { x: 0, y: 1.6, z: -1.3, radius: 2.6 });

  // The new coat on the peg: warm blue wool with gold buttons, a cream collar and cuffs, and no
  // patches (bought with Bruno's coins).
  const NEW = { 0x7a5a3a: 0x3a6ab8, 0x6a4a30: 0x3a6ab8, 0x5a3a24: 0xfff0d8, 0x9a7a4a: 0x2c549a };
  set.coat.object.traverse(node => {
    const hex = node.isMesh ? NEW[node.material.color?.getHex()] : undefined;
    if (hex !== undefined) { node.material = node.material.clone(); node.material.color.setHex(hex); }
  });
  // Flowers in a jar on the workbench (a thank-you), decoration.
  const jar = addGroup(THREE, scene, 'Flowers', -1.1, .99, -2.15);
  const glass = new THREE.Mesh(turnedGeometry(THREE, [[0, 0], [.07, .0], [.085, .05], [.08, .14], [.06, .18], [.07, .2]], 14), new THREE.MeshLambertMaterial({ color: 0xbfe6f0, transparent: true, opacity: .55, side: THREE.DoubleSide }));
  glass.name = 'Flower jar'; jar.add(glass);
  addPainted(THREE, jar, 'Flower bunch', Array.from({ length: 9 }, (_, k) => {
    const a = k * 2.4, out = .05 + (k % 3) * .05, top = .42 + (k % 4) * .05, x = Math.sin(a) * out * 1.5, z = Math.cos(a) * out * 1.5, tilt = [Math.cos(a) * out * 3, 0, -Math.sin(a) * out * 3];
    return [{ geometry: strandGeometry(THREE, [[Math.sin(a) * .02, .03, Math.cos(a) * .02], [x * .5, top * .6, z * .5], [x, top, z]], [.007, .006, .005], { sides: 4 }), color: 0x6aa84c, low: 0x3c7034 }, { geometry: leafGeometry(THREE, .14, .05), color: 0x7ab858, low: 0x4f8a3a, at: [x * .4, top * .45, z * .4], turn: [.5, a, 0] },
      ...Array.from({ length: 6 }, (_, p) => ({ geometry: leafGeometry(THREE, .062, .045), color: CONFETTI[k % 6], low: 0xfff0e0, at: [x, top, z], turn: [1.25, p / 6 * TAU, 0] })), { geometry: new THREE.IcosahedronGeometry(.018, 1), color: 0xffd54a, at: [x + tilt[2] * -.01, top + .008, z] }];
  }).flat(), { double: true });

  // The soup pot in the fireplace: tap it and the steam rises in little hearts.
  const pot = addGroup(THREE, scene, 'Soup pot', H.soup.x, 0, H.soup.z);
  addPainted(THREE, pot, 'Pot', [{ geometry: turnedGeometry(THREE, [[0, .2], [.16, .2], [.27, .28], [.3, .4], [.27, .5], [.3, .53], [.27, .54], [.25, .5]], 18), color: 0x5a5c6a, low: 0x26262e }, { geometry: new THREE.CircleGeometry(.255, 18).rotateX(-Math.PI / 2), color: 0xf0a848, at: [0, .5, 0] },
    ...[[.1, .05, 0xf07a3a], [-.08, .1, 0x7ab84c], [.02, -.12, 0xf07a3a], [-.14, -.04, 0xfff0c0], [.16, -.08, 0x7ab84c]].map(([x, z, color], k) => ({ geometry: lobeGeometry(THREE, k, 1), color, at: [x, .505, z], size: [.035, .018, .03] })),
    { geometry: strandGeometry(THREE, Array.from({ length: 11 }, (_, k) => { const a = k / 10 * Math.PI; return [Math.cos(a) * .29, .52 + Math.sin(a) * .28, 0]; }), Array(11).fill(.013), { sides: 5 }), color: 0x3a3a44 }, { geometry: strandGeometry(THREE, [[.08, .48, .04], [.2, .72, .1], [.26, .86, .13]], [.018, .014, .018], { sides: 6 }), color: 0xd8a870 },
    ...[0, 1, 2].map(k => ({ geometry: new THREE.CylinderGeometry(.02, .016, .22, 6), color: 0x2e2e36, at: [Math.sin(k * 2.1) * .17, .11, Math.cos(k * 2.1) * .17] }))], { double: true });
  const heartMaterial = new THREE.MeshBasicMaterial({ color: 0xffe8f0, transparent: true, opacity: .8, depthWrite: false });
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -.08); heartShape.bezierCurveTo(-.16, .02, -.08, .14, 0, .06); heartShape.bezierCurveTo(.08, .14, .16, .02, 0, -.08);
  const heartGeometry = new THREE.ShapeGeometry(heartShape);
  const hearts = Array.from({ length: 6 }, (_, k) => { const heart = new THREE.Mesh(heartGeometry, heartMaterial); heart.name = 'Steam heart'; heart.raycast = () => {}; heart.visible = false; pot.add(heart); return { heart, age: -1, k }; });
  const potHit = createHitBox(THREE, pot, { radius: .72, y: .5, name: 'soup hit area' });
  let steamWait = 0, burst = 0;
  const soup = {
    id: 'soup', object: pot, hit: potHit,
    onTap() { burst = 6; sound('heart'); },
    update(dt) {
      steamWait -= dt;
      if (steamWait <= 0) {
        const free = hearts.find(h => h.age < 0);
        if (free) { free.age = 0; burst = Math.max(0, burst - 1); }
        steamWait = burst > 0 ? .25 : 1.6; // a calm heart now and then, a puff of them on a tap
      }
      for (const h of hearts) {
        if (h.age < 0) continue;
        h.age += dt;
        const u = h.age / 2.2;
        h.heart.visible = u < 1;
        h.heart.position.set(Math.sin(h.age * 2 + h.k) * .12, .6 + u * 1.4, 0);
        h.heart.scale.setScalar(.6 + u * 1.2);
        if (u >= 1) h.age = -1;
      }
    },
    reset() { burst = 0; steamWait = 0; for (const h of hearts) { h.age = -1; h.heart.visible = false; } },
  };

  // The family: Pinocchio, Geppetto, Stella, and Chirp (now with a gold star badge).
  const pinocchio = createPinocchio({ ...ctx, notes }, { ...H.pinocchio, alive: true });
  const pTurn = createRigRotator(pinocchio.character);
  const geppetto = createGeppetto({ ...ctx, notes }, { ...H.geppetto, carve: false, expressive: true });
  const gTurn = createRigRotator(geppetto.character);
  let chisel = null;
  geppetto.root.traverse(node => { if (node.name === 'Chisel') chisel = node; });
  const stella = createStella({ ...ctx, onSparkle: point => sparkles.emit(point, { amount: 3, spread: .1, speed: .4, size: .07, life: 1.2, tint: 0xfff2a8 }) }, { ...H.stella, expressive: true });
  const chirp = createChirp({ ...ctx, notes }, H.chirp);
  const badge = new THREE.Mesh(starGeometry(THREE, .07, .03, .02), new THREE.MeshLambertMaterial({ color: 0xf2c23a, emissive: 0xa07010, flatShading: true }));
  badge.name = 'Star badge';
  badge.position.set(0, .3, .14);
  chirp.root.add(badge);
  const chirpTarget = { ...chirp, onTap() { chirp.onTap(); sound('cling'); sparkles.emit(badge.getWorldPosition(at), { amount: 8, spread: .1, speed: .5, size: .06, life: 1.1, tint: 0xffd166 }); } };
  // Stella's tap: she twirls and her stardust makes a little rainbow arc in the room.
  const rainbow = addGroup(THREE, scene, 'Stardust rainbow', -.2, .3, -1.6);
  const bands = [0xff6b6b, 0xffb84a, 0xffe66a, 0x7ee08a, 0x6ab8ff, 0xb69cff].map((color, k) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(2 - k * .1, .05, 4, 28, Math.PI), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false }));
    band.name = 'Rainbow band';
    band.raycast = () => {};
    rainbow.add(band);
    return band;
  });
  let arc = -1;
  const stellaTarget = { ...stella, onTap() { stella.onTap(); stardust.burst(); arc = 0; sound('fairy'); } };
  const rainbowLife = {
    update(dt) {
      if (arc >= 0) { arc += dt; if (arc > 3) arc = -1; }
      const k = arc >= 0 ? hold(arc / 3, .05, .8) : 0;
      rainbow.visible = k > .01;
      bands.forEach(band => { band.material.opacity = k * .6; });
      rainbow.scale.setScalar(.6 + k * .4);
    },
    reset() { arc = -1; },
  };

  // The friends outside along both sides: Wick, Bruno, and village folk, clapping.
  const F = H.friends;
  const wick = createWick(ctx, F.wick);
  const bruno = createBruno({ ...ctx, onSneeze: point => sparkles.emit(point, { amount: 8, spread: .3, speed: .8, size: .07, life: 1, tint: 0xffffff }) }, F.bruno);
  bruno.root.scale.setScalar(.82); // he stoops by the little house
  const folk = ['girl', 'boy', 'hen', 'lady', 'pupkid', 'badger', 'dog', 'teacher', 'chick'].map(kind => createVillager(ctx, kind, { ...F[kind], audience: true }));
  const friends = [wick, bruno, ...folk];
  const confetti = point => { for (let k = 0; k < 4; k++) sparkles.emit(point, { amount: 8, spread: .6, speed: 1.4, size: .07, life: 1.8, tint: CONFETTI[(k * 2 + Math.floor(point.x * 3)) % CONFETTI.length] }); };
  const friendTargets = friends.map(friend => ({ ...friend, onTap() { friend.onTap(); confetti(friend.root.localToWorld(at.set(0, 2, 0))); sound('tada'); } }));
  const cheer = (all = false) => {
    for (const friend of all ? friends : folk) friend.onTap();
    for (const [cx, cz] of [[4.6, .6], [4.9, -1.4], [-4.6, .6], [-4.9, -1.2]]) confetti(at.set(cx, 2.6, cz));
    sound('hooray');
  };

  // Tap Pinocchio: Stella's stardust wraps him in a pillar of light, and out steps a
  // real boy (same rig and clothes); a camera moment (CHANGE_CINEMATIC) follows: he
  // feels his soft cheeks, Geppetto lifts him up high, everyone cheers. Tap the boy:
  // a puff of stardust and he is a wooden puppet again (tap again to change again).
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 3.2, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  pillar.name = 'Stardust pillar';
  pillar.raycast = () => {};
  pillar.position.set(H.pinocchio.x, 1.6, H.pinocchio.z);
  scene.add(pillar);
  let change = -1, back = -1, boy = false, swirl = 0, hugClock = -1, danceClock = 0;
  const w = { cheeks: 0, hug: 0, dance: 0 }, want = { ...w };
  const pinocchioTarget = {
    ...pinocchio,
    cinematic: () => (!film.playing && !closeUps.playing && change < 0 && back < 0 && !boy ? CHANGE_CINEMATIC : null),
    onTap() {
      if (change >= 0 || back >= 0) { sound('fairy'); return; } // mid-change: more sparkles
      if (!boy) { change = 0; sound('transform'); stella.onTap(); stardust.burst(); return; }
      back = 0; sound('pop'); sparkles.emit(pinocchio.head.getWorldPosition(at), { amount: 20, spread: .7, speed: .9, size: .09, life: 1.4, tint: 0xfff2a8 });
    },
  };
  // Tap Geppetto: in his new coat he lifts Pinocchio up high and dances with him.
  const G = H.geppetto, P = H.pinocchio, NEAR = .6, toPapa = Math.atan2(G.x - P.x, G.z - P.z);
  const step = (t, [a, b]) => smooth((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  const mixAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  let lift = 0, stage = null; // `stage`: what the film asks for (home-watch.js), null in play
  const place = (t, dance) => { // in play: each in his own place, or the hug
    const come = t < 0 ? 0 : step(t, HUG.come), back = t < 0 ? 0 : step(t, HUG.back), near = come * (1 - back), yaw = G.yaw + dance * .3;
    lift = t < 0 ? 0 : step(t, HUG.up) * (1 - step(t, HUG.down));
    Object.assign(geppetto.travel, { weight: 1, x: G.x, z: G.z, yaw, walk: 0, carry: 0, joy: t < 0 ? .4 : 1 });
    Object.assign(pinocchio.travel, { weight: 1, x: mix(P.x, G.x + Math.sin(yaw) * NEAR, near), z: mix(P.z, G.z + Math.cos(yaw) * NEAR, near), carry: 0, joy: t < 0 ? 0 : 1 - back,
      yaw: t < 0 ? P.yaw : t < HUG.down[1] ? mixAngle(mixAngle(P.yaw, toPapa, step(t, [0, .35])), yaw + Math.PI, step(t, [.5, .9])) : mixAngle(G.yaw + Math.PI, P.yaw, back), walk: t < 0 ? 0 : Math.max(Math.sin(Math.PI * come), Math.sin(Math.PI * back)) });
  };
  const geppettoTarget = { ...geppetto, onTap() { if (change >= 0) { sound('happyDance'); return; } hugClock = 0; sound('happyDance'); } }; // (mid-change: a happy hum)
  const story9 = {
    update(dt) {
      const calm = reducedMotion() ? .4 : 1;
      if (change >= 0) {
        const before = change;
        change += dt;
        const glowOn = hold(change / CHANGE.glow, 0, .9, .25);
        pillar.material.opacity = glowOn * .55;
        pillar.scale.set(1 + Math.sin(change * 3) * .05, .3 + smooth(change / .6) * .7, 1 + Math.sin(change * 3) * .05);
        swirl -= dt;
        if (change < CHANGE.glow && swirl <= 0) {
          swirl = .07;
          const a = change * 9, y = .2 + (change / CHANGE.glow) * 2.4;
          sparkles.emit(at.set(H.pinocchio.x + Math.sin(a) * .6, y, H.pinocchio.z + Math.cos(a) * .6), { amount: 3, spread: .1, speed: .3, size: .08, life: 1.2, tint: 0xfff2a8 });
        }
        if (before < CHANGE.become && change >= CHANGE.become) {
          pinocchio.becomeBoy(); boy = true; sound('awaken');
          sparkles.emit(pinocchio.head.getWorldPosition(at), { amount: 30, spread: .6, speed: 1.2, size: .1, life: 1.8, tint: 0xfff2a8 });
        }
        if (before < CHANGE.lift && change >= CHANGE.lift) { hugClock = Math.min(Math.max(hugClock, 0), .2); sound('happyDance'); }
        if (before < CHANGE.cheer && change >= CHANGE.cheer) { cheer(true); chirp.onTap(); sound('tada'); }
        if (change > CHANGE.end) change = -1;
      } else if (back >= 0) {
        const before = back;
        back += dt;
        pillar.material.opacity = hold(back / BACK.end, 0, .7, .25) * .4;
        pillar.scale.set(1, 1, 1);
        if (before < BACK.become && back >= BACK.become) {
          pinocchio.becomePuppet(); boy = false; sound('clack');
          sparkles.emit(pinocchio.head.getWorldPosition(at), { amount: 16, spread: .5, speed: .8, size: .08, life: 1.2, tint: 0xd8a868 });
        }
        if (back > BACK.end) { back = -1; pillar.material.opacity = 0; }
      }
      want.cheeks = change >= 0 ? hold(change, CHANGE.cheeks[0], CHANGE.cheeks[1], .3) : 0;
      if (hugClock >= 0) { hugClock += dt; if (hugClock > HUG.end) hugClock = -1; }
      want.hug = stage ? stage.hug : hugClock >= 0 ? hold(hugClock, .4, 3, .3) : 0;
      want.dance = stage ? stage.dance : hugClock >= 0 ? hold(hugClock, 1.3, 2.7, .3) : 0;
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt, 6, 1.2);
      danceClock += dt;
      const dance = Math.sin(danceClock * 4) * w.dance * calm;
      if (stage) lift = stage.lift; else place(hugClock, dance);
      pinocchio.root.position.y = lift * .75;
    },
    pose() {
      const calm = reducedMotion() ? .4 : 1, wiggle = Math.sin(danceClock * 9) * calm;
      if (chisel) chisel.visible = false;
      // Pinocchio: both hands to his soft cheeks; kicking happily when lifted.
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        pTurn(`${side}Shoulder`, -1.5 * w.cheeks - 1.6 * lift, 0, sign * -.35 * w.cheeks); pTurn(`${side}Elbow`, -2 * w.cheeks);
        pTurn(`${side}Hip`, sign * wiggle * .35 * lift); pTurn(`${side}Knee`, .4 * lift);
        gTurn(`${side}Shoulder`, -1.9 * w.hug, 0, sign * -.25 * w.hug); gTurn(`${side}Elbow`, -.6 * w.hug);
      }
      pTurn('head', .15 * w.cheeks, 0, Math.sin(change * 4) * .1 * w.cheeks);
      gTurn('spine', -.12 * lift);
      gTurn('head', -.25 * lift);
      const sway = Math.sin(danceClock * 4) * w.dance * calm;
      gTurn('leftKnee', .35 * Math.max(0, sway)); gTurn('rightKnee', .35 * Math.max(0, -sway));
    },
    reset() { change = back = hugClock = -1; danceClock = 0; boy = false; pillar.material.opacity = 0; pinocchio.becomePuppet(); for (const key of Object.keys(w)) w[key] = want[key] = 0; lift = 0; stage = null; },
  };

  // The opening: Pinocchio walks in with the folded coat, gives it to Geppetto, the
  // coat goes up on its peg (it twirls), a hug, Stella appears and waves, the friends clap.
  const S = HOME_STEPS;
  const folded = addGroup(THREE, pinocchio.hand, 'Folded new coat', -.02, -.12, .14);
  addPainted(THREE, folded, 'Folded cloth', [ // three soft folds, the cream collar on top, gold buttons and a red ribbon
    ...[0, 1, 2].map(k => ({ geometry: lobeGeometry(THREE, .4 + k, 2), color: 0x4a7cca, low: 0x28509a, at: [k * .006, -.035 + k * .038, 0], size: [.2 - k * .008, .035, .15 - k * .006] })),
    { geometry: strandGeometry(THREE, [[-.1, .065, -.06], [0, .085, -.02], [.1, .065, -.06]], [.02, .03, .02], { sides: 7 }), color: 0xfff0d8 }, ...[0, 1].map(k => ({ geometry: new THREE.IcosahedronGeometry(.014, 1), color: 0xf2c23a, at: [.02, .08, .03 + k * .05], size: [1, .5, 1] })),
    { geometry: new THREE.TorusGeometry(.085, .011, 5, 16).rotateY(Math.PI / 2), color: 0xe8504a, at: [-.09, .0, 0], size: [1, .8, 1.8] }, ...[-1, 1].map(s => ({ geometry: new THREE.TorusGeometry(.024, .009, 4, 10), color: 0xe8504a, at: [-.09, .09, s * .025], turn: [0, Math.PI / 2, s * .4] })),
  ]);
  const coatCloth = set.coat.cloth;
  let story = 0, filmAt = 0;
  const stellaHome = new THREE.Vector3(H.stella.x, 0, H.stella.z);
  const opening = {
    update(dt) {
      const before = story;
      story = film.playing ? filmAt : story + dt;
      const t = story, passed = step => before < step && t >= step;
      // The coat: in Pinocchio's hands, then Geppetto's, then up on its peg.
      if (before === 0) { pinocchio.hand.add(folded); folded.position.set(-.02, -.12, .14); }
      if (passed(S.give)) { geppetto.hand.add(folded); folded.position.set(-.02, -.12, .14); sound('heart'); }
      folded.visible = t < S.coat;
      coatCloth.scale.setScalar(Math.max(.01, smooth((t - S.coat) / .5)));
      if (passed(S.coat)) { set.coat.onTap(); sparkles.emit(coatCloth.getWorldPosition(at), { amount: 14, spread: .4, speed: .7, size: .08, life: 1.2, tint: 0xfff2a8 }); }
      if (passed(S.stella)) { stardust.burst(); sound('fairy'); sparkles.emit(at.set(H.stella.x, 1.6, H.stella.z), { amount: 24, spread: .5, speed: 1, size: .09, life: 1.6, tint: 0xfff2a8 }); }
      if (passed(S.wave)) stella.onTap();
      if (passed(S.friends)) cheer();
      const shown = smooth((t - S.stella) / .6);
      stella.root.visible = shown > .01;
      stella.root.scale.setScalar(Math.max(.01, shown));
      stella.root.position.copy(stellaHome).setY((1 - shown) * .5); // she floats down
    },
    reset() { story = 0; },
  };

  const closeUps = createCloseUps({ ready: () => !film.playing && change < 0 && back < 0 && hugClock < 0 });
  const targets = [geppettoTarget, pinocchioTarget, stellaTarget, chirpTarget, soup, ...friendTargets, ...set.targets].map(target => (HOME_CLOSE_UPS[target.id] ? closeUps.wrap(target, HOME_CLOSE_UPS[target.id]) : target));
  for (const friend of folk) friend.gaze = pinocchio.root; // everyone looks at him
  const things = [closeUps, opening, story9, stella, pinocchio, geppetto, chirp, soup, rainbowLife, stardust, ...friends, set];
  mergeColoredParts(THREE, scene); // fewer draw calls on phones
  things.push(createWorkshopShadows(ctx, { color: 0xffeccc, intensity: 1.35 }));
  const film = createHomeFilm({
    hero: pinocchio, papa: geppetto, fairy: stella, wick, bruno, folk, chirp, soup, sound, near: NEAR, layout: H, stage: next => { stage = next; }, coat: coatCloth.getWorldPosition(new THREE.Vector3()),
    at: seconds => { filmAt = seconds; },
    start() {
      sparkles.clear(); notes.clear();
      for (const thing of things) thing.reset();
      story = filmAt = 0;
      for (const thing of [opening, stella, pinocchio, geppetto]) thing.update(0);
    },
  });
  // At rest the story has happened: the coat on its peg, Stella here.
  const rest = () => { story = S.settle; opening.update(0); };
  rest();
  place(-1, 0);
  return Object.assign(template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.home,
    update(dt) {
      for (const thing of things) thing.update(dt);
      story9.pose();
      notes.update(dt);
      sparkles.update(dt);
    },
    reset() { film.reset(); sparkles.clear(); notes.clear(); for (const thing of things) thing.reset(); rest(); place(-1, 0); },
  }), { watch: film });
}
