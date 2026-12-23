import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { childrenView, createChild, createWorker } from './cast.js';
import { CLINIC, clinicGround, createClinic } from './clinic.js';
import { metadata } from './metadata.js';
import { addSky } from './sky.js';
import { createTeddy, createWagon, heartGeometry } from './teddy.js';
import { createVehicle } from './vehicles.js';

// Scene 2, "The Doctor": a sunny morning in the children's hospital, seen from
// outside and then through its open front. The boy pushes Teddy
// in on a red wagon, the girl comes along behind. The doctor bends down to say hello,
// carries Teddy to the bed, listens to his heart (a big heart beats above them) and puts
// a star bandage on his tummy; Teddy feels better and everybody cheers. Every
// tap on the doctor is the next check-up: a torch to look into Teddy's mouth, a little
// hammer for his knee, a toy syringe (and a plaster), and the stethoscope again.
export const DOCTOR_LAYOUT = Object.freeze({
  eyes: Object.freeze({ eye: Object.freeze([-1.2, 1.35, 2.4]), look: Object.freeze([1.2, 1.5, .1]) }), // what the children see
  hero: Object.freeze({ x: .45, z: -.35, yaw: .6 }), listen: 1.05, // beside the bed; the heading toward Teddy
  greet: Object.freeze([.1, 1.1]), start: Object.freeze([4, 1.7]),
  teddy: Object.freeze({ x: 1.5, y: CLINIC.bed.height + .01, z: .05, yaw: -.1 }),
  wagon: Object.freeze([[-8.4, .85], [-1.5, 1.05]]),
  boy: Object.freeze({ x: -2.75, z: 1.05, yaw: 1.2 }), girl: Object.freeze({ x: -1.7, z: -.65, yaw: 1.1 }),
  nurse: Object.freeze({ x: 4.6, z: -3, yaw: -.35 }),
});
const L = DOCTOR_LAYOUT;
export const DOCTOR_STEPS = Object.freeze({ bell: .2, roll: [.9, 3.3], girl: [1.2, 4.1], come: [1.5, 3.1], hello: [1.3, 2.6], lean: [3.1, 4.6],
  lift: [4.4, 5.1], carry: [5.1, 6.3], place: [6.2, 6.9], listen: [7.1, 9.5], heart: [7.7, 9.6], star: [10.1, 10.7], cheer: [10.8, 12.8], settle: 13.4 });
const S = DOCTOR_STEPS;
export const doctorGround = clinicGround;
export const DOCTOR_POSE = Object.freeze({ position: [.9, 3.2, 9], target: [.3, 1.8, 0], turnLimit: .7 });
export const DOCTOR_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 4.9, 4.6], angle: .14, distance: 15, height: .6 }, // the hospital from outside
    { t: 2.2, look: [-4.6, 1.2, .9], angle: .6, distance: 6.4, height: 1.1 }, // Teddy comes in at the door
    { t: 3.2, look: [-2.2, 1.1, 1], angle: .35, distance: 6, height: 1 },
    { t: 4.4, look: [-.8, 1.35, 1], angle: .2, distance: 5.2, height: .7 }, // hello, Teddy
    { t: 6.5, look: [.8, 1.5, .1], angle: .05, distance: 5.8, height: .8 },
    { t: 8.3, look: [1.1, 1.75, 0], angle: -.12, distance: 4.8, height: .4 }, // thump, thump
    { t: 10.4, look: [1.3, 1.45, .1], angle: -.2, distance: 4.2, height: .4 }, // the star
    { t: 12, look: [.1, 1.45, .1], angle: .05, distance: 6.6, height: .9 },
  ],
});
export const CHECKUP = Object.freeze({ listen: [.2, 3.6], heart: [.8, 3.9], glad: [3.2, 4.6], end: 5.4 });
export const CHECKUP_CINEMATIC = Object.freeze({ duration: 5.6, fromPose: true, absolute: true,
  keys: [{ t: 1.2, look: [1.1, 1.75, 0], angle: -.12, distance: 5, height: .5 }, { t: 3.9, look: [1.1, 1.7, 0], angle: .1, distance: 5, height: .6 }] });
// The three check-ups with something in his right hand: he steps in front of Teddy (`stand`),
// reaches out (`aim`: see `reach` in people.js, fitted so the tool's tip meets its spot) and steps back.
export const EXAM = Object.freeze({ stand: Object.freeze([.42, .75]), go: [0, 1], reach: [.9, 4.1], act: [1.7, 3.8], glad: [4.2, 5.4], back: [4.7, 5.7], end: 6.2,
  order: Object.freeze(['torch', 'hammer', 'syringe', 'listen']),
  tools: Object.freeze({
    torch: Object.freeze({ yaw: 2.18, aim: [-.93, .02, -1.06, -.25], lean: .21 }), hammer: Object.freeze({ yaw: 2.26, aim: [-.26, .03, -1.26, 0], lean: .02 }), syringe: Object.freeze({ yaw: 2.62, aim: [-.28, .06, -1.57, -.13], lean: .02 }),
  }) });
const exam = (look, distance) => Object.freeze({ duration: 6.4, fromPose: true, absolute: true, keys: [{ t: 1.4, look, angle: .72, distance, height: .5 }, { t: 4.2, look, angle: .6, distance: distance + .1, height: .5 }, { t: 5.3, look: [.9, 1.6, .2], angle: .3, distance: 5.6, height: .8 }] });
export const EXAM_CINEMATICS = Object.freeze({ torch: exam([1.1, 1.75, .4], 3.9), hammer: exam([1.05, 1.45, .5], 3.9), syringe: exam([.95, 1.6, .35], 3.9), listen: CHECKUP_CINEMATIC });

const lerp = (a, b, k) => a + (b - a) * k;
const lerpAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
/** Lub-dub: two quick swells in each beat. */
const beat = phase => { const u = phase % 1; return Math.exp(-(((u - .12) / .07) ** 2)) + .7 * Math.exp(-(((u - .36) / .08) ** 2)); };

export function createDoctorScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'doctor'), ...DOCTOR_POSE, renderScene: scene, intro: DOCTOR_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xd8f0fa, fog: [34, 95], fogColor: 0xe6f4f4, hemisphere: [0xffffff, 0xb8b0a0, 2.3], sun: { color: 0xfff2d8, intensity: 1.9, position: [-5, 9, 8] } });
  const sky = addSky(THREE, scene, { top: 0x7cc4f0, horizon: 0xe4f6fc, sun: { direction: [-.8, .5, -.4], color: 0xfff2b0, size: 4 } });
  const sound = createStorySound(audio), clinic = createClinic(THREE, scene, kit, { sound });
  const hero = createWorker(THREE, scene, kit, 'doctor', { ...L.hero, sound }), nurse = createWorker(THREE, scene, kit, 'nurse', { ...L.nurse, sound });
  const boy = createChild(THREE, scene, kit, 'boy', { ...L.boy, hat: 'doctor', copies: 'cheer', sound }), girl = createChild(THREE, scene, kit, 'girl', { ...L.girl, hat: 'doctor', copies: 'listen', sound });
  const teddy = createTeddy(THREE, scene, kit, { ...L.teddy, sound }), [from, stop] = L.wagon, wagon = createWagon(THREE, scene, kit, { x: stop[0], z: stop[1] });
  const ambulance = createVehicle(THREE, scene, kit, 'ambulance', { x: CLINIC.ambulance[0], z: CLINIC.ambulance[1], yaw: .5, sound, cue: 'siren' });
  const sparkles = createSparkles(THREE, scene, { count: 40 }), crowd = [boy, girl, nurse];
  const heart = kit.mesh(heartGeometry(THREE, .72), new THREE.MeshLambertMaterial({ color: 0xf0506a, emissive: 0x801a30, flatShading: true }), L.teddy.x - .15, 2.75, L.teddy.z, 1, 1, 1);
  heart.name = 'Beating heart';
  // The stethoscope's tube: beads on a hanging curve from the doctor's neck to the drum in his hand.
  const beads = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.026, 0), kit.matte(0x34404e), 26);
  beads.name = 'Stethoscope tube'; beads.frustumCulled = false; scene.add(beads);
  const neck = new THREE.Vector3(), drum = new THREE.Vector3(), spot = { x: 0, y: 0, z: 0 }, matrix = new THREE.Matrix4();

  const toBed = createPathMover([[...L.greet.slice(0, 1), 0, L.greet[1]], [-.15, 0, .3], [L.hero.x, 0, L.hero.z]]), girlWay = createPathMover([[-10.6, 0, .8], [-4, 0, .75], [L.girl.x, 0, L.girl.z]]);
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy || reducedMotion(),
    onSettle() { for (const one of [hero, ...crowd]) resetTravel(one.travel); teddy.poorly = teddy.glad = 0; teddy.bandage = 1; } });
  const checkup = createActionClock(CHECKUP.end, { onEnd() { resetTravel(hero.travel); girl.travel.cheer = boy.travel.cheer = 0; teddy.glad = 0; glow = 0; } });
  const examining = createActionClock(EXAM.end, { onEnd() { resetTravel(hero.travel); hero.gear.holding = null; hero.gear.tools.syringe.object.userData.press(0); girl.travel.cheer = boy.travel.cheer = nurse.travel.clap = 0; teddy.glad = teddy.open = teddy.kick = 0; } });
  const walkTo = createPathMover([[L.hero.x, 0, L.hero.z], [.12, 0, .2], [EXAM.stand[0], 0, EXAM.stand[1]]]);
  // Unlike the other scenes, every tap here tells the story: the check-ups take turns.
  const ready = () => clock.settled && !checkup.active && !examining.active && !hero.busy;
  let turnOf = 0, tool = 'torch';
  const story = {
    cinematic: () => (ready() ? EXAM_CINEMATICS[EXAM.order[turnOf]] : null),
    onTap() {
      sound('hello');
      if (!ready()) return;
      const next = EXAM.order[turnOf]; turnOf = (turnOf + 1) % EXAM.order.length;
      if (next === 'listen') checkup.start(); else { tool = next; hero.gear.holding = tool; hero.aim = [...EXAM.tools[tool].aim]; teddy.sticker = tool === 'syringe' ? 0 : teddy.sticker; examining.start(); }
    },
    reset() { turnOf = 0; tool = 'torch'; },
  };
  let heading = 0, pulse = 0, glow = 0;
  const sparkle = (x, y, z, tint) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount: 12, spread: .9, tint }); };

  function opening(t, step) {
    const T = hero.travel, moving = window => hold(t, [window[0], window[1] - .25], .2);
    if (clock.passed(S.bell)) sound('doorbell');
    if (clock.passed(S.roll[0] + .4)) sound('wheels');
    if (clock.passed(S.hello[0]) || clock.passed(S.lean[0] + .3)) sound('hello');
    // The wagon with Teddy, the boy behind it, the girl after them.
    const rolled = smooth(span(t, S.roll)), wx = lerp(from[0], stop[0], rolled), wz = lerp(from[1], stop[1], rolled);
    wagon.object.position.set(wx, 0, wz); wagon.roll(wx - stop[0]);
    const pushing = 1 - smooth(span(t, [S.roll[1], S.roll[1] + .6]));
    Object.assign(boy.travel, { weight: 1, x: wx + L.boy.x - stop[0], z: wz, yaw: lerpAngle(L.boy.yaw, Math.PI / 2, pushing), walk: moving(S.roll), carry: .75 * pushing });
    const way = girlWay.progress(smooth(span(t, S.girl)));
    Object.assign(girl.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: lerpAngle(way.yaw, L.girl.yaw, smooth(span(t, [S.girl[1] - .4, S.girl[1] + .2]))), walk: moving(S.girl) });

    // The doctor.
    let x, z, want;
    if (t < S.carry[0]) {
      const k = smooth(span(t, S.come)); x = lerp(L.start[0], L.greet[0], k); z = lerp(L.start[1], L.greet[1], k); want = t < S.come[0] ? -1.2 : -Math.PI / 2;
    } else {
      const p = toBed.progress(smooth(span(t, S.carry))); [x, , z] = p.position; want = t < S.carry[1] - .4 ? p.yaw : t < S.cheer[0] ? L.listen : L.hero.yaw;
    }
    heading = t < .05 ? -1.2 : turnToward(heading, want, step, 4.5);
    const lifted = smooth(span(t, S.lift)), placed = smooth(span(t, S.place));
    Object.assign(T, { weight: 1, x, z, yaw: heading, walk: Math.max(moving(S.come), moving(S.carry)), wave: hold(t, S.hello, .7),
      lean: Math.max(hold(t, S.lean, .7), .6 * hold(t, [S.star[0] - .4, S.star[1]], .4)), carry: smooth(span(t, [S.lift[0] - .3, S.lift[1]])) * (1 - placed),
      listen: Math.max(hold(t, S.listen, .6), .9 * hold(t, [S.star[0] - .35, S.star[1]], .4)), cheer: hold(t, [S.cheer[0] + .1, S.cheer[1] - .4], .7) });
    // Teddy: in the wagon, in the doctor's arms, on the bed.
    const arms = [x + Math.sin(heading) * .56, .62, z + Math.cos(heading) * .56], p = teddy.object.position;
    if (placed <= 0) { p.set(lerp(wx, arms[0], lifted), lerp(wagon.bed, arms[1], lifted) + .25 * Math.sin(Math.PI * lifted), lerp(wz, arms[2], lifted)); teddy.object.rotation.y = lerpAngle(.9, heading, lifted); }
    else { p.set(lerp(arms[0], L.teddy.x, placed), lerp(arms[1], L.teddy.y, placed) + .3 * Math.sin(Math.PI * placed), lerp(arms[2], L.teddy.z, placed)); teddy.object.rotation.y = lerpAngle(heading, L.teddy.yaw, placed); }
    teddy.poorly = 1 - smooth(span(t, [S.star[0] + .2, S.star[1] + .3])); teddy.bandage = smooth(span(t, S.star)); teddy.glad = hold(t, S.cheer, .5);
    if (clock.passed(S.lift[0]) || clock.passed(S.place[0] + .5)) sound('teddy');
    if (clock.passed(S.heart[0])) sound('heartbeat');
    if (clock.passed(S.star[0] + .3)) { sound('sticker'); sparkle(L.teddy.x, 1.5, L.teddy.z + .4, 0xffd24a); }
    if (clock.passed(S.cheer[0])) sound('cheer');
    glow = hold(t, S.heart, .5);
    boy.travel.cheer = girl.travel.cheer = hold(t, [S.cheer[0], S.cheer[1] - .3], .7); nurse.travel.clap = hold(t, [S.cheer[0], S.cheer[1] - .3], .7);
  }

  /** A check-up with the torch, the hammer or the syringe, `n` seconds in. */
  function examine(n) {
    const { yaw, aim, lean } = EXAM.tools[tool], E = EXAM, there = smooth(span(n, E.go)), back = smooth(span(n, E.back)), [x, , z] = walkTo.progress(there * (1 - back)).position;
    const reach = hold(n, E.reach, .7), acting = smooth(span(n, E.act));
    Object.assign(hero.travel, { weight: 1, x, z, yaw: lerpAngle(L.hero.yaw, yaw, there * (1 - back)), walk: Math.max(hold(n, [E.go[0], E.go[1] - .2], .2), hold(n, [E.back[0], E.back[1] - .2], .2)), reach, lean: lean * reach });
    hero.aim = [...aim];
    if (tool === 'torch') { // "Say aah": the mouth opens and the light moves a little from side to side
      teddy.open = hold(n, [E.act[0], E.act[1] - .3], .4); hero.aim[1] += .05 * Math.sin((n - E.act[0]) * 4) * hold(n, E.act, .3);
      if (examining.passed(E.reach[0] + .4)) sound('click');
      if (examining.passed(E.act[0] + .2)) sound('aah');
    } else if (tool === 'hammer') { // tock, tock: each tap makes the foot swing up
      const taps = [2.1, 3]; let touch = 0, kick = 0;
      for (const at of taps) { touch += smooth(1 - Math.abs(n - at) / .24); kick += hold(n, [at, at + .3], .3); if (examining.passed(at)) sound('tock'); }
      hero.aim[2] -= .5 * hold(n, [1.4, 3.4], .4) * (1 - touch); // raised between the taps, so the leg swings freely
      teddy.kick = Math.min(1, kick);
    } else { // a tiny pinch: the medicine goes in, then a pink star plaster
      hero.gear.tools.syringe.object.userData.press(acting); teddy.sticker = smooth(span(n, [E.glad[0], E.glad[0] + .4]));
      if (examining.passed(E.act[0])) sound('pop');
      if (examining.passed(E.glad[0] + .1)) sound('sticker');
    }
    teddy.glad = hold(n, E.glad, .5); boy.travel.cheer = girl.travel.cheer = hold(n, [E.glad[0], E.glad[1] - .2], .7); nurse.travel.clap = hold(n, [E.glad[0], E.glad[1] - .2], .7);
    if (examining.passed(E.glad[0])) { sound('giggle'); sparkle(L.teddy.x, 2.3, L.teddy.z, 0xffd24a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else {
      wagon.object.position.set(stop[0], 0, stop[1]); wagon.roll(0);
      teddy.object.position.set(L.teddy.x, L.teddy.y, L.teddy.z); teddy.object.rotation.y = L.teddy.yaw;
      const m = examining.update(step); if (examining.active) examine(m);
      const n = checkup.update(step);
      if (checkup.active) {
        const listen = hold(n, CHECKUP.listen, .7);
        Object.assign(hero.travel, { weight: 1, x: L.hero.x, z: L.hero.z, yaw: lerpAngle(L.hero.yaw, L.listen, listen), listen });
        glow = hold(n, CHECKUP.heart, .5); teddy.glad = hold(n, CHECKUP.glad, .5); boy.travel.cheer = girl.travel.cheer = hold(n, [CHECKUP.glad[0], CHECKUP.glad[1] - .2], .7);
        if (checkup.passed(CHECKUP.heart[0]) || checkup.passed(CHECKUP.heart[0] + 1.6)) sound('heartbeat');
        if (checkup.passed(CHECKUP.glad[0])) { sound('giggle'); sparkle(L.teddy.x, 2.4, L.teddy.z, 0xff8aa8); }
      }
    }
    for (const thing of [hero, ...crowd, teddy, ambulance, sky, ...Object.values(clinic)]) thing.update(step);
    pulse += step * 1.05;
    heart.visible = glow > .02; heart.scale.setScalar(Math.max(.01, glow * (.9 + .24 * beat(pulse)))); heart.position.y = 2.75 + .04 * Math.sin(pulse * 3);
    beads.visible = hero.gear.drum.visible;
    if (beads.visible) {
      hero.joint('chest').updateWorldMatrix(true, true);
      neck.set(0, .16, .17); hero.joint('chest').localToWorld(neck); hero.gear.drum.getWorldPosition(drum);
      for (let i = 0; i < beads.count; i++) { const u = i / (beads.count - 1); beads.setMatrixAt(i, matrix.makeTranslation(lerp(neck.x, drum.x, u), lerp(neck.y, drum.y, u) - .9 * u * (1 - u), lerp(neck.z, drum.z, u))); }
      beads.instanceMatrix.needsUpdate = true;
    }
    sparkles.update(step);
  }
  function reset() {
    for (const thing of [clock, checkup, examining, story, hero, ...crowd, teddy, ambulance, sky, ...Object.values(clinic)]) thing.reset();
    sparkles.clear(); heading = -1.2; pulse = glow = 0;
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childrenView([girl, boy], L.eyes), ...template.complete({ update, reset, music: MUSIC.doctor, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap },
    ...[teddy, girl, boy, nurse, ambulance, ...Object.values(clinic)].map(targetOf),
  ].map(toTapTarget) }) };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
