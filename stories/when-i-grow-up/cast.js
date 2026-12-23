import { addGroup } from '../../core/geometry.js';
import { createPerson } from './people.js';

// Who is who in "When I Grow Up": looks for createPerson (people.js).
const curls = [[0, .3, .02], [.09, .27, .06], [-.09, .27, .06], [.14, .2, .02], [-.14, .2, .02], [.08, .28, -.07], [-.08, .28, -.07],
  [.13, .19, -.09], [-.13, .19, -.09], [0, .24, -.13], [.06, .15, -.14], [-.06, .15, -.14]];

/** A firefighter's helmet (or a child's toy one) on a head joint; `s` is the head's scale. */
function fireHelmet({ THREE, kit, joint, head: s }, color, trim = 0xffd84a) {
  const { mesh, box, matte } = kit, red = matte(color), gold = matte(trim);
  const hat = addGroup(THREE, joint('head'), 'Fire helmet', 0, .17 * s, -.005 * s);
  hat.scale.setScalar(s);
  mesh(new THREE.SphereGeometry(.172, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), red, 0, 0, 0, 1, .95, 1.04, hat);
  mesh(new THREE.CylinderGeometry(.215, .225, .022, 14), red, 0, 0, -.03, .94, 1, 1.18, hat);
  mesh(box, gold, 0, .15, -.02, .03, .05, .25, hat);
  for (const x of [-.09, .09]) mesh(box, red, x, .125, -.02, .02, .04, .2, hat).rotation.z = -x * 6;
  mesh(new THREE.CylinderGeometry(.062, .035, .02, 6).rotateX(Math.PI / 2), gold, 0, .085, .168, 1, 1.2, 1, hat);
  mesh(box, matte(0xffffff), 0, .09, .182, .02, .055, .01, hat);
  return hat;
}

/** Turnout gear: coat skirt, reflective bands, belt and radio, and the hose nozzle in the right hand. */
function firefighterGear(tools, helmet) {
  const { THREE, kit, joint, k } = tools, { mesh, box, matte } = kit;
  const coat = matte(0xe2a63c), lime = matte(0xe9f26a), silver = matte(0xe6ecf0), dark = matte(0x2c3440), brass = matte(0xd8a840);
  const band = (name, material, y, radius, height, sz = 1) =>
    mesh(new THREE.CylinderGeometry(radius * k, radius * k, height * k, 12, 1, true), material, 0, y * k, 0, 1, 1, sz, joint(name));
  mesh(new THREE.CylinderGeometry(.172 * k, .215 * k, .24 * k, 12), coat, 0, -.03 * k, 0, 1, 1, .78, joint('hips'));
  band('hips', lime, -.1, .213, .035, .79); band('hips', silver, -.07, .208, .022, .79);
  band('chest', lime, .02, .2, .04, .68); band('chest', silver, .055, .203, .024, .68);
  band('hips', dark, .085, .182, .05, .8);
  mesh(box, brass, 0, .085 * k, .148 * k, .07 * k, .055 * k, .02 * k, joint('hips'));
  mesh(box, dark, -.11 * k, .12 * k, .135 * k, .05 * k, .1 * k, .035 * k, joint('chest')); // radio
  mesh(box, matte(0xb98228), 0, .07 * k, .135 * k, .018 * k, .3 * k, .012 * k, joint('chest')); // coat front
  for (const side of ['left', 'right']) {
    band(`${side}Elbow`, lime, -.17, .064, .035); band(`${side}Elbow`, silver, -.145, .064, .02);
    band(`${side}Knee`, lime, -.13, .078, .035); band(`${side}Knee`, silver, -.105, .078, .02);
    mesh(new THREE.IcosahedronGeometry(.062 * k, 1), dark, 0, -.055 * k, 0, .9, 1.15, .8, joint(`${side}Wrist`)); // gloves
  }
  fireHelmet(tools, helmet);
}

function hoseNozzle({ THREE, kit, joint, k }) {
  const { mesh, matte } = kit;
  const nozzle = addGroup(THREE, joint('rightWrist'), 'Hose nozzle', .03 * k, -.08 * k, .04 * k);
  nozzle.rotation.x = 1.5; // level while the arm aims
  const brass = matte(0xd8a840), red = matte(0xd8362c);
  mesh(new THREE.CylinderGeometry(.045 * k, .045 * k, .3 * k, 8).rotateX(Math.PI / 2), red, 0, 0, .08 * k, 1, 1, 1, nozzle);
  mesh(new THREE.CylinderGeometry(.03 * k, .055 * k, .2 * k, 8).rotateX(Math.PI / 2), brass, 0, 0, .32 * k, 1, 1, 1, nozzle);
  mesh(new THREE.TorusGeometry(.05 * k, .014 * k, 4, 10), brass, 0, 0, .42 * k, 1, 1, 1, nozzle);
  const tip = addGroup(THREE, nozzle, 'Nozzle tip', 0, 0, .44 * k);
  nozzle.visible = false;
  return { nozzle, tip, update(_, person) { nozzle.visible = person.pose('hose') > .15; } };
}

const turnout = Object.freeze({
  top: { style: 'long_sleeve_shirt', color: '#e2a63c' }, bottom: { style: 'trousers', color: '#d79a34' }, footwear: { style: 'boots', color: '#23262e' },
});

export const LOOKS = Object.freeze({
  firefighter: { id: 'firefighter', name: 'Firefighter', height: 2.16, preset: 'female', skin: '#c98a5e',
    hair: { style: 'ponytail', color: '#3a2018' }, clothing: turnout, reactions: ['salute', 'wave'], sounds: ['hello', 'cheer'],
    dress(tools) { firefighterGear(tools, 0xd8362c); return hoseNozzle(tools); } },
  driver: { id: 'fire-driver', name: 'Fire truck driver', height: 1.98, preset: 'muscular', skin: '#8a5a3c',
    hair: { style: 'buzz_cut', color: '#1c1410' }, face: { facialHair: 'mustache', facialHairColor: '#1c1410' }, clothing: turnout, reactions: ['wave', 'salute'], sounds: ['hello', 'cheer'],
    dress(tools) { firefighterGear(tools, 0xf0f0ea); } },
  doctor: { id: 'doctor', name: 'Doctor', height: 2.1, preset: 'slim', skin: '#dda67c', hair: { style: 'side_parted', color: '#2a2024' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#fbfbf8' }, bottom: { style: 'trousers', color: '#4a9ab0' }, footwear: { style: 'shoes', color: '#f4f4f0' } }, reactions: ['wave', 'cheer'],
    dress({ THREE, kit, joint, k, head }) { // white coat, scrubs, glasses, name badge, stethoscope round the neck
      const { mesh, box, matte } = kit, white = matte(0xfbfbf8), teal = matte(0x4a9ab0), dark = matte(0x34404e), silver = matte(0xc8d0d8);
      for (const [from, sweep] of [[.22, Math.PI * 2 - .44]]) mesh(new THREE.CylinderGeometry(.17 * k, .235 * k, .5 * k, 14, 1, true, from, sweep), new THREE.MeshLambertMaterial({ color: 0xfbfbf8, flatShading: true, side: THREE.DoubleSide }), 0, -.16 * k, 0, 1, 1, .82, joint('hips'));
      mesh(box, teal, 0, .12 * k, .118 * k, .09 * k, .22 * k, .02 * k, joint('chest'));
      for (const s of [-1, 1]) {
        mesh(box, white, s * .065 * k, .1 * k, .13 * k, .05 * k, .27 * k, .02 * k, joint('chest')).rotation.z = s * .22;
        mesh(box, matte(0xe4e8ea), s * .12 * k, -.16 * k, .175 * k, .1 * k, .1 * k, .015 * k, joint('hips'));
        mesh(new THREE.TorusGeometry(.036 * head, .006 * head, 4, 12), dark, s * .052 * head, .12 * head, .135 * head, 1, 1, 1, joint('head'));
      }
      mesh(box, dark, 0, .122 * head, .14 * head, .03 * head, .008 * head, .008 * head, joint('head'));
      mesh(box, matte(0xffd24a), .12 * k, .07 * k, .13 * k, .06 * k, .04 * k, .015 * k, joint('chest'));
      const neck = mesh(new THREE.TorusGeometry(.1 * k, .014 * k, 5, 16).rotateX(1.25), dark, 0, .2 * k, .03 * k, 1, 1, 1, joint('chest'));
      neck.scale.z = 1.25;
      const drum = addGroup(THREE, joint('leftWrist'), 'Stethoscope drum', 0, -.14 * k, .03 * k);
      mesh(new THREE.CylinderGeometry(.055 * k, .055 * k, .035 * k, 12), silver, 0, 0, 0, 1, 1, 1, drum);
      drum.visible = false;
      return { drum, update(_, person) { drum.visible = person.pose('listen') > .2; } };
    } },
  nurse: { id: 'nurse', name: 'Nurse', height: 1.74, preset: 'female', skin: '#8a5638', hair: { style: 'bun', color: '#1e1614' },
    clothing: { top: { style: 't_shirt', color: '#f08aa0' }, bottom: { style: 'trousers', color: '#f08aa0' }, footwear: { style: 'shoes', color: '#ffffff' } }, reactions: ['wave', 'clap'],
    dress({ THREE, kit, joint, k }) {
      const { mesh, box, matte } = kit;
      mesh(box, matte(0xffffff), .09 * k, .1 * k, .13 * k, .08 * k, .09 * k, .015 * k, joint('chest'));
      mesh(new THREE.CylinderGeometry(.012 * k, .012 * k, .1 * k, 5), matte(0x4a90d8), .1 * k, .15 * k, .14 * k, 1, 1, 1, joint('chest'));
    } },
  baker: { id: 'baker', name: 'Baker', height: 1.72, preset: 'heavy', skin: '#efc09c', hair: { style: 'short', color: '#8a4a24' }, face: { facialHair: 'mustache', facialHairColor: '#8a4a24' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f4efe4' }, bottom: { style: 'trousers', color: '#5a6a80' }, footwear: { style: 'shoes', color: '#3a2a22' } }, reactions: ['wave', 'clap'],
    dress({ THREE, kit, joint, k, head }) {
      const { mesh, box, round, matte } = kit, white = matte(0xffffff);
      mesh(box, white, 0, -.14 * k, .16 * k, .32 * k, .5 * k, .03 * k, joint('hips'));
      mesh(new THREE.CylinderGeometry(.13 * head, .125 * head, .1 * head, 10), white, 0, .23 * head, 0, 1, 1, 1, joint('head'));
      mesh(round, white, 0, .3 * head, 0, .16 * head, .075 * head, .16 * head, joint('head'));
    } },
  grandma: { id: 'grandma', name: 'Grandma', height: 1.62, preset: 'female', skin: '#e4b090', hair: { style: 'bun', color: '#d8d8de' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#8a6ab0' }, bottom: { style: 'trousers', color: '#6a4a90' }, footwear: { style: 'shoes', color: '#4a3040' } }, reactions: ['wave', 'clap'],
    dress({ THREE, kit, joint, k, head }) {
      const { mesh, matte } = kit;
      mesh(new THREE.CylinderGeometry(.16 * k, .29 * k, .52 * k, 12), matte(0x6a4a90), 0, -.18 * k, 0, 1, 1, .85, joint('hips'));
      for (const x of [-.052, .052]) mesh(new THREE.TorusGeometry(.036 * head, .006 * head, 4, 12), matte(0x4a3040), x * head, .12 * head, .135 * head, 1, 1, 1, joint('head'));
    } },
});

// The two children who visit every job. `hat` puts on a toy version of the job's hat;
// `copies` is the pose they copy when tapped.
const HATS = Object.freeze({
  fire: tools => fireHelmet(tools, 0xef5a4a, 0xffe07a),
  doctor({ THREE, kit, joint, head: s }) { // a toy doctor's headband with a round mirror
    const { mesh, matte } = kit;
    mesh(new THREE.TorusGeometry(.158, .014, 5, 20).rotateX(Math.PI / 2), matte(0xffffff), 0, .19 * s, -.01 * s, s, s, s, joint('head'));
    mesh(new THREE.CylinderGeometry(.052, .052, .02, 12).rotateX(Math.PI / 2), matte(0x8fd0f0), 0, .215 * s, .16 * s, s, s, s, joint('head'));
  },
});
export function childLook(which, { hat, copies }) {
  const girl = which === 'girl';
  return {
    id: girl ? 'girl' : 'boy', name: girl ? 'Girl' : 'Boy', child: true, height: girl ? 1.46 : 1.5, preset: 'normal', headSize: 1.32,
    skin: girl ? '#a86a44' : '#f0c4a0', hair: girl ? { style: 'bald', color: '#241814' } : { style: 'short', color: '#7a4524' }, face: { eyeSize: 1.35 },
    clothing: { top: { style: 't_shirt', color: girl ? '#f27a6a' : '#3fa86a' }, bottom: { style: 'shorts', color: girl ? '#3f78b8' : '#34507a' },
      footwear: { style: 'shoes', color: girl ? '#ffd24a' : '#e8503c' } },
    reactions: [copies, 'wave'], sounds: ['giggle', 'hello'],
    dress(tools) {
      const { THREE, kit, joint, k, head } = tools, { mesh, box, round, matte } = kit;
      if (girl) { // two puffy pigtails, a skirt and a yellow backpack
        const hair = matte(0x241814), tie = matte(0xffd24a);
        mesh(new THREE.SphereGeometry(.158 * head, 10, 6, 0, Math.PI * 2, 0, Math.PI * .55), hair, 0, .14 * head, -.022 * head, 1, 1, 1, joint('head'));
        for (const s of [-1, 1]) {
          mesh(round, tie, s * .15 * head, .13 * head, -.05 * head, .04 * head, .04 * head, .04 * head, joint('head'));
          mesh(round, hair, s * .22 * head, .1 * head, -.055 * head, .085 * head, .1 * head, .085 * head, joint('head'));
        }
        mesh(new THREE.CylinderGeometry(.15 * k, .25 * k, .22 * k, 12), matte(0x3f78b8), 0, -.05 * k, 0, 1, 1, .85, joint('hips'));
      } else for (const [x, y, z] of curls) if (hat !== 'fire' || (y < .22 && z < .03)) mesh(round, matte(0x7a4524), x * head, y * head, z * head, .062 * head, .06 * head, .062 * head, joint('head'));
      const pack = matte(girl ? 0xffd24a : 0x4a90d8);
      mesh(box, pack, 0, .07 * k, -.17 * k, .26 * k, .3 * k, .13 * k, joint('chest'));
      mesh(box, matte(girl ? 0xe8a830 : 0x2f6cae), 0, .01 * k, -.245 * k, .18 * k, .12 * k, .04 * k, joint('chest'));
      for (const x of [-.11, .11]) mesh(box, pack, x * k, .1 * k, .115 * k, .035 * k, .24 * k, .02 * k, joint('chest'));
      HATS[hat]?.(tools);
    },
  };
}

export const createWorker = (THREE, parent, kit, who, options) => createPerson(THREE, parent, kit, LOOKS[who], options);
export const createChild = (THREE, parent, kit, which, { hat, copies = 'cheer', ...options }) =>
  createPerson(THREE, parent, kit, childLook(which, { hat, copies }), options);
