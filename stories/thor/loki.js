import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { TAU, lambert } from './props.js';

// Loki, Thor's clever friend, built once for every scene. He follows the old tales, not a film
// or a comic: slim and sandy-haired with a cheeky curl, a plum tunic, a mustard scarf and the
// cloak of falcon feathers with which he can fly (no horned helmet, no green and gold armour).
//
// Pose channels, blended 0..1 through `travel` or a tap reaction: walk, wave (left hand),
// shrug, point (the right arm up and out), peek (bent forward, to look behind something),
// spread (the cloak opens into two wings along his arms), fly (his body lies on the air).
// `travel.y` is his height above the ground.
export const LOKI_POSES = Object.freeze(['walk', 'wave', 'shrug', 'point', 'peek', 'spread', 'fly']);
export const LOKI_HEIGHT = 1.64;
const REACTION = 2.5, SPEED = 2, HOP = 1.05, REACTIONS = Object.freeze(['spread', 'wave']);

export function createLoki(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, round, box } = kit;
  const rig = createHumanoidCharacter({
    version: 1, id: 'loki',
    body: { height: LOKI_HEIGHT, headSize: 1.24, handSize: 1.1 },
    face: { preset: 'oval', expression: 'smile', noseShape: 'button', eyebrowShape: 'natural', eyeSize: 1.2, eyeColor: '#7a5aa8' },
    skin: { color: '#f2c8a4' }, hair: { style: 'short', color: '#d9a04e' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#7a4a8c', trimColor: '#e0a83c' }, bottom: { style: 'trousers', color: '#4a4468' }, footwear: { style: 'boots', color: '#7a4c2e' } },
  });
  const object = addGroup(THREE, scene, 'Loki', x, 0, z, yaw), body = addGroup(THREE, object, 'Loki body');
  body.add(rig.root);
  const joint = name => rig.joints.get(name), turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: 2.4 });
  const plum = lambert(THREE, 0x7a4a8c, { side: THREE.DoubleSide }), mustard = lambert(THREE, 0xe0a83c), leather = lambert(THREE, 0x5a3420), hair = lambert(THREE, 0xd9a04e), hairLight = lambert(THREE, 0xebbc6c), gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 });
  const hips = joint('hips'), chest = joint('chest'), head = joint('head');
  // The tunic with a pointed hem, a belt with a small bag, and the scarf.
  mesh(new THREE.CylinderGeometry(.18, .26, .34, 14, 1, true), plum, 0, -.1, 0, 1, 1, .78, hips);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; mesh(new THREE.ConeGeometry(.075, .16, 4).rotateX(Math.PI), i % 2 ? mustard : plum, Math.sin(a) * .245, -.31, Math.cos(a) * .19, 1, 1, .5, hips).rotation.y = a; }
  mesh(new THREE.CylinderGeometry(.19, .195, .06, 14), leather, 0, .08, 0, 1, 1, .76, hips); mesh(round, gold, 0, .08, .15, .04, .04, .016, hips);
  mesh(round, leather, -.18, .01, .07, .07, .08, .055, hips);
  mesh(new THREE.TorusGeometry(.115, .05, 6, 14).rotateX(Math.PI / 2), mustard, 0, .215, .005, 1.1, 1, .95, chest);
  const tail = addGroup(THREE, chest, 'Scarf end', .07, .17, .125); mesh(box, mustard, 0, -.12, 0, .085, .24, .03, tail); mesh(box, plum, 0, -.2, .002, .088, .035, .034, tail);
  // Tousled hair and one curl that never lies down.
  for (const [px, py, pz, s] of [[-.08, .22, .07, .07], [.02, .245, .08, .075], [.1, .215, .05, .065], [-.12, .16, -.02, .07], [.13, .15, -.03, .065], [0, .23, -.06, .09]]) mesh(round, py > .22 ? hairLight : hair, px, py, pz, s, s * .7, s, head);
  const curl = addGroup(THREE, head, 'Loki curl', .02, .27, .08); mesh(new THREE.TorusGeometry(.05, .018, 5, 12, Math.PI * 1.4), hairLight, .02, .04, 0, 1, 1, 1, curl);

  // The feather cloak: a collar of down and two wings that hang folded over his back.
  const feather = new THREE.ConeGeometry(.5, 1, 4).rotateX(Math.PI).translate(0, -.5, 0), tones = [0xf2e2c2, 0xc99a62, 0x9a6a42, 0x6e4a32].map(color => lambert(THREE, color)), teal = lambert(THREE, 0x3f8f96);
  for (let i = 0; i < 13; i++) { const a = .6 + i / 12 * (TAU - 1.2); mesh(feather, tones[i % 2], Math.sin(a) * .2, .23, -.01 + Math.cos(a) * .13, .09, .15, .03, chest).rotation.set(-.5 * Math.cos(a), 0, .5 * Math.sin(a)); }
  const wings = [-1, 1].map(s => {
    const wing = addGroup(THREE, chest, 'Feather wing', s * .1, .17, -.125 - (s > 0 ? .035 : 0)); wing.scale.setScalar(.84);
    mesh(new THREE.CylinderGeometry(.03, .02, 1.12, 6).rotateZ(Math.PI / 2), tones[2], s * .56, 0, 0, 1, 1, 1, wing);
    // [feathers, length, width, colour, colour of every third, depth]
    [[10, .74, .17, 3, 2, -.012], [9, .5, .17, 1, 2, .004], [9, .27, .16, 0, 0, .02]].forEach(([n, long, wide, a, b, depth], row) => {
      for (let i = 0; i < n; i++) { const k = (i + .5) / n, size = long * (1 - .3 * k * k); mesh(feather, row === 1 && i % 3 === 1 ? teal : tones[i % 3 ? a : b], s * k * 1.12, .02, depth, wide, size, .028, wing).rotation.z = s * k * .45; }
    });
    return { wing, s };
  });

  const travel = createTravel({ x, z, yaw }, LOKI_POSES), mover = createTravelMover(object, { x, z, yaw }), gait = createWalkCycle({ rate: 7.4 });
  travel.y = 0;
  const wanted = Object.fromEntries(LOKI_POSES.map(name => [name, 0])), shown = { ...wanted };
  const tap = createTapReaction({ duration: REACTION, variations: REACTIONS.length,
    apply(t, v) { for (const name of REACTIONS) wanted[name] = name === REACTIONS[v] ? hold(t * REACTION, [.05, 1.7], .7) : 0; },
    rest() { for (const name of REACTIONS) wanted[name] = 0; } });
  let time = 0, swing = 0, flap = 0;
  const loki = {
    id: 'loki', name: 'Loki', object, body, rig, joint, travel, height: LOKI_HEIGHT, expression: 'smile', gaze: { yaw: 0, pitch: 0 },
    hit: createHitBox(THREE, object, { y: LOKI_HEIGHT * .55, radius: LOKI_HEIGHT * .38, name: 'Loki hit area' }),
    get busy() { return tap.active || LOKI_POSES.some(name => shown[name] > .03); },
    /** In turn: a short hop into the air on his feather wings, and a wave. */
    onTap() { const name = REACTIONS[tap.trigger()]; sound(name === 'spread' ? 'wings' : 'hey'); return name; },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      time += step; swing += step * 6;
      tap.update(step);
      for (const name of REACTIONS) shown[name] += Math.max(-SPEED * step, Math.min(SPEED * step, wanted[name] - shown[name]));
      const p = name => Math.max(travel[name], shown[name]);
      const walk = p('walk'), spread = p('spread'), fly = p('fly'), peek = p('peek'), point = p('point'), shrug = p('shrug'), wave = p('wave') * (1 - spread);
      const arms = Math.min(1, spread + peek + shrug);
      flap += step * (2 + 4.6 * spread);
      const beat = Math.sin(flap) * spread;
      rig.reset(); mover.update(travel);
      const hop = HOP * shown.spread * shown.spread * (1 - Math.min(1, travel.spread)); // his tap reaction
      object.position.y = travel.y;
      const hipY = joint('hips').position.y, lean = 1.05 * fly + .5 * peek;
      body.position.y = hop + walkPose(turn, gait.update(step, walk), walk, { hip: .45, knee: .5, armFree: 1 - Math.max(arms, wave, point) }) + hipY - hipY * Math.cos(lean) - .06 * beat - .06 * peek;
      body.position.z = -hipY * Math.sin(lean); body.rotation.x = lean;
      const air = Math.min(1, fly + hop);
      turn('chest', .02 * Math.sin(time * 1.9) + .25 * peek - .12 * fly); turn('head', -.7 * fly - .25 * peek + loki.gaze.pitch - .1 * point, loki.gaze.yaw + .12 * Math.sin(time * .7) * (1 - arms), .1 * shrug);
      for (const [side, s] of [['left', 1], ['right', -1]]) {
        const sway = Math.sin(time * 2.1 + s) * air;
        turn(`${side}Hip`, .1 * fly - .5 * peek + .12 * sway); turn(`${side}Knee`, .2 * fly + .3 * (air - fly) + .1 * sway + .1 * peek);
        turn(`${side}Shoulder`, -.35 * shrug - .5 * peek, 0, s * (.09 + 1.25 * spread + .5 * shrug) + s * .2 * beat);
        turn(`${side}Elbow`, -.12 - 1.1 * shrug * (1 - spread) - .4 * peek);
      }
      turn('rightShoulder', -2.1 * point * (1 - spread), 0, -.35 * point * (1 - spread));
      wavePose(turn, wave, swing, { side: 'left' });
      for (const { wing, s } of wings) { wing.rotation.z = s * (-1.3 * (1 - spread) + .12 * spread); wing.rotation.y = s * (.5 * beat - .08 * (1 - spread)); wing.rotation.x = .05 * Math.sin(time * 1.3 + s) * (1 - spread) + .12 * walk; }
      tail.rotation.x = -.05 + .06 * Math.sin(time * 1.7) - .5 * walk * .5 - .7 * fly; curl.rotation.z = .12 * Math.sin(time * 2.2) + .1 * beat;
      face.update(step, { expression: loki.expression });
    },
    reset() {
      tap.reset(); resetTravel(travel); travel.y = 0; mover.reset(); gait.reset(); face.reset();
      for (const name of LOKI_POSES) shown[name] = 0;
      time = swing = flap = 0; loki.expression = 'smile'; loki.gaze.yaw = loki.gaze.pitch = 0; loki.update(0);
    },
  };
  loki.update(0);
  return loki;
}
