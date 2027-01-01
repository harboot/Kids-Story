import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createHitBox } from '../../core/story-scene.js';
import { headdress, sleeves } from './cast.js';
import { skirt } from './wardrobe.js';
import { TAU, createReaction, lambert } from './props.js';

// Guests of the palace, for the ball and the wedding: ladies and gentlemen with the same
// bodies as the cast. They only move their arms, their heads and themselves as a whole, so a
// guest is a handful of meshes. All of them together are one tap target.
const LADIES = [
  { skin: '#f0c8a4', hair: ['bun', '#c8843a'], gown: 0x6cc0a8, trim: 0xfbf0da, height: 1.72 }, { skin: '#7a4c34', hair: ['long', '#2a1c1a'], gown: 0xf0a04a, trim: 0xfbe4a8, height: 1.78 },
  { skin: '#d8a078', hair: ['long', '#4a2e22'], gown: 0xe884a8, trim: 0xfdf0f4, height: 1.68 }, { skin: '#a86c48', hair: ['bun', '#3a2622'], gown: 0x8a94e0, trim: 0xf0c050, height: 1.76 }, { skin: '#f2d0b4', hair: ['bun', '#d8d2cc'], gown: 0xb05a7a, trim: 0xf6dce4, height: 1.62 },
];
const LORDS = [
  { skin: '#a86c48', hair: ['short', '#2a2024'], coat: '#3f7a86', legs: '#e8dcc0', trim: 0xf0c050, height: 1.86 }, { skin: '#f0c8a4', hair: ['side_parted', '#a85a2a'], coat: '#6a4a94', legs: '#d8d0dc', trim: 0xf6e0a0, height: 1.8, beard: 'mustache' },
  { skin: '#d8a078', hair: ['side_parted', '#3a2622'], coat: '#5a8a4e', legs: '#efe4cc', trim: 0xfbf0da, height: 1.76 }, { skin: '#7a4c34', hair: ['short', '#d8d2cc'], coat: '#a8503e', legs: '#4a3a48', trim: 0xf0c050, height: 1.74, beard: 'beard' },
];
const ELBOW = -.95, ARMS = ['left', 'right'];

function dressLady(tools, look) {
  const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), gown = matte(look.gown), trim = matte(look.trim), gold = lambert(THREE, 0xf6cc58, { emissive: 0x4a3204 });
  skirt(tools, { color: look.gown, hem: look.trim, top: .185, wide: .5, pleats: 10, layers: [[look.trim, .3, .34, .045]] });
  mesh(round, gown, 0, -.06 * k, .012 * k, .18 * k, .17 * k, .145 * k, chest);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; mesh(round, trim, Math.sin(a) * .15 * k, .17 * k, Math.cos(a) * .11 * k, .05 * k, .034 * k, .05 * k, chest); }
  mesh(round, gold, 0, .14 * k, .15 * k, .026 * k, .03 * k, .016 * k, chest);
  for (let i = 0; i < 5; i++) { const a = (i - 2) * .42; mesh(round, i % 2 ? trim : gown, Math.sin(a) * .108 * s, .135 * s, Math.cos(a) * .098 * s, .026 * s, .026 * s, .02 * s, head); } // flowers in her hair
}
function dressLord(tools, look) {
  const { THREE, kit, joint, k } = tools, { mesh, box, round, matte } = kit, chest = joint('chest'), hips = joint('hips'), coat = lambert(THREE, new THREE.Color(look.coat).getHex(), { side: THREE.DoubleSide }), trim = matte(look.trim), white = matte(0xfaf6ee);
  mesh(new THREE.CylinderGeometry(.18 * k, .25 * k, .3 * k, 14, 1, true, .35, TAU - .7), coat, 0, -.07 * k, 0, 1, 1, .85, hips);
  for (const y of [.09, .01, -.07]) mesh(round, trim, 0, y * k, .135 * k, .018 * k, .018 * k, .012 * k, chest);
  for (const side of [-1, 1]) mesh(round, trim, side * .2 * k, .17 * k, 0, .07 * k, .032 * k, .07 * k, chest);
  mesh(box, trim, 0, .01 * k, .128 * k, .05 * k, .34 * k, .016 * k, chest).rotation.z = -.7;
  for (const [y, r] of [[.19, .055], [.15, .042]]) mesh(round, white, 0, y * k, .115 * k, r * k, r * .8 * k, .035 * k, chest);
}

function createGuest(THREE, parent, kit, look, i) {
  const lady = Boolean(look.gown), { height } = look, headSize = 1.2, k = height / 1.82, whole = addGroup(THREE, parent, 'Party guest');
  const rig = createHumanoidCharacter({
    version: 1, id: `guest-${i}`, body: { height, preset: lady ? 'female' : 'normal', headSize }, face: { preset: 'round', expression: 'smile', noseShape: 'button', eyeSize: 1.15, ...(look.beard ? { facialHair: look.beard, facialHairColor: look.hair[1] } : {}) },
    skin: { color: look.skin }, hair: { style: look.hair[0], color: look.hair[1] }, clothing: lady ? sleeves(`#${look.gown.toString(16).padStart(6, '0')}`, '#e8dcd0', '#f0e4d8') : { ...sleeves(look.coat, look.legs, '#3a2a28'), footwear: { style: 'boots', color: '#3a2a28' } },
  });
  whole.add(rig.root);
  const joint = name => rig.joints.get(name), tools = { THREE, kit, joint, k, head: k * headSize };
  (lady ? dressLady : dressLord)(tools, look);
  for (const side of ARMS) joint(`${side}Elbow`).rotation.x += ELBOW;
  // Everything that does not move by itself hangs on the nearest thing that does.
  const live = new Set([whole, joint('head'), ...ARMS.map(side => joint(`${side}Shoulder`))]), parts = [];
  whole.updateWorldMatrix(true, true); whole.traverse(node => { if (node.isMesh) parts.push(node); });
  for (const part of parts) { let owner = part.parent; while (!live.has(owner)) owner = owner.parent; if (owner !== part.parent) owner.attach(part); }
  mergeColoredParts(THREE, whole, { faces: true });
  const [left, right] = ARMS.map(side => ({ joint: joint(`${side}Shoulder`), rest: joint(`${side}Shoulder`).rotation.clone() })), head = joint('head'), rest = head.rotation.clone();
  return { whole, pose({ lift, clap, wave, gaze, sway, turn }, phase) {
    left.joint.rotation.set(left.rest.x - .12 - .8 * clap, left.rest.y, left.rest.z + .1 - .3 * clap - .13 * clap * Math.sin(phase * 1.2));
    right.joint.rotation.set(right.rest.x - .12 - .8 * clap - 1.75 * wave, right.rest.y, right.rest.z - .1 + .3 * clap + .13 * clap * Math.sin(phase * 1.2) - wave * (.35 + .22 * Math.sin(phase * .9)));
    head.rotation.set(rest.x - .36 * gaze + .03 * Math.sin(phase * .2), rest.y + turn, rest.z + .05 * sway);
    whole.position.y = lift; whole.rotation.z = .035 * sway;
  } };
}

/**
 * `spots`: [x, z] of every guest; all look at `focus` (or at `guests.look`, set by the scene).
 * `guests.clap`, `wave`, `gaze` and `hop` are 0..1.
 */
export function createGuests(THREE, scene, kit, { spots, focus = [0, .3], sound = () => {}, cue = 'applause' }) {
  const object = addGroup(THREE, scene, 'Party guests'), hit = createHitBox(THREE, object, { radius: .5, y: 1, name: 'Party guests hit area' }), react = createReaction(() => sound(cue));
  const crowd = spots.map(([x, z], i) => { const group = i % 2 ? LORDS : LADIES, spot = addGroup(THREE, object, 'Guest spot', x, 0, z, Math.atan2(focus[0] - x, focus[1] - z)); return { ...createGuest(THREE, spot, kit, group[(i >> 1) % group.length], i), i }; });
  hit.position.set(spots[0][0], 1, spots[0][1]);
  let time = 0, phase = 0;
  const guests = {
    id: 'company', object, hit, onTap: react.onTap, clap: 0, wave: 0, gaze: 0, hop: 0,
    update(dt) {
      const step = dt > 0 ? dt : 0, amount = react.step(step); time += step; phase += step * 6;
      for (const { pose, i } of crowd) {
        const waves = i % 3 === 1, cheer = Math.max(guests.wave, amount), lively = Math.max(guests.hop, amount);
        pose({ clap: Math.max(guests.clap, waves ? 0 : amount) * (waves ? 1 - cheer : 1), wave: waves ? cheer : 0, gaze: guests.gaze, sway: Math.sin(time * 1.3 + i * 1.9), turn: .22 * Math.sin(time * .45 + i * 2.3) * (1 - guests.gaze), lift: .09 * lively * Math.sin(phase * .6 + i * 1.3) ** 2 }, phase + i * .8);
      }
    },
    reset() { react.reset(); time = phase = 0; guests.clap = guests.wave = guests.gaze = guests.hop = 0; guests.update(0); },
  };
  guests.update(0);
  return guests;
}
