import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth, span } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { costumeOf } from './costumes.js';
import { around, place } from './layout.js';

// The ABC Land cast, the same three friends in every scene (user, 2026-12-16): a
// little kid (the main and largest figure), a round robot on one wheel and a small
// three-eyed alien. These are their plain bodies and behaviour; the scene's theme
// dresses them (costumes.js). All original designs, without names.
// Where they stand in scene 1 (space).
export const CAST_LAYOUT = Object.freeze({
  kid: { ...around(-16, 3.6), yaw: around(-16, 3.6).yaw - .35 },
  robot: around(14, 3.4),
  alien: around(120, 7.5),
});

/** The kid: a cheerful child of about six, in the theme's costume. A tap: a floaty hop and a wave. */
export function createKid(THREE, scene, kit, sound, { spot = CAST_LAYOUT.kid, theme = 'space' } = {}) {
  const costume = costumeOf(theme, 'kid');
  const rig = createHumanoidCharacter({
    version: 1, id: 'kid',
    body: { preset: 'normal', height: 1.56, headSize: 1.3, armThickness: 1.3, legThickness: 1.25 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button' },
    skin: { color: '#c98f68' }, hair: costume.hair, clothing: costume.clothing,
  });
  const root = place(addGroup(THREE, scene, costume.name), spot);
  root.add(rig.root);
  costume.dress(THREE, kit, { head: rig.joints.get('head'), chest: rig.joints.get('chest'), hips: rig.joints.get('hips'), root: rig.root });

  const turn = createRigRotator(rig);
  const home = spot, travel = createTravel(home, ['walk', 'wave']);
  const mover = createTravelMover(root, home), gait = createWalkCycle({ rate: 6 });
  let time = 0, hop = 0, wave = 0, cheer = 0, wavePhase = 0;
  const tap = createTapReaction({ duration: 2.6,
    apply(t) { hop = t; wave = pulse(span(t, [.45, 1])); }, rest() { hop = 0; wave = 0; } });
  const joy = createTapReaction({ duration: 2.2, apply(t) { cheer = pulse(t) ** 1.5; }, rest() { cheer = 0; } });
  return {
    id: 'kid', object: root, hit: createHitBox(THREE, root, { y: .85, radius: .62 }), travel,
    get busy() { return tap.active || joy.active; },
    onTap() { tap.trigger(); sound('kidHop'); },
    /** A small cheer when a letter is found. */
    cheer() { if (!tap.active) joy.trigger(); },
    reset() { time = 0; wavePhase = 0; tap.reset(); joy.reset(); resetTravel(travel); mover.reset(); gait.reset(); },
    update(dt) {
      time += dt;
      tap.update(dt);
      joy.update(dt);
      rig.reset();
      const tw = mover.update(travel);
      rig.root.position.y += walkPose(turn, gait.update(dt, travel.walk * tw), travel.walk * tw);
      if (travel.wave > 0 && dt > 0) wavePhase += dt * 6;
      wavePose(turn, travel.wave, wavePhase, { side: 'right', shoulder: -2.2 });
      // A slow, floaty Moon hop: crouch, rise high, drift down, land softly.
      const crouch = pulse(span(hop, [0, .14])) + pulse(span(hop, [.8, .95])) * .7;
      const lift = hop > 0 ? Math.sin(Math.PI * smooth(span(hop, [.12, .86]))) : 0;
      const small = cheer * Math.sin(Math.PI * Math.min(1, cheer * 1.4));
      rig.root.position.y += 1.1 * lift + .18 * small - .08 * crouch;
      turn('hips', 0, 0, 0);
      turn('leftKnee', .5 * crouch);
      turn('rightKnee', .5 * crouch);
      turn('chest', -.05 * lift + .02 * Math.sin(time * 1.8));
      turn('head', -.12 * lift + .04 * Math.sin(time * 1.1), .1 * Math.sin(time * .7));
      const up = Math.max(cheer, .6 * lift);
      turn('rightShoulder', -.92 * Math.max(wave, up), -.19 * wave, -1.1 * up);
      turn('rightElbow', -.79 * wave - .3 * up);
      turn('rightWrist', .3 * wave * Math.sin(time * 6.5));
      turn('leftShoulder', -.92 * up, 0, 1.1 * up);
      turn('leftElbow', -.3 * up);
    },
  };
}

/** The robot: a round body on one wheel, two short arms and an antenna light. */
export function createRobot(THREE, scene, kit, sound, { spot = CAST_LAYOUT.robot, theme = 'space' } = {}) {
  const { mesh, matte, box, round } = kit;
  const costume = costumeOf(theme, 'robot');
  const root = place(addGroup(THREE, scene, costume.name), spot);
  const body = addGroup(THREE, root, 'Robot body', 0, .55, 0);
  mesh(new THREE.TorusGeometry(.22, .08, 6, 14), matte(0x3d4252), 0, -.2, 0, 1, 1, 1, body).rotation.y = Math.PI / 2;
  mesh(round, matte(0xeceff6), 0, .1, 0, .42, .4, .4, body);
  mesh(box, matte(0x2a3550), 0, .18, .33, .5, .24, .1, body);
  const eyes = new THREE.MeshLambertMaterial({ color: 0x8ff5ff, emissive: 0x2fb6c9, flatShading: true });
  for (const x of [-.12, .12]) mesh(round, eyes, x, .19, .39, .06, .06, .03, body);
  mesh(box, matte(0xf07a2e), 0, -.08, .37, .3, .05, .05, body);
  for (const side of [-1, 1]) {
    const arm = addGroup(THREE, body, side < 0 ? 'Robot left arm' : 'Robot right arm', side * .42, .05, 0);
    mesh(box, matte(0x9aa3b5), side * .1, -.08, 0, .07, .26, .07, arm);
    mesh(round, matte(0xf07a2e), side * .12, -.24, 0, .07, .07, .07, arm);
  }
  mesh(box, matte(0x9aa3b5), 0, .6, 0, .04, .46, .04, body);
  const light = new THREE.MeshLambertMaterial({ color: 0xfff2b0, emissive: 0x806a10, flatShading: true });
  mesh(round, light, 0, .85, 0, .09, .09, .09, body).name = 'Robot antenna light';
  costume.dress(THREE, kit, { body });
  const idleLight = light.emissive.clone(), letterLight = new THREE.Color();
  const arms = body.children.filter(child => child.name.startsWith('Robot') && child.name.endsWith('arm'));
  let time = 0, spin = 0, flash = 0;
  const tap = createTapReaction({ duration: 2.4, apply(t) { spin = t; }, rest() { spin = 0; } });
  const blink = createTapReaction({ duration: 2.2, apply(t) { flash = pulse(span(t, [0, 1])); }, rest() { flash = 0; } });
  return {
    id: 'robot', object: root, hit: createHitBox(THREE, root, { y: .75, radius: .62 }),
    onTap() { tap.trigger(); sound('robotBeep'); },
    /** The antenna light glows in the colour of the letter just found. */
    signal(color) { letterLight.set(color); blink.trigger(); },
    reset() { time = 0; tap.reset(); blink.reset(); },
    update(dt) {
      time += dt;
      tap.update(dt);
      blink.update(dt);
      body.rotation.y = Math.PI * 2 * smooth(span(spin, [.1, .9]));
      body.position.y = .55 + .03 * Math.sin(time * 2.2) + .12 * pulse(span(spin, [.1, .9]));
      body.rotation.z = .05 * Math.sin(time * 1.3);
      arms.forEach((arm, i) => { arm.rotation.z = (i ? 1 : -1) * (.2 + 1.1 * pulse(span(spin, [.05, .95])) + .9 * flash); });
      light.emissive.copy(idleLight).lerp(letterLight, flash);
    },
  };
}

/**
 * The alien: a little green jelly drop with three eyes. With `peek` it hides in a hole
 * (scene 1: a crater) and peeks out now and then; otherwise it stands on the ground.
 */
export function createAlien(THREE, scene, kit, sound, { spot = CAST_LAYOUT.alien, theme = 'space', peek = true } = {}) {
  const { mesh, matte, round } = kit;
  const costume = costumeOf(theme, 'alien');
  const root = place(addGroup(THREE, scene, costume.name), spot);
  root.scale.setScalar(.87);
  const body = addGroup(THREE, root, 'Alien body', 0, -.2, 0);
  const jelly = matte(0x7fe36a);
  mesh(new THREE.ConeGeometry(.45, 1, 10), jelly, 0, .85, 0, 1, 1, 1, body);
  mesh(round, jelly, 0, .4, 0, .52, .48, .52, body);
  const eyes = [-.2, 0, .2].map((x, i) => {
    const stalk = addGroup(THREE, body, `Alien eye ${i + 1}`, x, 1.05 + (i === 1 ? .15 : 0), .12);
    mesh(new THREE.CylinderGeometry(.03, .04, .3, 6), jelly, 0, .1, 0, 1, 1, 1, stalk);
    mesh(round, matte(0xffffff), 0, .3, 0, .1, .1, .1, stalk);
    mesh(round, matte(0x1c2030), 0, .3, .08, .05, .05, .03, stalk);
    return stalk;
  });
  mesh(round, matte(0x2f6b2a), 0, .45, .48, .12, .05, .05, body);
  const hands = [-1, 1].map(side => {
    const hand = addGroup(THREE, body, side < 0 ? 'Alien left hand' : 'Alien right hand', side * .5, .5, 0);
    mesh(round, jelly, side * .08, 0, 0, .12, .08, .08, hand);
    return hand;
  });
  costume.dress(THREE, kit, { body, eyes, hands });
  let time = 0, pop = 0;
  const tap = createTapReaction({ duration: 2.6, apply(t) { pop = t; }, rest() { pop = 0; } });
  return {
    id: 'alien', object: root, hit: createHitBox(THREE, root, { y: .9, radius: .72 }),
    onTap() { tap.trigger(); sound('alienPop'); },
    reset() { time = 0; tap.reset(); },
    update(dt) {
      time += dt;
      tap.update(dt);
      const up = pulse(span(pop, [0, 1])) ** .6;
      // Idle: it peeks up a little now and then; a tap pops it right out to wave.
      const peeking = .5 + .5 * Math.sin(time * .9);
      body.position.y = peek ? -.55 + .25 * peeking + .75 * up : -.2 + .45 * up;
      body.scale.set(1 + .06 * Math.sin(time * 3), 1 - .05 * Math.sin(time * 3), 1 + .06 * Math.sin(time * 3));
      eyes.forEach((eye, i) => { eye.rotation.z = .25 * Math.sin(time * 1.5 + i * 2.1); eye.scale.y = 1 - .8 * up * pulse(span(pop, [.35 + i * .08, .5 + i * .08])); });
      hands.forEach((hand, i) => { hand.rotation.z = (i ? -1 : 1) * (.2 + up * (1.2 + .3 * Math.sin(time * 6))); });
    },
  };
}
