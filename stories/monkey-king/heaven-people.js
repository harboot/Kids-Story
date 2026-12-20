import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createWalkCycle, walkPose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// The people of the palace above the clouds (scene 5): the Jade Emperor, the heavenly
// soldiers and the fairy maidens of the peach garden. Original designs: Universal
// Humanoids with clothes, armour and crowns of their own on the rig's joints.
const TAU = Math.PI * 2;
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });
const clamp01 = v => Math.max(0, Math.min(1, v));

/**
 * The Jade Emperor: a round, kindly ruler with a long black beard, a golden-yellow robe
 * with red trim, a flat crown board with strings of beads, and an ivory tablet held at
 * his chest. Channels set by the scene in `act` (0..1): shock (hands up, leans back),
 * facepalm (right hand to his forehead, head shaking), point. Tap: a startled jump, then
 * a facepalm (two variations).
 */
export function createJadeEmperor(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, round, box } = kit;
  const height = 1.82, k = height / 1.82;
  const rig = createHumanoidCharacter({
    version: 1, id: 'jade-emperor',
    body: { preset: 'heavy', height, headSize: 1.08 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyebrowShape: 'natural', eyeSize: .95,
      facialHair: 'beard', facialHairColor: '#1e1a1a' },
    skin: { color: '#f0c8a4' }, hair: { style: 'bald', color: '#1e1a1a' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f0c43a' }, bottom: { style: 'trousers', color: '#f0c43a' },
      footwear: { style: 'shoes', color: '#8a2a24' } },
  });
  const object = addGroup(THREE, scene, 'Jade Emperor', x, 0, z, yaw);
  const body = addGroup(THREE, object, 'Jade Emperor body');
  body.add(rig.root);
  const joint = name => rig.joints.get(name);
  const head = joint('head'), hips = joint('hips'), chest = joint('chest');
  const yellow = lambert(THREE, 0xf0c43a), yellow2 = lambert(THREE, 0xdca82a), red = lambert(THREE, 0xc0322a), black = lambert(THREE, 0x1e1a1a);
  const jade = lambert(THREE, 0x4fae86), ivory = lambert(THREE, 0xf4ecd6), gold = lambert(THREE, 0xffd65a, { emissive: 0x3a2a00 });
  // A long robe to the floor with a red hem and a jade belt, a red collar, wide sleeves.
  mesh(new THREE.CylinderGeometry(.26 * k, .44 * k, .92 * k, 12), yellow, 0, -.4 * k, 0, 1, 1, .85, hips);
  mesh(new THREE.CylinderGeometry(.445 * k, .45 * k, .08, 12), red, 0, -.86 * k, 0, 1, 1, .85, hips);
  mesh(new THREE.CylinderGeometry(.27 * k, .27 * k, .09, 12), jade, 0, .03, 0, 1, 1, .85, hips);
  mesh(box, yellow, 0, -.04, .01, .5, .46, .33, chest);
  for (const s of [-1, 1]) mesh(box, red, s * .055, -.02, .17, .06, .4, .02, chest).rotation.z = s * .45;
  // A round dragon badge on his chest.
  mesh(new THREE.CylinderGeometry(.09, .09, .02, 10).rotateX(Math.PI / 2), gold, 0, -.1, .175, 1, 1, 1, chest);
  for (const side of ['left', 'right']) {
    mesh(new THREE.CylinderGeometry(.09, .17, .28, 8), yellow2, 0, -.17, 0, 1, 1, 1, joint(`${side}Elbow`));
    mesh(new THREE.CylinderGeometry(.171, .172, .04, 8), red, 0, -.31, 0, 1, 1, 1, joint(`${side}Elbow`));
  }
  // The crown: a cap with a flat board on top and strings of jade beads at front and back.
  const crown = addGroup(THREE, head, 'Emperor’s crown', 0, .2, 0);
  mesh(new THREE.CylinderGeometry(.12, .13, .14, 10), black, 0, 0, -.01, 1, 1, 1, crown);
  mesh(box, black, 0, .1, 0, .46, .035, .3, crown);
  mesh(box, gold, 0, .085, 0, .47, .012, .31, crown);
  mesh(round, gold, 0, .04, .12, .03, .03, .03, crown);
  for (const sz of [-1, 1]) for (let i = 0; i < 5; i++) {
    const bx = (i - 2) * .09;
    for (let b = 0; b < 3; b++) mesh(round, b % 2 ? red : jade, bx, .05 - b * .06, sz * .15, .016, .016, .016, crown);
  }
  // A long black moustache and beard.
  mesh(new THREE.ConeGeometry(.06, .3, 6), black, 0, -.2, .1, 1, 1, .6, head).rotation.x = Math.PI;
  for (const s of [-1, 1]) mesh(round, black, s * .05, -.07, .12, .05, .012, .015, head).rotation.z = s * -.4;
  // The ivory tablet in his right hand.
  const grip = addGroup(THREE, joint('rightWrist'), 'Emperor’s hand', 0, -.08, .03);
  mesh(box, ivory, 0, .1, 0, .07, .34, .02, grip);
  const turn = createRigRotator(rig), face = createNpcFace(rig);
  const act = { shock: 0, facepalm: 0, point: 0 };
  let idle = x, shaking = 0, reaction = 0, variation = -1, jump = 0, pending = false;
  const tap = createTapReaction({ duration: 2.4, variations: 2,
    apply(p, v) { variation = v; reaction = hold(p, [.04, .62], .3); jump = v === 0 ? Math.sin(Math.PI * clamp01((p - .04) / .3)) : 0; },
    rest() { reaction = 0; variation = -1; jump = 0; } });
  const play = v => sound(v ? 'gasp' : 'gong');
  const emperor = {
    id: 'jade-emperor', name: 'Jade Emperor', object, rig, head, height, act,
    hit: createHitBox(THREE, object, { y: height * .55, radius: .55, name: 'Jade Emperor hit area' }),
    get busy() { return tap.active || pending; },
    onTap() { if (tap.active) { pending = true; return; } play(tap.trigger()); },
    reset() {
      idle = x; shaking = 0; tap.reset(); face.reset(); pending = false;
      for (const key of Object.keys(act)) act[key] = 0;
      emperor.update(0);
    },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      idle += step; shaking += step * 6;
      tap.update(step);
      if (pending && !tap.active) { pending = false; play(tap.trigger()); }
      rig.reset();
      const shock = Math.max(act.shock, variation === 0 ? reaction : 0);
      const palm = Math.max(act.facepalm, variation === 1 ? reaction : 0);
      const breathe = Math.sin(idle * 1.2);
      body.position.y = .18 * jump;
      turn('chest', .03 * breathe - .2 * shock + .15 * palm);
      turn('head', -.2 * shock + .3 * palm, .25 * palm * Math.sin(shaking), 0);
      // Shock: both hands up; facepalm: the left hand to his forehead; point: the right arm out.
      turn('leftShoulder', -2.3 * shock - 1.9 * palm, .2 * palm, .5 * shock + .25 * palm);
      turn('leftElbow', -.5 * shock - 2.1 * palm);
      turn('rightShoulder', -.55 - 1.7 * shock - 1 * act.point, 0, -.1 - .5 * shock);
      turn('rightElbow', -1.2 + .7 * shock + 1 * act.point);
      face.update(step, { expression: shock > .3 ? 'surprised' : 'smile', closed: palm > .5, talking: false });
    },
  };
  emperor.update(0);
  return emperor;
}

/**
 * A heavenly soldier: golden armour over a red tunic, round shoulder guards, a golden
 * helmet with a red plume, and a long spear with a red tassel. The scene moves the
 * soldier (`object`) and sets `act` (0..1): run (a running gait), sit (bumped onto the
 * floor, legs out, helmet spinning), look (turns the head about, searching), alarm
 * (spear forward). Tap: slips and sits down with a spinning helmet, or turns round once
 * searching for the monkey (two variations).
 */
export function createSoldier(THREE, scene, kit, { id, x = 0, z = 0, yaw = 0, sound = () => {}, tunic = '#c0322a', name = 'Heavenly soldier' } = {}) {
  const { mesh, round, box } = kit;
  const height = 1.74, k = height / 1.82;
  const rig = createHumanoidCharacter({
    version: 1, id,
    body: { preset: 'normal', height, headSize: 1.12 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyebrowShape: 'natural', eyeSize: 1.05 },
    skin: { color: ['#eec6a2', '#d9a47e', '#f2d0b0'][Math.abs(Math.round(x * 3)) % 3] }, hair: { style: 'bald', color: '#2a1a14' },
    clothing: { top: { style: 'long_sleeve_shirt', color: tunic }, bottom: { style: 'trousers', color: '#3a3a4a' },
      footwear: { style: 'shoes', color: '#2a2a32' } },
  });
  const object = addGroup(THREE, scene, name, x, 0, z, yaw);
  const spin = addGroup(THREE, object, 'Soldier turn');
  const body = addGroup(THREE, spin, 'Soldier body');
  body.add(rig.root);
  const joint = name2 => rig.joints.get(name2);
  const head = joint('head'), hips = joint('hips'), chest = joint('chest');
  const gold = lambert(THREE, 0xe8b83a, { emissive: 0x2a1a00 }), gold2 = lambert(THREE, 0xc8962a), red = lambert(THREE, 0xd8302a);
  const steel = lambert(THREE, 0xd0d8e0), wood = lambert(THREE, 0x7a5230), cloth = lambert(THREE, parseInt(tunic.slice(1), 16));
  // Armour: a breastplate with a round mirror, shoulder guards, a skirt of plates, a belt.
  mesh(box, gold, 0, -.03, .02, .46, .42, .32, chest);
  mesh(new THREE.CylinderGeometry(.08, .08, .02, 10).rotateX(Math.PI / 2), steel, 0, 0, .185, 1, 1, 1, chest);
  for (const s of [-1, 1]) mesh(round, gold2, s * .24, .14, 0, .12, .07, .12, chest);
  mesh(new THREE.CylinderGeometry(.22 * k, .3 * k, .34 * k, 10, 1, true), gold2, 0, -.18 * k, 0, 1, 1, .85, hips);
  mesh(new THREE.CylinderGeometry(.23 * k, .23 * k, .07, 10), red, 0, .02, 0, 1, 1, .85, hips);
  mesh(new THREE.CylinderGeometry(.1, .12, .22, 8, 1, true), cloth, 0, -.18, 0, 1, 1, 1, joint('leftElbow'));
  mesh(new THREE.CylinderGeometry(.1, .12, .22, 8, 1, true), cloth, 0, -.18, 0, 1, 1, 1, joint('rightElbow'));
  // The helmet (it spins when the soldier bumps down): a golden dome, a brim, neck guard, a red plume.
  const helmet = addGroup(THREE, head, 'Soldier helmet', 0, .12, 0);
  mesh(round, gold, 0, .03, -.01, .16, .13, .17, helmet);
  mesh(new THREE.CylinderGeometry(.19, .19, .03, 12), gold2, 0, -.03, 0, 1, 1, 1, helmet);
  mesh(box, gold2, 0, -.1, -.13, .28, .14, .03, helmet);
  mesh(new THREE.CylinderGeometry(.015, .02, .12, 5), gold, 0, .19, 0, 1, 1, 1, helmet);
  mesh(new THREE.ConeGeometry(.07, .22, 6), red, 0, .32, -.03, 1, 1, 1, helmet).rotation.x = Math.PI;
  mesh(round, red, 0, .25, -.06, .07, .06, .1, helmet);
  // The spear in the right hand, with a red tassel under the blade.
  const grip = addGroup(THREE, joint('rightWrist'), 'Soldier grip', 0, -.08, .03);
  const spear = addGroup(THREE, grip, 'Soldier spear');
  mesh(new THREE.CylinderGeometry(.018, .018, 2, 5), wood, 0, .35, 0, 1, 1, 1, spear);
  mesh(new THREE.ConeGeometry(.045, .24, 4), steel, 0, 1.47, 0, 1, 1, 1, spear);
  mesh(round, red, 0, 1.3, 0, .06, .08, .06, spear);
  const turn = createRigRotator(rig), face = createNpcFace(rig);
  const gait = createWalkCycle({ rate: 11 });
  const act = { run: 0, sit: 0, look: 0, alarm: 0 };
  let idle = x * 1.3 + z, searching = 0, whirl = 0, slip = 0, turnRound = 0, variation = -1, pending = false;
  const tap = createTapReaction({ duration: 2.6, variations: 2,
    apply(p, v) { variation = v; slip = v === 0 ? hold(p, [.06, .66], .2) : 0; turnRound = v === 1 ? smooth(clamp01((p - .05) / .75)) : 0; },
    rest() { variation = -1; slip = 0; turnRound = 0; } });
  const play = v => sound(v ? 'gasp' : 'boing');
  const soldier = {
    id, name, object, rig, head, helmet, height, act,
    hit: createHitBox(THREE, object, { y: height * .55, radius: .5, name: `${name} hit area` }),
    get busy() { return tap.active || pending; },
    onTap() { if (tap.active) { pending = true; return; } play(tap.trigger()); },
    reset() {
      idle = x * 1.3 + z; searching = 0; whirl = 0; tap.reset(); face.reset(); gait.reset(); pending = false;
      for (const key of Object.keys(act)) act[key] = 0;
      soldier.update(0);
    },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      idle += step; searching += step * 2.4;
      tap.update(step);
      if (pending && !tap.active) { pending = false; play(tap.trigger()); }
      rig.reset();
      const sit = Math.max(act.sit, slip), run = act.run * (1 - sit);
      // The helmet spins while sitting (it slows down and stops as he gets up).
      whirl += step * 6 * sit;
      if (sit < .05) { const home = Math.round(whirl / TAU) * TAU, d = home - whirl; whirl += Math.sign(d) * Math.min(Math.abs(d), step * 4); }
      helmet.rotation.y = whirl;
      helmet.position.y = .12 + .04 * sit;
      body.position.y = walkPose(turn, gait.update(step, run), run, { hip: .7, knee: .8, arm: .5, bob: .06, armFree: 1 - act.alarm }) - .62 * k * sit;
      body.rotation.x = -.25 * sit;
      spin.rotation.y = turnRound * TAU;
      // Sitting: legs straight out in front, hands down beside him.
      for (const side of ['left', 'right']) turn(`${side}Hip`, -1.45 * sit, 0, (side === 'left' ? 1 : -1) * .15 * sit);
      turn('chest', .03 * Math.sin(idle * 1.6) + .25 * run + .2 * sit);
      turn('head', .2 * sit, (.6 * act.look + .5 * (variation === 1 ? Math.sin(turnRound * Math.PI) : 0)) * Math.sin(searching), .15 * sit * Math.sin(whirl * .5));
      // The spear upright in the right hand, or held forward on the alarm.
      turn('leftShoulder', .3 * sit, 0, .5 * sit);
      turn('rightShoulder', -.45 - .5 * act.alarm + .4 * sit, 0, -.1 - .4 * sit);
      turn('rightElbow', -1.1 + .3 * act.alarm);
      spear.rotation.x = -1.45 * (1 - act.alarm) + .2 * sit;
      face.update(step, { expression: sit > .3 || act.look > .3 ? 'surprised' : 'smile', closed: false, talking: false });
    },
  };
  soldier.update(0);
  return soldier;
}

/**
 * Two fairy maidens of the peach garden as one tap target `id`: long flowing dresses,
 * hair in buns with flower pins, floating ribbons, and baskets of peaches. Members are
 * { dx, dz, yaw, dress } relative to (x, z). `act.gasp` (0..1) lifts a hand to the mouth.
 * Tap: they twirl round with their ribbons flying, then bow.
 */
export function createFairies(THREE, scene, kit, { id, x = 0, z = 0, yaw = 0, members, sound = () => {}, name = 'Peach fairies' }) {
  const { mesh, round } = kit;
  const object = addGroup(THREE, scene, name, x, 0, z, yaw);
  const pinkFlower = lambert(THREE, 0xf6a0b8), peach = lambert(THREE, 0xf6a46a), blush = lambert(THREE, 0xee7f6a), straw = lambert(THREE, 0xd8b070);
  const maidens = members.map((m, i) => {
    const height = 1.6, k = height / 1.82;
    const rig = createHumanoidCharacter({
      version: 1, id: `fairy-${id}-${i}`,
      body: { preset: 'slim', height, headSize: 1.15 },
      face: { preset: 'round', expression: 'smile', noseShape: 'button', eyebrowShape: 'natural', eyeSize: 1.1 },
      skin: { color: ['#f2d0b0', '#eec6a2'][i % 2] }, hair: { style: 'long', color: '#1e1a1a' },
      clothing: { top: { style: 'long_sleeve_shirt', color: m.dress ?? '#f4b8c8' }, bottom: { style: 'trousers', color: m.dress ?? '#f4b8c8' },
        footwear: { style: 'shoes', color: '#f4ecd6' } },
    });
    const maiden = addGroup(THREE, object, 'Fairy maiden', m.dx, 0, m.dz, m.yaw ?? 0);
    const twirl = addGroup(THREE, maiden, 'Fairy twirl');
    twirl.add(rig.root);
    const joint = name2 => rig.joints.get(name2);
    const dress = lambert(THREE, parseInt((m.dress ?? '#f4b8c8').slice(1), 16)), sash = lambert(THREE, m.sash ?? 0x7ad0c0);
    const hair = lambert(THREE, 0x1e1a1a), white = lambert(THREE, 0xfff6f0);
    // A long skirt flaring to the floor, a sash, a high bun with a flower, a ribbon over the arms.
    mesh(new THREE.ConeGeometry(.42 * k, .98 * k, 12, 1, true), dress, 0, -.42 * k, 0, 1, 1, .9, joint('hips'));
    mesh(new THREE.CylinderGeometry(.2 * k, .2 * k, .07, 10), sash, 0, .04, 0, 1, 1, .85, joint('hips'));
    mesh(round, hair, 0, .25, -.02, .1, .1, .1, joint('head'));
    mesh(round, hair, 0, .34, -.03, .07, .07, .07, joint('head'));
    mesh(round, pinkFlower, .08, .28, .02, .04, .04, .03, joint('head'));
    const ribbon = addGroup(THREE, joint('chest'), 'Fairy ribbon', 0, .05, -.1);
    mesh(new THREE.TorusGeometry(.3, .018, 4, 16, Math.PI), white, 0, 0, 0, 1, .8, 1, ribbon).rotation.x = -.3;
    for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.016, .016, .6, 4), white, s * .3, -.3, .02, 1, 1, 1, ribbon);
    // A basket of peaches held in both hands in front.
    const basket = addGroup(THREE, joint('leftWrist'), 'Peach basket', .1, -.1, .1);
    mesh(new THREE.CylinderGeometry(.13, .09, .1, 8), straw, 0, 0, 0, 1, 1, 1, basket);
    for (let b = 0; b < 4; b++) mesh(round, b % 2 ? blush : peach, Math.sin(b * 1.6) * .06, .07, Math.cos(b * 1.6) * .06, .05, .05, .05, basket);
    return { rig, twirl, ribbon, turn: createRigRotator(rig), face: createNpcFace(rig), phase: i * 2.1 + x };
  });
  const act = { gasp: 0 };
  let clock = 0, spinOut = 0, bow = 0, pending = false;
  const tap = createTapReaction({ duration: 2.8,
    apply(p) { spinOut = smooth(clamp01((p - .04) / .5)); bow = hold(p, [.6, .86], .14); }, rest() { spinOut = 0; bow = 0; } });
  const spread = Math.max(...members.map(m => Math.hypot(m.dx, m.dz))) + .5;
  const group = {
    id, object, name, act,
    hit: createHitBox(THREE, object, { y: .8, radius: spread, name: `${name} hit area` }),
    get busy() { return tap.active || pending; },
    onTap() { if (tap.active) { pending = true; return; } tap.trigger(); sound('chime'); },
    reset() { clock = 0; tap.reset(); spinOut = bow = 0; pending = false; act.gasp = 0; for (const m of maidens) m.face.reset(); group.update(0); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      clock += step;
      tap.update(step);
      if (pending && !tap.active) { pending = false; tap.trigger(); sound('chime'); }
      const spinning = Math.sin(Math.PI * spinOut);
      for (const m of maidens) {
        const { rig, twirl, ribbon, turn, face, phase } = m;
        rig.reset();
        twirl.rotation.y = spinOut * TAU;
        ribbon.rotation.x = -.1 * Math.sin(clock * 1.6 + phase) - .6 * spinning;
        const sway = Math.sin(clock * 1.2 + phase);
        turn('chest', .04 * sway + .45 * bow);
        turn('head', .3 * bow, .12 * sway, 0);
        // Holding the basket in front; the right hand up to the mouth on a gasp, out on the twirl.
        turn('leftShoulder', -.75, 0, .1 + .6 * spinning);
        turn('leftElbow', -1.2 + .8 * spinning);
        turn('rightShoulder', -.3 - 1.2 * act.gasp, .3 * act.gasp, -.1 - 1.1 * spinning);
        turn('rightElbow', -.4 - 1.9 * act.gasp);
        face.update(step, { expression: act.gasp > .3 ? 'surprised' : 'smile', closed: false, talking: false });
      }
    },
  };
  group.update(0);
  return group;
}
