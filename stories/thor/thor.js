import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createMjolnir } from './hammer.js';

// Thor, built once here for every scene. He follows the old Norse tales, not a film or a
// comic: a big red beard with ringed braids, a teal tunic with golden edges, a short fur
// mantle, a leather headband, his belt of strength and his iron gloves (no winged helmet,
// no red cape, no disc armour). A Universal Humanoid with his own hair, beard and clothes.
//
// Pose channels, blended 0..1 by a scene through `travel` or by a tap reaction:
//   walk, wave (left hand), windup (the hammer far back), cast (the throwing arm out),
//   reach (the right hand out for the hammer), raise (the hammer high over his head),
//   laugh (head back, beard shaking), lookUp, stretch (both arms up), pat (the right hand
//   feels for something in front of him), scratch (his head), beard (both hands in it),
//   shrug (both arms out), kneel (on his knees, head low, to look under something),
//   lie (on his back), sit (hips bent), knees (bent over an edge), curtsy (both hands hold out a skirt), drive (both hands hold the reins),
//   eat (one hand and then the other goes to his mouth, by `thor.munch` in radians), drink (a barrel at his mouth),
//   slam (the hammer down on the ground in front of him)
// `lie` and `sit` rest his hips at `thor.seat` above the floor; going from lie 1, sit 0 to
// lie 0, sit 1 he sits up while his legs stay flat. `thor.gaze` ({ yaw, pitch }) turns his head.
// Whenever his left hand is free it rests on his hip.
export const THOR_POSES = Object.freeze(['walk', 'wave', 'windup', 'cast', 'reach', 'raise', 'laugh', 'lookUp',
  'stretch', 'pat', 'scratch', 'beard', 'shrug', 'kneel', 'lie', 'sit', 'knees', 'curtsy', 'drive', 'eat', 'drink', 'slam']);
export const THOR_HEIGHT = 2.05;
/** What his taps show, in turn (a scene may pass its own list). A scene may answer the raised hammer with thunder. */
export const THOR_REACTIONS = Object.freeze(['raise', 'laugh']);
const REACTION = 2.5, SPEED = 2.2, TAU = Math.PI * 2;
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });

const HAIR = 0xc4481c, HAIR_LIGHT = 0xdd6a2c;
const LOOK = Object.freeze({
  version: 1, id: 'thor',
  body: { preset: 'muscular', height: THOR_HEIGHT, headSize: 1.22, handSize: 1.15, handPose: 'grip' },
  face: { preset: 'square', expression: 'smile', noseShape: 'button', noseSize: 1.1, eyebrowShape: 'natural', eyeSize: 1.2, eyeColor: '#2f7fb8',
    facialHair: 'mustache', facialHairColor: '#dd6a2c' },
  skin: { color: '#eebd98' }, hair: { style: 'long', color: '#c4481c' },
  clothing: { top: { style: 'long_sleeve_shirt', color: '#2b7d88', trimColor: '#e2ab3e' }, bottom: { style: 'trousers', color: '#6b4a34' },
    footwear: { style: 'boots', color: '#5a3822', trimColor: '#33221a' } },
});

/** A braid of `beads` round links hanging along -y, with a golden ring and a loose tuft. */
function addBraid(THREE, kit, parent, { hair, light, gold }, { beads = 4, size = .045, step = .062 } = {}) {
  const { mesh, round } = kit;
  for (let i = 0; i < beads; i++) {
    const r = size * (1 - i / beads * .3);
    for (const s of [-1, 1]) mesh(round, (i + (s > 0 ? 1 : 0)) % 2 ? hair : light, s * r * .4, -i * step, 0, r * .85, r * .9, r * .9, parent).rotation.z = s * .5;
  }
  const end = -beads * step + .008;
  mesh(new THREE.CylinderGeometry(size * .75, size * .75, .035, 10), gold, 0, end, 0, 1, 1, 1, parent);
  mesh(new THREE.ConeGeometry(size * .7, .085, 6).rotateX(Math.PI), light, 0, end - .055, 0, 1, 1, 1, parent);
}

function dressHead(THREE, kit, head, colors, sway) {
  const { mesh, round, box } = kit, { hair, light, gold } = colors;
  const leather = lambert(THREE, 0x6a3d22), blue = lambert(THREE, 0x58c0d8, { emissive: 0x0a2c38 });
  // The beard: whiskers up to his ears, a full rounded beard below his smile, two braids.
  for (const s of [-1, 1]) {
    mesh(round, hair, s * .138, .06, .035, .045, .1, .075, head);
    mesh(round, hair, s * .105, -.02, .075, .075, .085, .075, head);
    mesh(round, light, s * .06, -.055, .125, .07, .085, .06, head);
  }
  mesh(round, hair, 0, -.085, .105, .13, .11, .085, head);
  mesh(round, light, 0, -.115, .15, .07, .085, .05, head);
  for (const s of [-1, 1]) {
    const braid = addGroup(THREE, head, 'Beard braid', s * .055, -.165, .165);
    addBraid(THREE, kit, braid, colors, { beads: 3 });
    sway.push({ link: braid, x: -.12, z: s * .1, phase: s * .6, beard: 1 });
  }
  // Long hair down his back, and a braid in front of either ear.
  mesh(round, hair, 0, .06, -.13, .175, .2, .085, head);
  mesh(round, light, 0, -.1, -.165, .15, .15, .065, head);
  for (const s of [-1, 1]) mesh(round, hair, s * .1, -.13, -.15, .075, .15, .06, head);
  for (const s of [-1, 1]) {
    const braid = addGroup(THREE, head, 'Side braid', s * .185, .07, .08);
    addBraid(THREE, kit, braid, colors, { beads: 5, size: .036, step: .054 });
    sway.push({ link: braid, x: -.34, z: s * .14, phase: s + 2, beard: .5 });
  }
  // A leather headband with golden edges and one blue stone.
  const ring = (h, r) => new THREE.CylinderGeometry(r, r, h, 18, 1, false);
  mesh(ring(.036, 1), leather, 0, .228, -.004, .186, 1, .168, head);
  for (const y of [.208, .248]) mesh(ring(.009, 1), gold, 0, y, -.004, .189, 1, .171, head);
  mesh(box, gold, 0, .228, .168, .07, .058, .018, head).rotation.z = Math.PI / 4;
  mesh(round, blue, 0, .228, .18, .02, .02, .012, head);
}

function dressBody(THREE, kit, joint, { gold }) {
  const { mesh, round, box } = kit;
  const teal = lambert(THREE, 0x2b7d88, { side: THREE.DoubleSide }), deep = lambert(THREE, 0x1f5c66), cream = lambert(THREE, 0xf3e4c4);
  const fur = lambert(THREE, 0x8c6a4a), furLight = lambert(THREE, 0xb4926a), leather = lambert(THREE, 0x5a3420);
  const iron = lambert(THREE, 0x8e99a6), ironDark = lambert(THREE, 0x66717e), blue = lambert(THREE, 0x58c0d8, { emissive: 0x0a2c38 });
  const hips = joint('hips'), chest = joint('chest');
  const drum = (top, bottom, h, n = 16) => new THREE.CylinderGeometry(top, bottom, h, n), flat = .74;

  // The tunic's skirt with a golden hem and a zigzag of small diamonds.
  mesh(new THREE.CylinderGeometry(.235, .325, .4, 16, 1, true), teal, 0, -.12, 0, 1, 1, flat, hips);
  mesh(drum(.323, .331, .05), gold, 0, -.3, 0, 1, 1, flat, hips);
  mesh(drum(.312, .316, .018), cream, 0, -.25, 0, 1, 1, flat, hips);
  for (let i = 0; i < 16; i++) {
    const a = (i + .5) / 16 * TAU;
    const stone = mesh(box, i % 2 ? deep : cream, Math.sin(a) * .328, -.3, Math.cos(a) * .328 * flat, .026, .026, .012, hips);
    stone.rotation.set(0, a, Math.PI / 4, 'YXZ');
  }
  // The belt of strength: wide leather, golden rims and studs, a great round buckle.
  mesh(drum(.243, .247, .11), leather, 0, .1, 0, 1, 1, flat, hips);
  for (const y of [.047, .153]) mesh(drum(.251, .251, .016), gold, 0, y, 0, 1, 1, flat, hips);
  for (let i = 1; i < 10; i++) { const a = i / 10 * TAU; if (Math.cos(a) < .85) mesh(round, gold, Math.sin(a) * .248, .1, Math.cos(a) * .248 * flat, .02, .02, .014, hips); }
  const front = geometry => geometry.rotateX(Math.PI / 2);
  mesh(front(drum(.098, .098, .03, 18)), gold, 0, .1, .192, 1, 1, 1, hips);
  mesh(new THREE.TorusGeometry(.076, .012, 5, 18), leather, 0, .1, .209, 1, 1, 1, hips);
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4; mesh(new THREE.TorusGeometry(.027, .007, 4, 10), leather, Math.sin(a) * .036, .1 + Math.cos(a) * .036, .208, 1, 1, 1, hips); }
  mesh(round, blue, 0, .1, .212, .02, .02, .014, hips);

  // The front of the tunic: a golden band from his neck to the belt.
  mesh(box, gold, 0, .02, .152, .075, .3, .022, chest);
  for (let i = 0; i < 4; i++) mesh(box, i % 2 ? cream : deep, 0, -.09 + i * .072, .164, .034, .034, .012, chest).rotation.z = Math.PI / 4;
  // The fur mantle round his shoulders, open at the front, held by two round brooches.
  const gap = .75, ringOf = (r, tube) => new THREE.TorusGeometry(r, tube, 6, 18, TAU - gap * 2).rotateZ(Math.PI / 2 + gap).rotateX(Math.PI / 2);
  mesh(ringOf(.215, .078), fur, 0, .185, -.02, 1.32, 1, .9, chest);
  mesh(ringOf(.165, .06), furLight, 0, .245, -.02, 1.2, 1, .9, chest);
  const tuft = new THREE.ConeGeometry(.05, .15, 5).rotateX(Math.PI);
  for (let i = 0; i <= 18; i++) {
    const a = gap + i / 18 * (TAU - gap * 2), out = 1 + (i % 2) * .05;
    mesh(tuft, i % 2 ? furLight : fur, Math.sin(a) * .365 * out, .135 - (i % 2) * .02, -.02 + Math.cos(a) * .25 * out, 1, 1, 1, chest).rotation.set(-.35 * Math.cos(a), 0, .35 * Math.sin(a));
  }
  for (const s of [-1, 1]) {
    mesh(front(drum(.05, .056, .03, 12)), gold, s * .175, .15, .185, 1, 1, 1, chest);
    mesh(round, blue, s * .175, .15, .203, .018, .018, .012, chest);
  }
  for (const side of ['left', 'right']) {
    // Iron gloves: a flared cuff with rivets, a plate over the back of the hand and knuckles.
    const elbow = joint(`${side}Elbow`), wrist = joint(`${side}Wrist`), s = side === 'left' ? 1 : -1;
    mesh(drum(.104, .072, .15, 10), iron, 0, -.195, 0, 1, 1, .95, elbow);
    mesh(drum(.109, .109, .02, 10), gold, 0, -.125, 0, 1, 1, .95, elbow);
    mesh(drum(.078, .078, .02, 10), ironDark, 0, -.262, 0, 1, 1, .95, elbow);
    mesh(round, iron, s * .012, -.06, .004, .072, .078, .062, wrist);
    for (let i = 0; i < 4; i++) mesh(round, ironDark, s * .012, -.118, -.04 + i * .028, .05, .026, .017, wrist);
    // Boots: a fur cuff under the knee and crossed straps.
    const knee = joint(`${side}Knee`);
    mesh(drum(.118, .108, .1, 10), fur, 0, -.16, -.005, 1, 1, 1, knee);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(tuft, i % 2 ? furLight : fur, Math.sin(a) * .1, -.215, -.005 + Math.cos(a) * .1, .7, .6, .7, knee); }
    for (const [y, tilt] of [[-.29, .22], [-.29, -.22], [-.37, 0]]) mesh(new THREE.TorusGeometry(.082, .013, 4, 12).rotateX(Math.PI / 2), leather, 0, y, 0, 1, 1, 1.05, knee).rotation.z = tilt;
  }
}

/** The sound of each reaction (audio.js). */
const VOICE = Object.freeze({ laugh: 'laugh', scratch: 'hmm', shrug: 'huh', curtsy: 'curtsy', beard: 'hmm' });

/** Thor at (x, z) facing `yaw`. `hammer: false` for the scenes in which it is gone. */
export function createThor(THREE, scene, kit, { x = 0, z = 0, yaw = 0, hammer = true, reactions = THOR_REACTIONS, sound = () => {} } = {}) {
  const rig = createHumanoidCharacter(LOOK);
  const object = addGroup(THREE, scene, 'Thor', x, 0, z, yaw), body = addGroup(THREE, object, 'Thor body');
  body.add(rig.root);
  const joint = name => rig.joints.get(name), turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: 1 });
  const colors = { hair: lambert(THREE, HAIR), light: lambert(THREE, HAIR_LIGHT), gold: lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 }) };
  const sway = [];
  dressHead(THREE, kit, joint('head'), colors, sway);
  dressBody(THREE, kit, joint, colors);
  // In his fist the hammer points down and a little forward; the raised arm turns it upright.
  const grip = addGroup(THREE, joint('rightWrist'), 'Hammer grip', 0, -.075, .01);
  grip.rotation.x = 2.55;
  const mjolnir = hammer ? createMjolnir(THREE, grip, scene) : null;

  const travel = createTravel({ x, z, yaw }, THOR_POSES), mover = createTravelMover(object, { x, z, yaw }), gait = createWalkCycle({ rate: 6.8 });
  const wanted = Object.fromEntries(THOR_POSES.map(name => [name, 0])), shown = { ...wanted };
  const tap = createTapReaction({ duration: REACTION, variations: reactions.length,
    apply(t, v) { for (const name of reactions) wanted[name] = name === reactions[v] ? hold(t * REACTION, [.05, 1.7], .7) : 0; },
    rest() { for (const name of reactions) wanted[name] = 0; } });
  let time = 0, swing = 0, chuckle = 0;

  const thor = {
    id: 'thor', name: 'Thor', object, body, rig, joint, travel, hammer: mjolnir, height: THOR_HEIGHT, expression: 'smile',
    /** How high his hips rest when he lies or sits, and where his head turns (radians). */
    seat: .9, gaze: { yaw: 0, pitch: 0 },
    /** Where his hands are while he eats: left at his mouth at 0, right at pi. */
    munch: 0,
    /** A strong wind in his braids, 0..1. */
    wind: 0,
    hit: createHitBox(THREE, object, { y: THOR_HEIGHT * .55, radius: THOR_HEIGHT * .36, name: 'Thor hit area' }),
    get busy() { return tap.active || THOR_POSES.some(name => shown[name] > .03); },
    /** How strongly a pose shows now, from the scene or a reaction. */
    pose: name => Math.max(travel[name], shown[name]),
    /** Plays the next reaction and returns its name. */
    onTap() { const name = reactions[tap.trigger()]; sound(VOICE[name] ?? 'hello'); return name; },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      time += step; swing += step * 5.6; chuckle += step * 11;
      tap.update(step);
      // A second tap mid-reaction blends over instead of jumping.
      for (const name of reactions) shown[name] += Math.max(-SPEED * step, Math.min(SPEED * step, wanted[name] - shown[name]));
      const p = thor.pose, walk = p('walk'), wave = p('wave'), windup = p('windup'), cast = p('cast'), reach = p('reach'), raise = p('raise'), laugh = p('laugh');
      const stretch = p('stretch'), pat = p('pat'), scratch = p('scratch'), beard = p('beard'), shrug = p('shrug'), kneel = p('kneel'), lie = p('lie'), sit = p('sit'), knees = p('knees'), curtsy = p('curtsy'), drive = p('drive') * (1 - Math.min(1, raise + shrug + stretch + beard)), eat = p('eat'), drink = p('drink'), slam = p('slam');
      const both = stretch + beard + shrug + kneel + lie + sit + curtsy + drive + eat + drink;
      const right = Math.min(1, windup + cast + reach + raise + pat + scratch + slam + both), hip = (1 - walk) * (1 - Math.min(1, wave + windup + cast + reach * .6 + both));
      rig.reset();
      mover.update(travel);
      const breath = Math.sin(time * 1.7), shake = Math.sin(chuckle) * laugh;
      body.position.y = walkPose(turn, gait.update(step, walk), walk, { hip: .5, knee: .55, arm: .34, bob: .035, armFree: 1 - Math.max(right, wave) }) + .006 * breath * (1 - walk) + .008 * shake;
      // His body leans round his hips, so that they stay on the bed (or over his knees).
      const hipY = rig.joints.get('hips').position.y, rest = Math.min(1, lie + sit), lean = -Math.PI / 2 * lie + 1.1 * kneel;
      body.position.y += hipY + (thor.seat - hipY) * rest - .42 * kneel - hipY * Math.cos(lean);
      body.position.z = -hipY * Math.sin(lean); body.rotation.x = lean;
      turn('spine', .25 * kneel + .12 * pat - .1 * stretch); turn('chest', .3 * kneel + .2 * pat - .12 * stretch + .03 * breath * lie);
      turn('head', -.5 * kneel + .12 * beard + .1 * scratch - .15 * stretch + thor.gaze.pitch, thor.gaze.yaw, .16 * scratch - .12 * shrug);
      for (const side of ['left', 'right']) { turn(`${side}Hip`, -Math.PI / 2 * sit - 1.1 * kneel); turn(`${side}Knee`, 1.4 * knees + 1.5 * kneel); turn(`${side}Ankle`, .6 * kneel); }
      for (const [side, s] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.3 * curtsy, 0, s * .72 * curtsy); turn(`${side}Elbow`, -.3 * curtsy); turn(`${side}Hip`, -.45 * curtsy); turn(`${side}Knee`, .8 * curtsy); turn(`${side}Ankle`, -.35 * curtsy); }
      for (const [side, s] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, (-.85 + .07 * Math.sin(swing + s * .6)) * drive, 0, s * .1 * drive); turn(`${side}Elbow`, (-.55 + .08 * Math.sin(swing + s * .6)) * drive); }
      for (const [side, s] of [['left', 1], ['right', -1]]) { const up = .5 + .5 * s * Math.cos(thor.munch); turn(`${side}Shoulder`, (-.62 - .5 * up) * eat - 1.62 * drink, -s * (.5 * up * eat + .38 * drink), s * (.12 * eat + .1 * drink)); turn(`${side}Elbow`, (-.55 - 1.35 * up) * eat - .95 * drink); }
      turn('head', .07 * eat * (1 + Math.sin(thor.munch * 2)) - .3 * drink); turn('chest', .1 * eat - .12 * drink);
      turn('rightShoulder', -.8 * slam, 0, .12 * slam); turn('rightElbow', -.1 * slam); turn('spine', .42 * slam); turn('chest', .4 * slam); turn('head', -.45 * slam); for (const side of ['left', 'right']) { turn(`${side}Hip`, -.7 * slam); turn(`${side}Knee`, 1.15 * slam); turn(`${side}Ankle`, -.45 * slam); } body.position.y -= .17 * slam;
      turn('chest', .14 * curtsy); turn('head', .16 * curtsy, 0, .1 * curtsy); body.position.y -= .07 * curtsy;
      turn('chest', .02 * breath - .1 * raise - .1 * laugh + .02 * shake, -.38 * windup + .34 * cast + .12 * reach);
      turn('spine', -.05 * laugh, -.2 * windup + .16 * cast);
      turn('head', .02 * breath - .3 * p('lookUp') - .12 * raise - .28 * laugh + .03 * shake, .12 * Math.sin(time * .55) * (1 - right) * (1 - laugh) + .4 * windup - .35 * cast);
      // Arms rest a little away from his broad sides; the hammer arm is slightly bent.
      turn('leftShoulder', 0, 0, .1); turn('rightShoulder', 0, 0, -.12);
      turn('rightElbow', -.22 * (1 - right));
      turn('leftShoulder', 1.1 * hip, -.75 * hip, .95 * hip); turn('leftElbow', -1.42 * hip);
      wavePose(turn, wave, swing, { side: 'left' });
      turn('rightShoulder', -2.3 * windup - 1.5 * cast - 1.45 * reach - 2.6 * raise, 0, -.3 * windup + .04 * cast - .02 * raise);
      turn('rightElbow', -1.15 * windup - .08 * cast - .16 * reach - .1 * raise);
      turn('rightShoulder', -1.2 * pat - 2.4 * scratch, -.6 * pat, .3 * scratch); turn('rightElbow', -.8 * pat - .12 * pat * Math.sin(swing * 1.3) - 1.2 * scratch - .14 * scratch * Math.sin(swing * 1.5));
      for (const [side, s] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -2.5 * stretch - .15 * beard - .25 * shrug - 1.45 * kneel - .2 * sit * (1 - Math.min(1, stretch + (s < 0 ? pat : 0))), -s * beard, s * (.3 * stretch + 1.35 * beard + .65 * shrug));
        turn(`${side}Elbow`, -.35 * stretch - 2 * beard + .12 * beard * Math.sin(swing * 1.2 + s) - 1.25 * shrug - .75 * kneel - .5 * sit * (1 - Math.min(1, stretch + (s < 0 ? pat : 0))));
      }
      // The free arm balances the throw.
      turn('leftShoulder', -1.1 * windup + .5 * cast - .35 * reach, 0, .35 * windup + .3 * cast + .2 * reach); turn('leftElbow', -.25 * windup - .3 * cast);
      // A wide stance: weight on the back foot, then on the front one.
      const wide = Math.min(1, windup + cast);
      turn('leftHip', -.34 * wide, 0, .1 * wide); turn('leftKnee', .3 * wide);
      turn('rightHip', .22 * wide, 0, -.1 * wide); turn('rightKnee', .2 * windup);
      body.position.y -= .045 * wide;
      for (const { link, x: hang, z: side, phase, beard: loose } of sway) {
        link.rotation.x = hang + .05 * Math.sin(time * 1.5 + phase) + (.1 * Math.sin(gait.phase * 2 + phase)) * walk + .1 * shake * loose + .16 * beard * loose * Math.sin(swing * 1.2 + phase);
        link.rotation.z = side + .04 * Math.sin(time * 1.1 + phase) + .09 * Math.sin(gait.phase + phase) * walk + thor.wind * (.75 + .16 * Math.sin(swing * 1.6 + phase));
      }
      const sleepy = thor.expression === 'sleepy';
      face.update(step, { expression: laugh > .4 || raise > .6 || stretch > .6 ? 'surprised' : sleepy ? 'neutral' : thor.expression, closed: sleepy, talking: laugh > .4 || eat > .4 });
    },
    reset() {
      tap.reset(); resetTravel(travel); mover.reset(); gait.reset(); face.reset(); mjolnir?.glow(0);
      for (const name of THOR_POSES) shown[name] = 0;
      time = swing = chuckle = 0; thor.expression = 'smile'; thor.gaze.yaw = thor.gaze.pitch = thor.wind = thor.munch = 0; object.position.y = 0;
      thor.update(0);
    },
  };
  thor.update(0);
  return thor;
}
