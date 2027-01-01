import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createBreakfastFilm } from './breakfast-watch.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { BIBI, TITI, createBee, crowdBeeShape, footing } from './bee.js';
import { addBreakfastFriends } from './breakfast-friends.js';
import { bibiPose } from './camera.js';
import { hexLid, hexRing } from './hive.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPath, glide } from './path.js';
import { MOUTH, NOSE, circle, createPerson } from './people.js';
import { TAU, chance, createInstances, createPropSet, createReaction, lambert } from './props.js';
import { CUP, SUGAR, createGarden, tableGround } from './table.js';

// Scene 10, "A Sweet Breakfast": Bibi flies from the hive tree to a table as wide as a village
// square. The beekeeper lets honey run on the bread, the child takes a big bite and says thank
// you. Every tap on Bibi is the next wonder: a visit to the child's nose, bubbles with the
// memories of the whole story, and all her sisters in a dancing spiral.
const UPRIGHT = .8, FRONT = .12, H = CUP.height, SY = H + footing(1, UPRIGHT);
const CHILD = Object.freeze({ side: 3.5, far: 14.4 }), KEEPER = Object.freeze({ side: 2.75, far: 14.4 });
export const BREAKFAST_LAYOUT = Object.freeze({ stand: Object.freeze([0, SY, 0]), titi: Object.freeze([SUGAR[0], SUGAR[1] + footing(TITI.size, UPRIGHT), SUGAR[2]]), plate: Object.freeze(circle(3.42, 8.4)), jar: Object.freeze(circle(2.7, 9.9)) });
const L = BREAKFAST_LAYOUT;
/** A point in a person's own space, in the scene. */
const beside = ({ side, far }, [x, y, z]) => { const yaw = side + Math.PI, [px, , pz] = circle(side, far); return [px + Math.cos(yaw) * x + Math.sin(yaw) * z, y, pz - Math.sin(yaw) * x + Math.cos(yaw) * z]; };
/** The other way round: a point in the scene, seen by a person. */
const seenBy = ({ side, far }, [x, y, z]) => { const yaw = side + Math.PI, [px, , pz] = circle(side, far), dx = x - px, dz = z - pz; return [Math.cos(yaw) * dx - Math.sin(yaw) * dz, y, Math.sin(yaw) * dx + Math.cos(yaw) * dz]; };
export const BREAKFAST_STEPS = Object.freeze({ fly: [.1, 3.2], pour: [3.3, 7.4], run: [4.6, 6.6], grab: [6.9, 7.7], lift: [7.7, 9.1], bite: 9.5, chew: [9.5, 11.6], lower: [9.9, 11.2], thanks: [11.6, 13.4], settle: 13.9 });
const S = BREAKFAST_STEPS;
const COMES = createPath([[.8, 8.6, -20], [1, 7.8, -14], [1.2, 6.4, -8], [2.2, 4.4, -2.4], L.stand]);
/** Just before the child's nose. */
export const BOOP = Object.freeze(beside(CHILD, [0, NOSE[1] - .1, NOSE[2] + 1.05]));
const VISIT = createPath([L.stand, [.6, 4, -2.6], [-1.6, 5.6, -7], BOOP]), RETURN = createPath([BOOP, [-4.4, 5.8, -6.5], [-1.5, 4.8, -2], L.stand]);
export { tableGround };
export const BREAKFAST_POSE = bibiPose(L.stand, { orbitGround: tableGround });
export const BREAKFAST_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.2, 5.6, -4.4], angle: -.08, distance: 6.4, height: .3 }, // the tree, and two giants
    { t: 3, look: [0, 2.9, -.4], angle: .1, distance: 5.6, height: .9 }, // on the cup
    { t: 5.2, look: [-.6, 2.7, -3.4], angle: .5, distance: 6.4, height: 1.6 }, // honey runs on the bread
    { t: 8.8, look: [-2.2, 4.1, -4.4], angle: .42, distance: 6.8, height: .5 }, // a big bite
    { t: 11, look: [-1.8, 3.8, -3.6], angle: .35, distance: 6.6, height: .5 },
    { t: 13, look: [0, 2.4, -.2], angle: .13, distance: 5.4, height: .8 },
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['nose', 'memories', 'spiral']),
  nose: Object.freeze({ end: 9.2, go: [.2, 3.8], boop: [3.9, 5], back: [5.2, 8.8] }),
  memories: Object.freeze({ end: 8.6, rise: [.2, 2.4], pop: [6.4, 8.2] }),
  spiral: Object.freeze({ end: 8.4, come: [.2, 2.6], up: [1.4, 6.6], leave: [6, 8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  nose: view(9.4, { t: 2.6, look: [-1.8, 4.3, -4.6], angle: .4, distance: 6.8, height: .5 }, { t: 5.4, look: [-2, 4.5, -5], angle: .3, distance: 6.6, height: .4 }, { t: 7.6, look: [-.6, 3.2, -1], angle: .15, distance: 5.8, height: .8 }),
  memories: view(8.8, { t: 2, look: [0, 3.4, 0], angle: .3, distance: 6.1, height: .7 }, { t: 6.4, look: [0, 3.5, 0], angle: -.2, distance: 6.1, height: .6 }),
  spiral: view(8.6, { t: 2, look: [0, 3.5, 0], angle: -.2, distance: 6.1, height: .6 }, { t: 6, look: [0, 3.7, 0], angle: .3, distance: 6.1, height: .4 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window))), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), BEES = 30, PETALS = 60, MEMORIES = 7;

export function createBreakfastScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'breakfast'), ...BREAKFAST_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true }), { mesh, round, box, matte } = kit;
  setupSceneLighting(THREE, scene, { sky: 0xa8dcfa, fog: [50, 170], hemisphere: [0xffffff, 0xa8b878, 2.2], sun: { color: 0xfff0cc, intensity: 2.2, position: [5, 12, 6] } });
  const sound = createStorySound(audio), garden = createGarden(THREE, scene, kit), set = createPropSet(THREE, scene, sound); addBreakfastFriends(THREE, set, kit);
  const bibi = createBee(THREE, scene, kit, BIBI), titi = createBee(THREE, scene, kit, TITI);
  const child = createPerson(THREE, scene, kit, { name: 'Child', at: [circle(CHILD.side, CHILD.far)[0], circle(CHILD.side, CHILD.far)[2]], yaw: CHILD.side + Math.PI, skin: 0xd89a6a, shirt: 0xffd860, hair: 0x4a2c24 }), keeper = createPerson(THREE, scene, kit, { name: 'Beekeeper', at: [circle(KEEPER.side, KEEPER.far)[0], circle(KEEPER.side, KEEPER.far)[2]], yaw: KEEPER.side + Math.PI, skin: 0xe4b088, shirt: 0xf4f6fa, sleeve: 0xe4ecf4, hair: 0xd4d4dc, grown: true });

  // The plate, the bread with a middle piece that disappears, the jar and the dipper.
  const amber = new THREE.MeshLambertMaterial({ color: 0xffa81c, emissive: 0x8a4600 }), dish = addGroup(THREE, scene, 'Bread plate', ...L.plate, CHILD.side + Math.PI); mesh(new THREE.CylinderGeometry(1.75, 1.2, .2, 28), matte(0xffffff), 0, .1, 0, 1, 1, 1, dish); mesh(new THREE.TorusGeometry(1.7, .07, 5, 30).rotateX(Math.PI / 2), matte(0xff9a6a), 0, .2, 0, 1, 1, 1, dish);
  const bread = addGroup(THREE, scene, 'Honey bread'), crust = matte(0xc07a3c), crumb = matte(0xffe8bc), slice = (parent, x, z, r) => { mesh(new THREE.CylinderGeometry(r, r, .34, 14), crust, x, 0, z, 1, 1, 1, parent); mesh(new THREE.CylinderGeometry(r - .1, r - .1, .37, 14), crumb, x, 0, z, 1, 1, 1, parent); }; mesh(box, crust, 0, 0, .3, 1.9, .34, 1.3, bread); mesh(box, crumb, 0, 0, .28, 1.7, .37, 1.15, bread); slice(bread, -.66, -.42, .42); slice(bread, .66, -.42, .42);
  const piece = addGroup(THREE, bread, 'Bite of bread'); slice(piece, 0, -.5, .44); const honey = addGroup(THREE, bread, 'Honey on the bread', 0, .2, .12); mesh(round, amber, 0, 0, 0, .82, .07, .66, honey); mesh(round, amber, .5, 0, .38, .3, .06, .28, honey); mesh(round, amber, -.55, 0, .3, .26, .06, .3, honey);
  const jar = addGroup(THREE, scene, 'Honey jar', ...L.jar, KEEPER.side + Math.PI); mesh(new THREE.CylinderGeometry(1, .92, 1.75, 16), amber, 0, .92, 0, 1, 1, 1, jar); mesh(new THREE.TorusGeometry(.98, .1, 6, 20).rotateX(Math.PI / 2), matte(0xf4fbff), 0, 1.86, 0, 1, 1, 1, jar); mesh(hexLid(THREE, .56, .05), matte(0xfff6dc), 0, .95, .97, 1, 1, 1, jar); for (let i = 0; i < 3; i++) mesh(round, matte(i % 2 ? 0x5a3a24 : 0xffc62a), -.16 + i * .16, .95, 1.03, .1, .15, .05, jar); for (const s of [-1, 1]) mesh(round, matte(0xbfe4ff), s * .1, 1.15, 1.03, .1, .13, .03, jar);
  const dipper = addGroup(THREE, scene, 'Big honey dipper'), wood = matte(0xb87a44); for (let i = 0; i < 5; i++) { const r = .42 - .05 * Math.abs(i - 2); mesh(new THREE.CylinderGeometry(r, r, .12, 12), wood, 0, i * .18, 0, 1, 1, 1, dipper); mesh(new THREE.CylinderGeometry(r * .8, r * .8, .1, 12), amber, 0, i * .18 + .09, 0, 1, 1, 1, dipper); } mesh(new THREE.CylinderGeometry(.09, .09, 2.2, 7), wood, 0, 1.8, 0, 1, 1, 1, dipper); const thread = mesh(new THREE.CylinderGeometry(1, .8, 1, 8).translate(0, -.5, 0), amber, 0, 0, 0, .08, 1, .08, dipper); thread.name = 'Running honey';
  const IN_JAR = [L.jar[0], 1.75, L.jar[2]], OVER = [L.plate[0] + .3, 2.9, L.plate[2] - .1], PLATE = seenBy(CHILD, [L.plate[0], .4, L.plate[2]]), EAT = [0, MOUTH[1] - .55, MOUTH[2] + .55], KEEP = [0, 2.1, 4];

  const hits = { bibi: createHitBox(THREE, bibi.object, { radius: 1.05, y: .1, name: 'Bibi hit area' }), titi: createHitBox(THREE, titi.object, { radius: 1, name: 'Titi hit area' }), child: createHitBox(THREE, child.object, { radius: 2.6, y: 4.6, name: 'Child hit area' }), keeper: createHitBox(THREE, keeper.object, { radius: 2.6, y: 4.8, name: 'Beekeeper hit area' }), jar: createHitBox(THREE, jar, { radius: 1.4, y: 1, name: 'Jar hit area' }) };
  const taps = { nudge: createReaction(() => sound('giggle'), { duration: 1.8 }), titi: createReaction(() => sound('hello')), child: createReaction(() => sound('laugh'), { duration: 2.8 }), keeper: createReaction(() => sound('thanks'), { duration: 2.8 }), jar: createReaction(() => sound('gulp')), hives: createReaction(() => sound('buzz'), { duration: 3 }) };
  // The wonders: seven bubbles with a small thing from every place she has been, and the swarm.
  const bubbles = Array.from({ length: MEMORIES }, (_, i) => { const bubble = addGroup(THREE, scene, 'Memory bubble'), skin = mesh(new THREE.IcosahedronGeometry(.62, 3), new THREE.MeshLambertMaterial({ color: [0xffd0e4, 0xd0f0ff, 0xfff0c0, 0xe0d4ff][i % 4], emissive: 0x404860, transparent: true, opacity: .28, depthWrite: false }), 0, 0, 0, 1, 1, 1, bubble), toy = addGroup(THREE, bubble, 'Memory'), at = (look, x, y, z, a, b = a, c = a) => mesh(round, look, x, y, z, a, b, c, toy); skin.name = 'Bubble skin'; skin.renderOrder = 2;
    if (i === 0) { for (let n = 0; n < 8; n++) at(matte(0xff9a3c), Math.sin(n / 8 * TAU) * .32, Math.cos(n / 8 * TAU) * .32, 0, .08); at(matte(0xffdc3c), 0, 0, 0, .24, .24, .16); } // the morning sun
    else if (i === 1) { for (let n = 0; n < 6; n++) at(matte(0xff7ab4), Math.sin(n / 6 * TAU) * .24, Math.cos(n / 6 * TAU) * .24, 0, .15, .15, .07); at(matte(0xffd23c), 0, 0, .05, .13, .13, .08); } // a flower
    else if (i === 2) { at(matte(0xf0384c), 0, -.03, 0, .31, .28, .31); mesh(new THREE.CylinderGeometry(.025, .03, .2, 5), matte(0x7a5038), 0, .3, 0, 1, 1, 1, toy); at(matte(0x5cb04a), .13, .34, 0, .14, .05, .08); } // an apple
    else if (i === 3) for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.17, .05, 6, 18), matte(0xffc62a), 0, s * .17, 0, 1, 1, 1, toy); // the dance
    else if (i === 4) { for (const [x, r] of [[-.2, .16], [0, .22], [.21, .17]]) at(matte(0xf4f8ff), x, .12, 0, r); for (const x of [-.18, .02, .2]) at(matte(0x5ab0ff), x, -.22 - .06 * Math.sin(x * 20), 0, .05, .09, .05); } // the rain
    else if (i === 5) { mesh(hexRing(THREE, .38, .22), matte(0xf0b45c), 0, 0, -.1, 1, 1, 1, toy); mesh(hexLid(THREE, .32, .06), matte(0xffa81c), 0, 0, 0, 1, 1, 1, toy); } // a room full of honey
    else { mesh(new THREE.CylinderGeometry(.24, .22, .42, 12), matte(0xffb52e), 0, -.05, 0, 1, 1, 1, toy); mesh(new THREE.CylinderGeometry(.22, .26, .12, 12), matte(0xff7ab4), 0, .22, 0, 1, 1, 1, toy); } // a jar
    return { bubble, toy, i }; });
  const swarm = createInstances(THREE, scene, 'Dancing swarm', crowdBeeShape(THREE), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), BEES), petals = createInstances(THREE, scene, 'Petal rain', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), PETALS); for (let i = 0; i < PETALS; i++) petals.color(i, [0xff9cc4, 0xffffff, 0xffd86a, 0xc8a8ff][i % 4]);
  const sparkles = createSparkles(THREE, scene, { count: 80 }), spot = { x: 0, y: 0, z: 0 }, sparkle = ([x, y, z], tint, amount = 14) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1.4, tint }); };

  let heading = 0, next = 0, now = WONDERS.order[0], joy = 0, turn = 0, laugh = 0;
  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createBreakfastFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  const still = Object.freeze({ rear: UPRIGHT, flap: 0, walk: 0, sleep: 0, open: 0, wave: 0, cheer: 0, bow: 0, pitch: 0, roll: 0, look: 0, nod: 0 });
  function calm() { joy = turn = laugh = 0; heading = FRONT; Object.assign(bibi, still); bibi.object.position.set(...L.stand); for (const { bubble } of bubbles) bubble.visible = false; swarm.mesh.visible = petals.mesh.visible = false; }
  /** The bread: `lift` from the plate (0) to the mouth (1), `down` to where the child holds it, `run` of honey. */
  function serve({ pour = 0, run = 1, grab = 1, lift = 1, down = 1, bitten = true }, time) {
    const at = mix(IN_JAR, OVER, pour); at[1] += 1.6 * Math.sin(Math.PI * pour) * (1 - pour); dipper.position.set(...at); const flows = pour > .97 && run > .001 && run < .999; thread.visible = flows; thread.scale.y = Math.max(.01, at[1] - .7); thread.scale.x = thread.scale.z = .09 + .015 * Math.sin(time * 6);
    const held = mix(mix(PLATE, EAT, smooth(lift)), KEEP, smooth(down)); held[1] += .05 * Math.sin(time * 1.2) * lift; bread.position.set(...beside(CHILD, held)); bread.rotation.set(1.05 * smooth(lift), CHILD.side + Math.PI, 0, 'YXZ'); piece.visible = !bitten; honey.scale.set(Math.max(.001, run), Math.max(.001, run), Math.max(.001, run)); const k = smooth(grab); child.hands = [-1, 1].map(s => mix([s * 1.7, .42, 4], [held[0] + s * 1.15, held[1] - .05, held[2] + .15], k));
    keeper.hands = [[-1.7, .42, 3.7], seenBy(KEEPER, [at[0], at[1] + 2.3, at[2]])];
  }
  function settled() { calm(); Object.assign(titi, still); }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { taps.nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t, dt) {
    const u = glide(span(t, S.fly)), wanted = u < .94 ? COMES.yaw(u) : t < S.thanks[0] ? 2.6 : FRONT; heading = t < .05 ? wanted : turnToward(heading, wanted, dt, 4.6); bibi.object.position.set(...COMES.at(u)); const thanks = hold(t, S.thanks, .5);
    Object.assign(bibi, still, { rear: .2 + (UPRIGHT - .2) * smooth(part(t, [S.fly[1] - .7, S.fly[1]])), flap: 1 - smooth(span(t, [S.fly[1], S.fly[1] + .4])), cheer: Math.max(thanks, hold(t, [S.bite, S.bite + 1.2], .4)) });
    Object.assign(titi, still, { wave: hold(t, [1.6, 3.4], .5), cheer: Math.max(thanks, hold(t, [S.bite, S.bite + 1.2], .4)) });
    serve({ pour: smooth(part(t, [S.pour[0], S.run[0]])) * (1 - smooth(part(t, [S.run[1] + .1, S.pour[1]]))), run: smooth(part(t, S.run)), grab: part(t, S.grab), lift: part(t, S.lift), down: part(t, S.lower), bitten: t >= S.bite }, t);
    const near = hold(t, [S.pour[0], S.lift[0]], .7); Object.assign(child, { look: .3 * near, nod: .2 * near, open: hold(t, [S.lift[1] - .5, S.bite], .25), chew: hold(t, S.chew, .3), joy: hold(t, [S.bite, S.settle - .3], .3) }); Object.assign(keeper, { look: -.35 * near - .3 * hold(t, [S.lift[0], S.thanks[0]], .6), nod: .22 * near, joy: hold(t, [S.bite + .6, S.settle - .3], .3) }); joy = .6 * thanks;
    if (passed(.2)) sound('takeoff'); if (passed(S.fly[1])) { sound('land'); sparkle(L.stand, 0xffe07a); } if (passed(S.run[0])) sound('spread'); if (passed(S.bite)) { sound('crunch'); sparkle(beside(CHILD, EAT), 0xffd860, 20); } if (passed(S.thanks[0])) sound('thanks');
  }

  function work(n, dt) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'nose') {
      // Up to the giant's nose: boop! And home again.
      const go = part(n, I.go), back = part(n, I.back), path = back > 0 ? RETURN : VISIT, u = smooth(back > 0 ? back : go), moving = n < I.go[1] - .2 || (back > .02 && back < .93); bibi.object.position.set(...path.at(u)); heading = turnToward(heading, back > .93 ? FRONT : moving ? path.yaw(Math.min(.98, Math.max(.02, u))) : CHILD.side, dt, 4.6);
      bibi.rear = UPRIGHT - .5 * hold(n, [I.go[0], I.back[1] - .5], .7); bibi.flap = hold(n, [I.go[0] - .1, I.back[1] - .2], .5); const boop = hold(n, I.boop, .3); bibi.object.position.y += .12 * Math.sin(n * 3) * hold(n, [I.go[0], I.back[1] - .6], .8); bibi.wave = boop; laugh = hold(n, [I.boop[0], I.back[0] + 1.6], .4); joy = .5 * hold(n, [I.boop[0], 7], .5);
      if (wonder.passed(I.go[0])) sound('soar'); if (wonder.passed(I.boop[0])) { sound('boop'); sparkle(BOOP, 0xff9ac8, 24); } if (wonder.passed(I.boop[0] + .5)) sound('laugh'); if (wonder.passed(I.back[1])) sound('land');
    } else if (now === 'memories') {
      // Bubbles rise from the cup; in each one is a thing from her journey.
      const ride = hold(n, [1, I.pop[1] - .6], .8); for (const { bubble, toy, i } of bubbles) { const k = smooth(part(n, [I.rise[0] + i * .16, I.rise[0] + 1 + i * .16])), gone = part(n, [I.pop[0] + i * .2, I.pop[0] + .22 + i * .2]), a = i / MEMORIES * TAU + n * .55; bubble.visible = k > .001 && gone < 1; bubble.position.set(Math.sin(a) * 2.15 * k, H + .3 + (SY + .95 - H + .4 * Math.sin(a * 2)) * k, Math.cos(a) * 2.15 * k); bubble.scale.setScalar(Math.max(.001, k * (1 + .5 * gone) * (gone > .7 ? (1 - gone) / .3 : 1))); toy.rotation.y = n * .55 + i; if (wonder.passed(I.pop[0] + i * .2)) { sound('pop'); sparkle(bubble.position.toArray(), [0xff9cc4, 0xffe07a, 0xa8e0ff][i % 3], 9); } }
      bibi.object.position.y = SY + .5 * ride + .1 * ride * Math.sin(n * 2.4); bibi.flap = hold(n, [.9, I.pop[1] - .7], .5); bibi.cheer = ride; turn = TAU * smooth(part(n, [1.4, 6.6])); joy = .5 * ride; if (wonder.passed(I.rise[0])) sound('memories');
    } else {
      // Her sisters come from the tree and dance round her in a double spiral, in a rain of petals.
      const out = smooth(part(n, I.leave)), up = hold(n, I.up, 1); swarm.mesh.visible = petals.mesh.visible = true;
      for (let i = 0; i < BEES; i++) { const u = (i + .5) / BEES, late = u * .8, k = smooth(part(n, [I.come[0] + late, I.come[1] - .8 + late])), a = (i % 2) * Math.PI + u * 5 + n * 1.2, r = 1.75 + .35 * Math.sin(u * 9 + n), home = [1 + 3 * chance(i), 7, -34], there = [Math.sin(a) * r, SY - .7 + 3.6 * u + .1 * Math.sin(n * 5 + i), Math.cos(a) * r], at = mix(mix(home, there, k), [Math.sin(a) * 16, 11, Math.cos(a) * 16], out); at[1] += 2.5 * Math.sin(Math.PI * k); swarm.put(i, at, Math.max(.001, .5 * Math.min(1, k * 4) * (1 - out)), [-Math.PI / 2, a + Math.PI * 1.5, 0]); }
      for (let i = 0; i < PETALS; i++) { const u = part(n, [1.8 + 2.2 * chance(i), 4.8 + 2.2 * chance(i)]), a = i * 2.39996 + u, r = 1.2 + 6 * Math.sqrt(chance(i + 90)); petals.put(i, [Math.sin(a) * r, 8.5 * (1 - u) + .05, Math.cos(a) * r], [.2, .05, .14].map(size => Math.max(.001, size * Math.min(1, u * 8) * (1 - smooth(part(n, [7.4, 8.2]))))), [u * 5 + i, i, u * 4]); }
      bibi.object.position.y = SY + 1.1 * up; bibi.flap = hold(n, [I.up[0] - .1, I.up[1] - .2], .5); bibi.cheer = up; turn = -TAU * smooth(part(n, [1.6, 6.4])); joy = .7 * up; if (wonder.passed(I.come[0])) sound('helix'); if (wonder.passed(I.leave[0])) { sound('cheer'); sparkle([0, SY + 1.6, 0], 0xffe07a, 28); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), nudged = taps.nudge.step(step), cheerful = taps.titi.step(step), tickled = taps.child.step(step), pleased = taps.keeper.step(step), shaken = taps.jar.step(step), called = taps.hives.step(step);
    if (film.playing) opening(t, step);
    else {
      const n = wonder.update(step); if (wonder.active) work(n, step); else if (n >= 0) calm();
      const fun = Math.max(tickled, laugh); serve({}, t); Object.assign(child, { open: .8 * fun * (.75 + .25 * Math.sin(t * 9)), joy: Math.max(fun, joy), chew: 0, look: .12 * Math.sin(t * .4) * (1 - fun), nod: -.12 * fun, lean: -.05 * fun }); Object.assign(keeper, { look: .15 * Math.sin(t * .35 + 1) * (1 - pleased), nod: .18 * pleased * Math.sin(t * 2.4), joy: Math.max(pleased, joy, laugh), open: .4 * pleased, lean: 0 }); keeper.hands[0] = mix(keeper.hands[0], [-2.6, 4.6 + .35 * Math.sin(t * 5), 2.6], smooth(pleased));
      titi.cheer = Math.max(cheerful, .8 * joy); titi.flap = cheerful;
    }
    passed = () => false;
    bibi.object.rotation.y = heading + turn; const told = bibi.look; bibi.look += .3 * nudged * Math.sin(t * 5);
    jar.position.y = .4 * shaken * Math.sin(t * 3.4) ** 2; jar.rotation.z = .07 * shaken * Math.sin(t * 3.4); garden.swing(called, t);
    titi.object.position.set(L.titi[0], L.titi[1] + .5 * Math.max(cheerful, .6 * joy) * Math.sin(t * 3.2) ** 2, L.titi[2]); titi.object.rotation.y = .7 + .3 * cheerful * Math.sin(t * 2);
    for (const thing of [garden, child, keeper, bibi, titi, sparkles]) thing.update(step);
    bibi.look = told; set.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [wonder, garden, child, keeper, bibi, titi, set, ...Object.values(taps)]) thing.reset();
    sparkles.clear(); next = heading = 0; now = WONDERS.order[0]; calm(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.breakfast, tapTargets: [
    { id: 'bibi', object: bibi.object, hit: hits.bibi, cinematic: story.cinematic, onTap: story.onTap },
    { id: 'titi', object: titi.object, hit: hits.titi, onTap: taps.titi.onTap }, { id: 'child', object: child.object, hit: hits.child, onTap: taps.child.onTap }, { id: 'keeper', object: keeper.object, hit: hits.keeper, onTap: taps.keeper.onTap }, { id: 'jar', object: jar, hit: hits.jar, onTap: taps.jar.onTap }, { id: 'hives', object: garden.hives, onTap: taps.hives.onTap },
    ...set.targets,
  ].map(toTapTarget) }), watch: film };
}
