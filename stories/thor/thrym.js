import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { TAU, createInstances, ease, lambert } from './props.js';

// Thrym, king of the frost giants: enormous, vain and silly, never frightening. Pale blue skin,
// a red round nose (he always has a cold), a white beard full of icicles, a patched fur coat
// and a small crown of ice. He sits on his snowy mound (an original design).
//
// Pose channels, blended 0..1 through `travel` or a tap reaction: laugh (his belly shakes),
// point (down at the ground, where he hid the hammer), dream (hands at his cheek, hearts rise),
// tickle (head back before a sneeze), sneeze (head forward), amazed (leans forward, hands up).
export const THRYM_POSES = Object.freeze(['laugh', 'point', 'dream', 'tickle', 'sneeze', 'amazed']);
export const THRYM_SCALE = 3;
const SEAT = 1.42, REACTION = 2.8, SPEED = 1.4, REACTIONS = Object.freeze(['laugh', 'dream']);

export function createThrym(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, round, box } = kit;
  const rig = createHumanoidCharacter({
    version: 1, id: 'thrym',
    body: { preset: 'muscular', height: 2, headSize: 1.35, handSize: 1.25, footSize: 1.25 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', noseSize: 1.2, eyebrowShape: 'natural', eyeSize: 1.15, eyeColor: '#4a78b0', facialHair: 'mustache', facialHairColor: '#e8f2fa' },
    skin: { color: '#a8c6dc' }, hair: { style: 'long', color: '#e2eef8' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#5c6a94', trimColor: '#cfe0f0' }, bottom: { style: 'trousers', color: '#6a5a7c' }, footwear: { style: 'boots', color: '#6a5244', trimColor: '#4a3a34' } },
  });
  const object = addGroup(THREE, scene, 'Thrym', x, 0, z, yaw), body = addGroup(THREE, object, 'Thrym body');
  object.scale.setScalar(THRYM_SCALE); body.add(rig.root);
  const joint = name => rig.joints.get(name), turn = createRigRotator(rig), face = createNpcFace(rig, { initialPhase: 3.1 });
  const white = lambert(THREE, 0xe2eef8), pale = lambert(THREE, 0xc4dcf0), ice = lambert(THREE, 0x9fdcf4, { emissive: 0x1c4a60 }), fur = lambert(THREE, 0xb7a48e), furLight = lambert(THREE, 0xd8c8b0), coat = lambert(THREE, 0x5c6a94);
  const gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 }), leather = lambert(THREE, 0x5a3c30), red = lambert(THREE, 0xe87a74, { emissive: 0x2a0808 }), patch = [0xb8707a, 0x7aa08a, 0xd0a858].map(color => lambert(THREE, color));
  const hips = joint('hips'), chest = joint('chest'), head = joint('head');
  // His round belly under the coat, a wide belt, and patches sewn on with big stitches.
  const belly = addGroup(THREE, hips, 'Giant belly', 0, .2, .05);
  mesh(round, coat, 0, 0, 0, .31, .27, .27, belly);
  mesh(new THREE.TorusGeometry(.3, .035, 6, 20).rotateX(Math.PI / 2), leather, 0, -.05, 0, 1, 1, .87, belly); mesh(box, gold, 0, -.05, .28, .11, .09, .03, belly);
  [[-.14, .1, .2, .08], [.16, .06, .2, .07]].forEach(([px, py, pz, s], i) => { const p = addGroup(THREE, belly, 'Patch', px, py, pz + .005); p.rotation.set(-.35, px * 3, .2 - i * .5); mesh(box, patch[i], 0, 0, 0, s * 1.5, s * 1.5, .03, p); for (const u of [-1, 1]) mesh(box, white, u * s * .75, 0, .017, .03, .012, .006, p); });
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; mesh(round, i % 2 ? fur : furLight, Math.sin(a) * .3, .2 - .03 * Math.cos(a), -.01 + Math.cos(a) * .19, .1, .085, .09, chest); }
  for (const side of ['left', 'right']) { const elbow = joint(`${side}Elbow`), knee = joint(`${side}Knee`); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; mesh(round, i % 2 ? fur : furLight, Math.sin(a) * .07, -.23, Math.cos(a) * .07, .045, .05, .045, elbow); mesh(round, i % 2 ? fur : furLight, Math.sin(a) * .1, -.17, Math.cos(a) * .1, .055, .06, .055, knee); } mesh(box, patch[side === 'left' ? 2 : 1], 0, -.02, .1, .11, .1, .02, knee); }
  // The beard, heavy with icicles; bushy brows; the red nose; big ears; the crown.
  for (const s of [-1, 1]) { mesh(round, white, s * .14, .03, .04, .06, .12, .08, head); mesh(round, white, s * .1, -.06, .09, .09, .1, .08, head); mesh(round, pale, s * .06, -.14, .12, .08, .11, .07, head); mesh(round, white, s * .075, .2, .15, .055, .024, .03, head).rotation.z = -s * .25; mesh(round, lambert(THREE, 0x98b8d0), s * .185, .08, -.01, .035, .06, .045, head); }
  mesh(round, white, 0, -.13, .1, .13, .13, .09, head); mesh(round, white, 0, -.25, .1, .085, .1, .06, head);
  for (let i = 0; i < 7; i++) { const k = i - 3; mesh(new THREE.ConeGeometry(.018, .1 + .05 * (i % 2), 5).rotateX(Math.PI), ice, k * .036, -.3 + Math.abs(k) * .045, .13 - Math.abs(k) * .008, 1, 1, 1, head); }
  const nose = addGroup(THREE, head, 'Giant nose', 0, .06, .165); mesh(round, red, 0, 0, .015, .05, .045, .045, nose);
  mesh(new THREE.CylinderGeometry(.165, .165, .035, 14), ice, 0, .25, -.01, 1, 1, .9, head);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(new THREE.ConeGeometry(.03, i % 2 ? .1 : .16, 4), ice, Math.sin(a) * .155, .3 + (i % 2 ? 0 : .02), -.01 + Math.cos(a) * .14, 1, 1, 1, head); }

  // Pink hearts that rise from him when he dreams.
  const heart = new THREE.Shape(); heart.moveTo(0, -.5); heart.bezierCurveTo(-.9, .1, -.5, .75, 0, .3); heart.bezierCurveTo(.5, .75, .9, .1, 0, -.5);
  const hearts = createInstances(THREE, object, 'Hearts', new THREE.ExtrudeGeometry(heart, { depth: .2, bevelEnabled: false, curveSegments: 5 }), lambert(THREE, 0xf27a9a, { emissive: 0x501828 }), 8);

  const travel = Object.fromEntries(THRYM_POSES.map(name => [name, 0])), shown = { ...travel }, wanted = { ...travel };
  const tap = createTapReaction({ duration: REACTION, variations: REACTIONS.length,
    apply(t, v) { for (const name of REACTIONS) wanted[name] = name === REACTIONS[v] ? hold(t * REACTION, [.05, 1.75], .9) : 0; }, rest() { for (const name of REACTIONS) wanted[name] = 0; } });
  let time = 0, shake = 0, love = 0;
  const thrym = {
    id: 'thrym', name: 'Thrym', object, travel, joint, nose, talking: false, gaze: { yaw: 0, pitch: 0 },
    hit: createHitBox(THREE, object, { y: .8, radius: .72, name: 'Thrym hit area' }),
    /** In turn: a belly laugh, and a dream of Freya. */
    onTap() { const name = REACTIONS[tap.trigger()]; sound(name === 'laugh' ? 'giantLaugh' : 'dream'); return name; },
    update(dt) {
      const step = dt > 0 ? dt : 0; time += step; shake += step * 9; love += step * .42;
      tap.update(step);
      for (const name of REACTIONS) shown[name] += Math.max(-SPEED * step, Math.min(SPEED * step, wanted[name] - shown[name]));
      const p = name => Math.max(travel[name], shown[name]), dream = p('dream') * (1 - travel.tickle), laugh = p('laugh') * (1 - dream), point = p('point'), tickle = p('tickle'), sneeze = p('sneeze'), amazed = p('amazed') * (1 - laugh) * (1 - dream);
      rig.reset();
      const breath = Math.sin(time * 1.3), jolly = Math.sin(shake) * laugh;
      body.position.y = SEAT / THRYM_SCALE - hips.position.y + .012 * jolly;
      for (const [side, s] of [['left', 1], ['right', -1]]) {
        turn(`${side}Hip`, -1.75, 0, s * .22); turn(`${side}Knee`, 1.75);
        const pointing = s < 0 ? point : 0, rest = 1 - Math.max(dream, pointing);
        turn(`${side}Shoulder`, -.62 * rest - 1.75 * dream - .85 * pointing, -s * .55 * dream, s * (.24 * rest + .1 * dream + .2 * pointing));
        turn(`${side}Elbow`, -.75 * rest - 1.75 * dream - .15 * pointing);
      }
      for (const [side, s] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.75 * amazed, 0, s * .45 * amazed); turn(`${side}Elbow`, -.95 * amazed); }
      turn('head', .12 * amazed); turn('spine', .1 * amazed);
      turn('chest', .04 + .02 * breath - .12 * laugh + .03 * jolly - .14 * tickle + .2 * sneeze); turn('spine', .05 * sneeze - .06 * tickle);
      turn('head', .16 + .02 * breath - .3 * laugh + .04 * jolly - .4 * tickle + .3 * sneeze + .14 * point - .22 * dream + thrym.gaze.pitch, .1 * Math.sin(time * .5) * (1 - laugh) + thrym.gaze.yaw, .2 * dream + .04 * Math.sin(time * 1.6) * dream);
      belly.scale.setScalar(1 + .015 * breath + .05 * jolly);
      nose.scale.setScalar(1 + .4 * tickle);
      for (let i = 0; i < 8; i++) { const k = (love + i / 8) % 1; hearts.put(i, [.5 * Math.sin(i * 2.4) + .06 * Math.sin(time * 2 + i), 1.35 + .85 * k, .3 + .12 * Math.cos(i * 1.7)], Math.max(.0001, .11 * dream * Math.sin(Math.PI * k)), [0, .4 * Math.sin(time * 1.5 + i), 0]); }
      face.update(step, { expression: laugh > .4 || tickle > .4 || amazed > .4 ? 'surprised' : 'smile', closed: dream > .5 || sneeze > .4, talking: thrym.talking || laugh > .4 });
    },
    reset() { tap.reset(); face.reset(); for (const name of THRYM_POSES) travel[name] = shown[name] = wanted[name] = 0; time = shake = love = 0; thrym.talking = false; thrym.gaze.yaw = thrym.gaze.pitch = 0; thrym.update(0); },
  };
  thrym.update(0);
  return thrym;
}

/**
 * What the giant talks about, in a thought cloud: `show('hammer' | 'freya')`, or null.
 * Each picture swells and shrinks; a second one waits until the first is gone.
 */
export function createThought(THREE, scene, kit, { x, y, z, yaw = 0, from }) {
  const { mesh, round, box } = kit, cloud = new THREE.MeshBasicMaterial({ color: 0xffffff }), rim = new THREE.MeshBasicMaterial({ color: 0xc8d8f4 });
  const object = addGroup(THREE, scene, 'Thought cloud', x, y, z, yaw), gold = lambert(THREE, 0xe8b23c, { emissive: 0x4a3000 });
  for (const [material, grow, depth] of [[rim, 1.07, -.12], [cloud, 1, 0]]) for (const [px, py, s] of [[0, 0, 1.05], [-.95, .1, .75], [.95, .05, .78], [-.45, .6, .72], [.5, .6, .74], [-.5, -.5, .7], [.5, -.52, .68]]) mesh(round, material, px, py, depth, s * grow, s * grow, .12, object);
  const dots = [.3, .6, .85].map((k, i) => { const dot = addGroup(THREE, scene, 'Thought dot', from[0] + (x - from[0]) * k * .8, from[1] + (y - from[1]) * k * .8, from[2] + (z - from[2]) * k); mesh(round, cloud, 0, 0, 0, .12 + i * .06, .12 + i * .06, .06, dot); return dot; });
  // The hammer under layers of earth.
  const hammer = addGroup(THREE, object, 'Thought of the hammer', 0, 0, .14); const steel = lambert(THREE, 0x9fb0c0, { emissive: 0x28303a });
  mesh(box, steel, 0, .02, .06, .8, .34, .1, hammer); for (const s of [-1, 1]) mesh(box, gold, s * .36, .02, .07, .08, .38, .12, hammer); mesh(box, lambert(THREE, 0x7a4526, { emissive: 0x20100a }), 0, .42, .06, .12, .5, .09, hammer);
  [[.86, 0x8a6a52], [-.36, 0x9a7a60], [-.56, 0x7a5c48]].forEach(([py, color], i) => mesh(box, lambert(THREE, color, { emissive: 0x20180f }), 0, py, .02, i ? 1.7 - i * .3 : 1.1, .13, .06, hammer));
  // Freya: a smiling face, long golden hair, a crown of flowers, her famous necklace, a heart.
  const freya = addGroup(THREE, object, 'Thought of Freya', 0, 0, .14), hair = lambert(THREE, 0xf2c14e, { emissive: 0x4a3408 }), skin = lambert(THREE, 0xf8d2b0, { emissive: 0x3a2c20 }), dark = lambert(THREE, 0x4a3428), rose = lambert(THREE, 0xf07a98, { emissive: 0x48182a });
  mesh(round, hair, 0, .12, 0, .5, .52, .06, freya); for (const s of [-1, 1]) { mesh(round, hair, s * .4, -.32, .01, .17, .42, .06, freya); mesh(round, dark, s * .13, .12, .13, .035, .05, .02, freya); mesh(round, rose, s * .2, -.02, .12, .06, .04, .02, freya); }
  mesh(round, skin, 0, .07, .06, .33, .36, .06, freya); mesh(new THREE.TorusGeometry(.1, .018, 5, 12, Math.PI).rotateZ(Math.PI), rose, 0, -.02, .13, 1, 1, 1, freya);
  for (let i = 0; i < 7; i++) { const a = -1.1 + i * .37; mesh(round, [rose, cloud, gold][i % 3], Math.sin(a) * .42, .16 + Math.cos(a) * .4, .1, .085, .085, .04, freya); }
  mesh(new THREE.TorusGeometry(.2, .035, 5, 14, Math.PI).rotateZ(Math.PI), gold, 0, -.32, .08, 1, 1, 1, freya);
  const pictures = { hammer, freya }; let want = null, current = null, size = 0, time = 0;
  const thought = {
    get showing() { return size > .5 ? current : null; },
    show(name) { want = name; },
    update(dt) {
      const step = dt > 0 ? dt : 0; time += step;
      size = Math.max(0, Math.min(1, size + (current === want && want ? 1 : -1) * step * 2.6)); if (size === 0) current = want;
      const s = ease(size); object.visible = s > .01; object.scale.setScalar(Math.max(.01, s)); object.position.y = y + .06 * Math.sin(time * 1.4);
      dots.forEach((dot, i) => { dot.visible = object.visible; dot.scale.setScalar(Math.max(.01, Math.min(1, s * (1.6 - i * .2)))); });
      for (const name of Object.keys(pictures)) { pictures[name].visible = current === name; pictures[name].rotation.z = .07 * Math.sin(time * 1.8); }
    },
    reset() { want = current = null; size = time = 0; thought.update(0); },
  };
  thought.update(0);
  return thought;
}
