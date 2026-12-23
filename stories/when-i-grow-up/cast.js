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

/** A square graduation cap with a tassel (`s` is the head's scale). */
function squareCap({ THREE, kit, joint, head: s }, color) {
  const { mesh, box, round, matte } = kit, cloth = matte(color), sun = matte(0xffd24a), cap = addGroup(THREE, joint('head'), 'Square cap', 0, .165 * s, -.01 * s); cap.scale.setScalar(s); cap.rotation.x = -.08;
  mesh(new THREE.CylinderGeometry(.168, .176, .1, 14), cloth, 0, .03, 0, 1, 1, 1.03, cap); mesh(box, cloth, 0, .095, 0, .4, .025, .4, cap).rotation.y = .5; mesh(round, sun, 0, .115, 0, .025, .015, .025, cap); mesh(box, sun, .1, .112, .05, .22, .008, .014, cap).rotation.y = -.45; mesh(box, sun, .2, .04, .1, .016, .15, .016, cap); mesh(new THREE.ConeGeometry(.026, .07, 6), sun, .2, -.04, .1, 1, 1, 1, cap);
}

/** Round glasses before the eyes, resting on the nose, their arms on the ears (`s` is the head's scale). */
function roundGlasses({ THREE, kit, joint, head: s }, color, { radius = .041, wire = .007 } = {}) {
  const { mesh, box, matte } = kit, frame = matte(color), glasses = addGroup(THREE, joint('head'), 'Round glasses', 0, .115 * s, .124 * s); glasses.scale.setScalar(s);
  mesh(box, frame, 0, .006, .006, .03, .009, .009, glasses);
  for (const side of [-1, 1]) {
    mesh(new THREE.TorusGeometry(radius, wire, 5, 18), frame, side * .053, 0, 0, 1, 1, 1, glasses);
    mesh(box, frame, side * .119, .006, -.062, .009, .009, .135, glasses).rotation.y = -side * .36;
  }
  return glasses;
}

/** Headphones: a cup on each ear and a band over the hair. */
function headphones({ THREE, kit, joint, head: s }, color) {
  const { mesh, matte } = kit, shell = matte(color), phones = addGroup(THREE, joint('head'), 'Headphones', 0, .088 * s, -.002 * s); phones.scale.setScalar(s);
  for (const side of [-1, 1]) mesh(new THREE.CylinderGeometry(.055, .055, .05, 12).rotateZ(Math.PI / 2), shell, side * .168, 0, 0, 1, 1, 1, phones);
  mesh(new THREE.TorusGeometry(.176, .016, 6, 20, Math.PI), shell, 0, 0, 0, 1, 1.19, 1, phones);
  return phones;
}

/** A straw hat with a ribbon (`s` is the head's scale). */
function strawHat({ THREE, kit, joint, head: s }, ribbon) {
  const { mesh, matte } = kit, straw = matte(0xf0cc70), hat = addGroup(THREE, joint('head'), 'Straw hat', 0, .17 * s, -.01 * s); hat.scale.setScalar(s); hat.rotation.x = -.06;
  mesh(new THREE.CylinderGeometry(.29, .31, .025, 16), straw, 0, 0, 0, 1, 1, 1, hat); mesh(new THREE.CylinderGeometry(.13, .17, .15, 14), straw, 0, .08, 0, 1, 1, 1.03, hat); mesh(new THREE.CylinderGeometry(.166, .174, .045, 14), matte(ribbon), 0, .035, 0, 1, 1, 1.03, hat);
}
/** Dungarees: a bib with a pocket and two straps. */
function dungarees({ THREE, kit, joint, k }, color, pocket) {
  const { mesh, box, round, matte } = kit, blue = matte(color); mesh(box, blue, 0, .03 * k, .14 * k, .23 * k, .22 * k, .03 * k, joint('chest')); mesh(box, matte(pocket), 0, .03 * k, .158 * k, .12 * k, .09 * k, .01 * k, joint('chest'));
  for (const x of [-.09, .09]) { mesh(box, blue, x * k, .17 * k, .12 * k, .04 * k, .12 * k, .03 * k, joint('chest')); mesh(box, blue, x * k, .1 * k, -.13 * k, .04 * k, .28 * k, .02 * k, joint('chest')); mesh(round, matte(0xffd23a), x * k, .125 * k, .16 * k, .018 * k, .018 * k, .01 * k, joint('chest')); } mesh(new THREE.CylinderGeometry(.196 * k, .19 * k, .14 * k, 14, 1, true), blue, 0, .02 * k, 0, 1, 1, .74, joint('spine'));
}

/** A chef's tall hat: a band and three soft puffs, `tall` high (`s` is the head's scale). */
function chefHat({ THREE, kit, joint, head: s }, tall = 1) {
  const { mesh, round, matte } = kit, white = matte(0xffffff), hat = addGroup(THREE, joint('head'), 'Chef hat', 0, .15 * s, -.012 * s); hat.scale.setScalar(s);
  mesh(new THREE.CylinderGeometry(.166, .162, .13 * tall, 14), white, 0, .065 * tall, 0, 1, 1, 1.03, hat); for (let i = 0; i < 5; i++) mesh(round, white, Math.sin(i * 1.257) * .09, .17 * tall, Math.cos(i * 1.257) * .09, .11, .085 * tall, .11, hat); mesh(round, white, 0, .22 * tall, 0, .13, .08 * tall, .13, hat);
}

/** A builder's hard hat with a peak and a ridge (`s` is the head's scale). */
function hardHat({ THREE, kit, joint, head: s }, color) {
  const { mesh, box, matte } = kit, shell = matte(color), hat = addGroup(THREE, joint('head'), 'Hard hat', 0, .165 * s, -.005 * s); hat.scale.setScalar(s);
  mesh(new THREE.SphereGeometry(.176, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), shell, 0, 0, 0, 1, .86, 1.06, hat); mesh(new THREE.CylinderGeometry(.186, .192, .022, 14), shell, 0, 0, 0, 1, 1, 1.06, hat);
  mesh(new THREE.CylinderGeometry(.13, .15, .02, 12, 1, false, -Math.PI / 2, Math.PI), shell, 0, 0, .13, 1.05, 1, 1, hat).rotation.x = .14; mesh(box, shell, 0, .14, -.01, .05, .05, .26, hat); mesh(box, matte(0xffffff), 0, .07, .176, .07, .05, .012, hat);
}

/** A peaked cap with a gold badge, for the police and the pilots (`s` is the head's scale). */
function policeCap({ THREE, kit, joint, head: s }, color) {
  const { mesh, matte } = kit, blue = matte(color), dark = matte(0x1c2a44), gold = matte(0xffd23a);
  const cap = addGroup(THREE, joint('head'), 'Police cap', 0, .19 * s, -.01 * s);
  cap.scale.setScalar(s); cap.rotation.x = -.06;
  mesh(new THREE.CylinderGeometry(.155, .15, .06, 14), dark, 0, .02, 0, 1, 1, 1.05, cap);
  mesh(new THREE.CylinderGeometry(.215, .158, .075, 14), blue, 0, .085, 0, 1, 1, 1.02, cap); mesh(new THREE.CylinderGeometry(.18, .215, .03, 14), blue, 0, .135, 0, 1, 1, 1.02, cap);
  mesh(new THREE.CylinderGeometry(.13, .14, .016, 12, 1, false, -Math.PI / 2, Math.PI), dark, 0, -.005, .1, 1.05, 1, 1, cap).rotation.x = .22;
  mesh(new THREE.CylinderGeometry(.04, .03, .02, 6).rotateX(Math.PI / 2), gold, 0, .07, .175, 1, 1.15, 1, cap);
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
      // What he takes in his right hand for a check-up; they point along the fingers (-y), `tip` is the working end.
      const tool = (label, tip, build) => { const g = addGroup(THREE, joint('rightWrist'), label, 0, -.1 * k, .02 * k), end = addGroup(THREE, g, `${label} tip`, 0, -tip, 0); g.visible = false; build(g); return { object: g, tip: end }; };
      const rod = (parent, material, y, top, bottom, h) => mesh(new THREE.CylinderGeometry(top, bottom, h, 10), material, 0, -y, 0, 1, 1, 1, parent);
      const coral = matte(0xf0604a), blue = matte(0x3f8ae0), gold = matte(0xffd24a);
      const beamMaterial = new THREE.MeshBasicMaterial({ color: 0xfff2a0, transparent: true, opacity: .34, depthWrite: false, side: THREE.DoubleSide });
      const pinkMaterial = matte(0xff8ab8), clear = new THREE.MeshLambertMaterial({ color: 0xe4f6ff, transparent: true, opacity: .45, depthWrite: false });
      const tools = {
        torch: tool('Torch', .24, g => {
          rod(g, blue, .07, .035, .035, .22); rod(g, gold, .205, .04, .06, .07); mesh(new THREE.CylinderGeometry(.05, .05, .012, 12), new THREE.MeshBasicMaterial({ color: 0xfffbe0 }), 0, -.245, 0, 1, 1, 1, g).name = 'Torch light';
          const beam = mesh(new THREE.CylinderGeometry(.045, .13, .3, 14, 1, true), beamMaterial, 0, -.4, 0, 1, 1, 1, g); beam.name = 'Torch beam';
        }),
        hammer: tool('Reflex hammer', .3, g => { rod(g, silver, .13, .014, .018, .34); mesh(new THREE.CylinderGeometry(.05, .05, .2, 10).rotateX(Math.PI / 2), coral, 0, -.3, 0, 1, 1, 1, g); mesh(new THREE.CylinderGeometry(.053, .053, .03, 10).rotateX(Math.PI / 2), gold, 0, -.3, 0, 1, 1, 1, g); }),
        syringe: tool('Toy syringe', .36, g => {
          const glass = rod(g, clear, .13, .055, .055, .24); glass.name = 'Syringe glass'; rod(g, silver, .005, .075, .075, .02); rod(g, blue, .26, .055, .03, .04); rod(g, silver, .315, .009, .007, .09);
          const medicine = addGroup(THREE, g, 'Syringe medicine', 0, -.24, 0); mesh(new THREE.CylinderGeometry(.045, .045, .2, 10).translate(0, .1, 0), pinkMaterial, 0, 0, 0, 1, 1, 1, medicine);
          const plunger = addGroup(THREE, g, 'Syringe plunger'); rod(plunger, blue, -.02, .018, .018, .16); rod(plunger, blue, -.1, .06, .06, .025);
          g.userData.press = amount => { medicine.scale.y = 1 - .92 * amount; plunger.position.y = -.1 * amount; };
        }),
      };
      return { drum, tools, /** The tool in his hand while he reaches out: a key of `tools`. */ holding: null,
        update(_, person) { drum.visible = person.pose('listen') > .2; for (const key in tools) tools[key].object.visible = person.gear.holding === key && person.pose('reach') > .2; },
        reset() { this.holding = null; tools.syringe.object.userData.press(0); } };
    } },
  nurse: { id: 'nurse', name: 'Nurse', height: 1.74, preset: 'female', skin: '#8a5638', hair: { style: 'bun', color: '#1e1614' },
    clothing: { top: { style: 't_shirt', color: '#f08aa0' }, bottom: { style: 'trousers', color: '#f08aa0' }, footwear: { style: 'shoes', color: '#ffffff' } }, reactions: ['wave', 'clap'],
    dress({ THREE, kit, joint, k }) {
      const { mesh, box, matte } = kit;
      mesh(box, matte(0xffffff), .09 * k, .1 * k, .13 * k, .08 * k, .09 * k, .015 * k, joint('chest'));
      mesh(new THREE.CylinderGeometry(.012 * k, .012 * k, .1 * k, 5), matte(0x4a90d8), .1 * k, .15 * k, .14 * k, 1, 1, 1, joint('chest'));
    } },
  police: { id: 'police-officer', name: 'Police officer', height: 2.1, preset: 'normal', skin: '#7a4c32', hair: { style: 'buzz_cut', color: '#1a1412' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#2f62b8' }, bottom: { style: 'trousers', color: '#1f2f54' }, footwear: { style: 'boots', color: '#1c1e26' } }, reactions: ['salute', 'wave'], sounds: ['hello', 'cheer'],
    dress(tools) { // bright vest with silver bands, white gloves, belt with radio, whistle on a cord
      const { THREE, kit, joint, k, head } = tools, { mesh, box, round, matte } = kit, lime = matte(0xd8f04a), silver = matte(0xeef2f4), dark = matte(0x1c2230), white = matte(0xffffff), gold = matte(0xffd23a);
      const ring = (name, material, y, top, bottom, h, sz) => mesh(new THREE.CylinderGeometry(top * k, bottom * k, h * k, 14, 1, true), material, 0, y * k, 0, 1, 1, sz, joint(name));
      ring('chest', lime, .05, .213, .2, .3, .7); ring('chest', silver, .01, .207, .206, .045, .72); ring('spine', lime, .02, .195, .19, .14, .72);
      for (const s of [-1, 1]) mesh(box, silver, s * .095 * k, .11 * k, .147 * k, .035 * k, .19 * k, .012 * k, joint('chest'));
      ring('hips', dark, .07, .186, .186, .055, .78); mesh(box, gold, 0, .07 * k, .148 * k, .07 * k, .05 * k, .02 * k, joint('hips')); mesh(box, dark, .18 * k, .03 * k, .03 * k, .05 * k, .13 * k, .07 * k, joint('hips'));
      for (const side of ['left', 'right']) mesh(round, white, 0, -.06 * k, 0, .055 * k, .075 * k, .05 * k, joint(`${side}Wrist`));
      const whistle = addGroup(THREE, joint('rightWrist'), 'Whistle', 0, -.12 * k, .03 * k); mesh(round, gold, 0, 0, 0, .035 * k, .035 * k, .03 * k, whistle); mesh(box, gold, 0, .01 * k, .045 * k, .03 * k, .02 * k, .06 * k, whistle);
      whistle.visible = false;
      policeCap(tools, 0x2f62b8);
      return { update(_, person) { whistle.visible = person.pose('whistle') > .2; } };
    } },
  pilot: { id: 'pilot', name: 'Pilot', height: 2.1, preset: 'slim', skin: '#c98f68', hair: { style: 'bun', color: '#2a1a16' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#27407a' }, bottom: { style: 'trousers', color: '#1e2f5c' }, footwear: { style: 'shoes', color: '#1a1c24' } }, reactions: ['wave', 'salute'], sounds: ['hello', 'radio'],
    dress(tools) { // jacket with gold stripes and buttons, white shirt and tie, cap, a headset for the flight
      const { THREE, kit, joint, k, head } = tools, { mesh, box, round, matte } = kit, navy = matte(0x27407a), gold = matte(0xffd23a), white = matte(0xffffff), dark = matte(0x1a2440), red = matte(0xe8503c);
      mesh(new THREE.CylinderGeometry(.172 * k, .2 * k, .16 * k, 12), navy, 0, -.01 * k, 0, 1, 1, .8, joint('hips'));
      mesh(box, white, 0, .13 * k, .118 * k, .1 * k, .2 * k, .02 * k, joint('chest')); mesh(box, red, 0, .1 * k, .134 * k, .035 * k, .19 * k, .012 * k, joint('chest'));
      for (const s of [-1, 1]) {
        mesh(box, navy, s * .07 * k, .11 * k, .13 * k, .05 * k, .25 * k, .022 * k, joint('chest')).rotation.z = s * .2; mesh(box, gold, s * .13 * k, .235 * k, 0, .09 * k, .02 * k, .07 * k, joint('chest'));
        for (const y of [.02, -.05]) mesh(round, gold, s * .045 * k, y * k, .145 * k, .013 * k, .013 * k, .01 * k, joint('chest'));
      }
      mesh(box, gold, .1 * k, .13 * k, .15 * k, .075 * k, .02 * k, .01 * k, joint('chest')); // little wings
      for (const side of ['left', 'right']) for (const y of [-.17, -.2, -.23]) mesh(new THREE.CylinderGeometry(.052 * k, .052 * k, .014 * k, 10, 1, true), gold, 0, y * k, 0, 1, 1, 1, joint(`${side}Elbow`));
      policeCap(tools, 0xffffff);
      const headset = addGroup(THREE, joint('head'), 'Headset'); headset.visible = false;
      for (const s of [-1, 1]) mesh(round, dark, s * .165 * head, .1 * head, 0, .04 * head, .065 * head, .06 * head, headset); mesh(new THREE.TorusGeometry(.175 * head, .014 * head, 5, 16, Math.PI), dark, 0, .15 * head, -.03 * head, 1, 1.35, 1, headset);
      mesh(box, dark, .13 * head, .03 * head, .12 * head, .015 * head, .015 * head, .16 * head, headset).rotation.y = -.5; mesh(round, red, .08 * head, .025 * head, .19 * head, .02 * head, .018 * head, .018 * head, headset);
      return { headset, reset() { headset.visible = false; } };
    } },
  marshaller: { id: 'marshaller', name: 'Marshaller', height: 1.78, preset: 'normal', skin: '#8a5a3c', hair: { style: 'buzz_cut', color: '#1a1412' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f07a2a' }, bottom: { style: 'trousers', color: '#3a4a66' }, footwear: { style: 'boots', color: '#2a2a30' } }, reactions: ['wave', 'cheer'],
    dress({ THREE, kit, joint, k, head }) { // bright vest, ear defenders, two glowing wands
      const { mesh, round, matte } = kit, glow = new THREE.MeshLambertMaterial({ color: 0xffc04a, emissive: 0xf08a10 }), silver = matte(0xeef2f4), yellow = matte(0xffd23a);
      for (const y of [.02, .1]) mesh(new THREE.CylinderGeometry(.205 * k, .205 * k, .035 * k, 14, 1, true), silver, 0, y * k, 0, 1, 1, .7, joint('chest'));
      for (const s of [-1, 1]) mesh(round, yellow, s * .165 * head, .1 * head, 0, .04 * head, .06 * head, .055 * head, joint('head')); mesh(new THREE.TorusGeometry(.165 * head, .014 * head, 5, 14, Math.PI), yellow, 0, .13 * head, 0, 1, 1.25, 1, joint('head'));
      for (const side of ['left', 'right']) { mesh(new THREE.CylinderGeometry(.03 * k, .04 * k, .42 * k, 8), glow, 0, -.32 * k, .02 * k, 1, 1, 1, joint(`${side}Wrist`)); }
    } },
  builder: { id: 'builder', name: 'Builder', height: 2.1, preset: 'normal', skin: '#e0a880', hair: { style: 'short', color: '#8a4a24' }, face: { facialHair: 'mustache' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#d8524a' }, bottom: { style: 'trousers', color: '#3f6aa0' }, footwear: { style: 'boots', color: '#8a5a34' } }, reactions: ['wave', 'cheer'],
    dress(tools) { // hard hat, orange vest with silver bands, tool belt, gloves; a hammer for his hand
      const { THREE, kit, joint, k } = tools, { mesh, box, round, matte } = kit, orange = matte(0xff8a2a), silver = matte(0xf0f4f4), leather = matte(0x9a6438), grey = matte(0xa8b2ba), wood = matte(0xd8a060);
      const ring = (name, material, y, top, bottom, h, sz) => mesh(new THREE.CylinderGeometry(top * k, bottom * k, h * k, 14, 1, true), material, 0, y * k, 0, 1, 1, sz, joint(name));
      ring('chest', orange, .05, .213, .2, .3, .7); ring('chest', silver, .01, .207, .206, .045, .72); ring('spine', orange, .02, .195, .19, .14, .72); for (const s of [-1, 1]) mesh(box, silver, s * .095 * k, .11 * k, .147 * k, .035 * k, .19 * k, .012 * k, joint('chest'));
      ring('hips', leather, .06, .188, .188, .06, .8); mesh(box, matte(0xffd23a), 0, .06 * k, .15 * k, .07 * k, .055 * k, .02 * k, joint('hips'));
      for (const s of [-1, 1]) mesh(box, leather, s * .17 * k, -.02 * k, .06 * k, .06 * k, .14 * k, .13 * k, joint('hips')); mesh(box, matte(0xe8503c), .17 * k, .08 * k, .09 * k, .025 * k, .1 * k, .025 * k, joint('hips')); mesh(box, matte(0xffd23a), .17 * k, .08 * k, .04 * k, .025 * k, .12 * k, .025 * k, joint('hips'));
      for (const side of ['left', 'right']) mesh(round, matte(0xffd884), 0, -.06 * k, 0, .055 * k, .075 * k, .05 * k, joint(`${side}Wrist`));
      hardHat(tools, 0xffd23a);
      const hammer = addGroup(THREE, joint('rightWrist'), 'Hammer', 0, -.1 * k, .02 * k); hammer.visible = false; mesh(new THREE.CylinderGeometry(.02, .024, .36, 8), wood, 0, -.13, 0, 1, 1, 1, hammer); mesh(box, grey, 0, -.3, .02, .09, .09, .26, hammer);
      const tip = addGroup(THREE, hammer, 'Hammer tip', 0, -.3, 0);
      return { tip, /** The hammer is in his hand while he reaches out. */ holding: false, update(_, person) { hammer.visible = Boolean(person.gear.holding) && person.pose('reach') > .2; }, reset() { this.holding = false; } };
    } },
  'digger-driver': { id: 'digger-driver', name: 'Digger driver', height: 1.74, preset: 'female', skin: '#6a4028', hair: { style: 'bun', color: '#161012' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#4ab0a8' }, bottom: { style: 'trousers', color: '#3a4a66' }, footwear: { style: 'boots', color: '#6a4a34' } }, reactions: ['wave', 'cheer'],
    dress(tools) { const { THREE, kit, joint, k } = tools; kit.mesh(new THREE.CylinderGeometry(.208 * k, .198 * k, .28 * k, 14, 1, true), kit.matte(0xff8a2a), 0, .05 * k, 0, 1, 1, .7, joint('chest')); kit.mesh(new THREE.CylinderGeometry(.21 * k, .208 * k, .04 * k, 14, 1, true), kit.matte(0xf0f4f4), 0, .01 * k, 0, 1, 1, .72, joint('chest')); hardHat(tools, 0xffffff); } },
  'it-engineer': { id: 'it-engineer', name: 'IT engineer', height: 2.1, preset: 'female', skin: '#e0ac80', hair: { style: 'ponytail', color: '#3a2030' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#6a5ad0' }, bottom: { style: 'trousers', color: '#2f3a68' }, footwear: { style: 'shoes', color: '#ffffff' } }, reactions: ['wave', 'cheer'],
    dress(tools) { // round glasses, headphones, a hoodie with a pocket and bright code lines
      const { THREE, kit, joint, k } = tools, { mesh, box, round, matte } = kit, sun = matte(0xffd24a), teal = matte(0x4ae0d0), dark = matte(0x2a2348), white = matte(0xffffff);
      roundGlasses(tools, 0x2a2348); headphones(tools, 0xffd24a); for (const side of [-1, 1]) mesh(box, dark, side * .015 * k, .17 * k, .15 * k, .012 * k, .1 * k, .012 * k, joint('chest'));
      mesh(new THREE.TorusGeometry(.12, .05, 6, 14).rotateX(Math.PI / 2), matte(0x5a4abc), 0, .2 * k, -.02 * k, k, k, k * .9, joint('chest'));
      [[-.05, .1, .12, teal], [.02, .05, .16, sun], [-.03, 0, .1, white]].forEach(([x, y, w, m]) => mesh(box, m, x * k, y * k, .15 * k, w * k, .022 * k, .012 * k, joint('chest'))); mesh(box, matte(0x5a4abc), 0, .01 * k, .135 * k, .2 * k, .11 * k, .03 * k, joint('spine')); mesh(round, teal, .16 * k, .02 * k, .06 * k, .03 * k, .05 * k, .03 * k, joint('hips'));
    } },
  coder: { id: 'coder', name: 'Coder', height: 1.74, preset: 'normal', skin: '#6a4430', hair: { style: 'short', color: '#17110f' }, face: { facialHair: 'beard' },
    clothing: { top: { style: 't_shirt', color: '#4ab88a' }, bottom: { style: 'trousers', color: '#5a6288' }, footwear: { style: 'shoes', color: '#f58a78' } }, reactions: ['wave', 'cheer'],
    dress({ kit, joint, k }) { kit.mesh(kit.box, kit.matte(0xffd24a), 0, .06 * k, .14 * k, .12 * k, .1 * k, .015 * k, joint('chest')); } },
  chef: { id: 'chef', name: 'Chef', height: 2.1, preset: 'heavy', skin: '#eab88c', hair: { style: 'short', color: '#241a1c' }, face: { facialHair: 'mustache' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#ffffff' }, bottom: { style: 'trousers', color: '#4a5468' }, footwear: { style: 'shoes', color: '#2a2a34' } }, reactions: ['wave', 'cheer'],
    dress(tools) { // tall hat, red scarf, two rows of buttons, a red apron with a towel
      const { THREE, kit, joint, k } = tools, { mesh, box, round, matte } = kit, red = matte(0xe0503c), gold = matte(0xffd24a);
      chefHat(tools, 1.5); mesh(new THREE.TorusGeometry(.1, .035, 6, 14).rotateX(Math.PI / 2), red, 0, .215 * k, .01 * k, k, k, k, joint('chest')); mesh(new THREE.ConeGeometry(.05, .12, 4).rotateX(Math.PI), red, 0, .15 * k, .15 * k, k, k, k * .5, joint('chest'));
      for (const s of [-1, 1]) for (const y of [.09, .03, -.03]) mesh(round, gold, s * .06 * k, y * k, .165 * k, .014 * k, .014 * k, .01 * k, joint('chest'));
      mesh(new THREE.CylinderGeometry(.215 * k, .235 * k, .5 * k, 14, 1, true, -1.35, 2.7), new THREE.MeshLambertMaterial({ color: 0xe0503c, side: THREE.DoubleSide }), 0, -.16 * k, .01 * k, 1, 1, .85, joint('hips')); mesh(new THREE.CylinderGeometry(.215 * k, .215 * k, .05 * k, 14, 1, true), matte(0xb83c2c), 0, .09 * k, 0, 1, 1, .85, joint('hips')); mesh(box, matte(0xfff4d8), .17 * k, -.04 * k, .12 * k, .1 * k, .22 * k, .03 * k, joint('hips'));
    } },
  'kitchen-helper': { id: 'kitchen-helper', name: 'Kitchen helper', height: 1.74, preset: 'female', skin: '#7a4c34', hair: { style: 'bun', color: '#1c1412' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f8f4ea' }, bottom: { style: 'trousers', color: '#4a5a6a' }, footwear: { style: 'shoes', color: '#3a7a4a' } }, reactions: ['wave', 'clap'],
    dress({ THREE, kit, joint, k, head: s }) { // a green headscarf and apron, a long wooden spoon
      const { mesh, box, round, matte } = kit, green = matte(0x4a9a58), wood = matte(0xd8a060); mesh(new THREE.SphereGeometry(.17, 12, 5, 0, Math.PI * 2, 0, Math.PI * .42), green, 0, .11 * s, -.02 * s, s, s, s, joint('head')); mesh(box, green, 0, .04 * k, .135 * k, .24 * k, .3 * k, .02 * k, joint('chest')); mesh(box, green, 0, -.14 * k, .15 * k, .34 * k, .5 * k, .03 * k, joint('hips'));
      const spoon = addGroup(THREE, joint('rightWrist'), 'Spoon', 0, -.1 * k, .02 * k); mesh(new THREE.CylinderGeometry(.014, .014, .5, 6), wood, 0, -.16, 0, 1, 1, 1, spoon); mesh(round, wood, 0, -.42, 0, .05, .07, .03, spoon);
    } },
  farmer: { id: 'farmer', name: 'Farmer', height: 2.1, preset: 'female', skin: '#c88a5c', hair: { style: 'long', color: '#5a3420' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#e8604a' }, bottom: { style: 'trousers', color: '#3f70b0' }, footwear: { style: 'boots', color: '#5a8a3a' } }, reactions: ['wave', 'cheer'],
    dress(tools) { // straw hat, dungarees, a seed bag; a watering can or a carrot in her hand
      const { THREE, kit, joint, k } = tools, { mesh, box, round, matte } = kit, blue = matte(0x5ab0e8), dark = matte(0x3a80b8); strawHat(tools, 0xe8503c); dungarees(tools, 0x3f70b0, 0xffd23a);
      mesh(round, matte(0xd8b080), -.21 * k, -.02 * k, .05 * k, .09 * k, .13 * k, .11 * k, joint('hips')); mesh(box, matte(0xb88a58), .02 * k, .09 * k, .16 * k, .035 * k, .44 * k, .012 * k, joint('chest')).rotation.z = .75;
      const can = addGroup(THREE, joint('rightWrist'), 'Watering can', 0, -.12 * k, 0); can.rotation.x = Math.PI / 2; can.visible = false; mesh(new THREE.TorusGeometry(.13, .02, 5, 12, Math.PI).rotateY(Math.PI / 2), dark, 0, -.13, 0, 1, 1, 1, can); mesh(new THREE.CylinderGeometry(.15, .17, .28, 12), blue, 0, -.27, 0, 1, 1, 1, can); mesh(new THREE.CylinderGeometry(.03, .04, .42, 7).rotateX(.95), blue, 0, -.2, .3, 1, 1, 1, can); mesh(new THREE.CylinderGeometry(.09, .04, .07, 10).rotateX(.95), dark, 0, -.07, .48, 1, 1, 1, can);
      const tip = addGroup(THREE, can, 'Can tip', 0, -.06, .52), carrot = addGroup(THREE, joint('rightWrist'), 'Carrot in hand', 0, -.13 * k, .03 * k); carrot.visible = false; mesh(new THREE.ConeGeometry(.055, .32, 8), matte(0xff8a2a), 0, 0, .1, 1, 1, 1, carrot).rotation.x = Math.PI / 2; for (const x of [-.04, 0, .04]) mesh(new THREE.ConeGeometry(.022, .16, 4), matte(0x4fae48), x, 0, -.12, 1, 1, 1, carrot).rotation.set(-Math.PI / 2, 0, x * 4);
      return { tip, /** What her right hand holds: 'can' (while she reaches out), 'carrot' (while she eats) or null. */ holding: null, update(_, person) { can.visible = person.gear.holding === 'can' && person.pose('reach') > .2; carrot.visible = person.gear.holding === 'carrot' && person.pose('whistle') > .15; }, reset() { this.holding = null; } };
    } },
  farmhand: { id: 'farmhand', name: 'Farmhand', height: 1.74, preset: 'normal', skin: '#f0c4a0', hair: { style: 'short', color: '#c87a3a' }, face: { facialHair: 'beard', facialHairColor: '#c87a3a' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f4d870' }, bottom: { style: 'trousers', color: '#6a5a48' }, footwear: { style: 'boots', color: '#4a3a30' } }, reactions: ['wave', 'cheer'], dress(tools) { strawHat(tools, 0x3f9a4a); dungarees(tools, 0x6a5a48, 0xe8604a); } },
  teacher: { id: 'teacher', name: 'Teacher', height: 2.1, preset: 'slim', skin: '#8a5a3c', hair: { style: 'short', color: '#2a2024' }, face: { facialHair: 'goatee' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f4f0e4' }, bottom: { style: 'trousers', color: '#8a6a4a' }, footwear: { style: 'shoes', color: '#5a3a2a' } }, reactions: ['wave', 'cheer'],
    dress(tools) { // round glasses, a green knitted vest, a red bow tie; chalk or an open book in his hands
      const { THREE, kit, joint, k } = tools, { mesh, box, round, matte } = kit, green = matte(0x3f9a7a), light = matte(0x6ac4a0), red = matte(0xe8503c), white = matte(0xffffff);
      roundGlasses(tools, 0x33262a); for (const side of [-1, 1]) mesh(new THREE.ConeGeometry(.04, .08, 4).rotateZ(side * Math.PI / 2), red, side * .035 * k, .205 * k, .13 * k, k, k, k * .5, joint('chest')); mesh(round, red, 0, .205 * k, .135 * k, .016 * k, .02 * k, .014 * k, joint('chest'));
      const ring = (name, material, y, top, bottom, h, sz) => mesh(new THREE.CylinderGeometry(top * k, bottom * k, h * k, 14, 1, true), material, 0, y * k, 0, 1, 1, sz, joint(name)); ring('chest', green, .03, .213, .2, .28, .7); ring('chest', light, .04, .214, .21, .04, .715); ring('spine', green, .02, .197, .194, .15, .73); ring('spine', light, -.04, .198, .197, .03, .74); mesh(box, matte(0xffd24a), .1 * k, .11 * k, .148 * k, .02 * k, .09 * k, .012 * k, joint('chest'));
      const chalk = mesh(new THREE.CylinderGeometry(.018, .018, .13, 7), white, 0, -.16 * k, .02 * k, 1, 1, 1, joint('rightWrist')); chalk.name = 'Chalk'; chalk.visible = false;
      const book = addGroup(THREE, joint('chest'), 'Story book', 0, .02 * k, .5 * k); book.rotation.x = -.95; book.visible = false; for (const side of [-1, 1]) { const half = addGroup(THREE, book, 'Book half'); half.rotation.y = -side * .3; mesh(box, red, side * .16, 0, -.015, .32, .42, .02, half); mesh(box, white, side * .155, 0, .008, .29, .38, .03, half); for (let i = 0; i < 4; i++) mesh(box, light, side * .155, .12 - i * .08, .026, .2, .02, .004, half); }
      return { /** 'chalk' (shown while he reaches out), 'book' (while he carries) or null. */ holding: null, update(_, person) { chalk.visible = person.gear.holding === 'chalk' && person.pose('reach') > .15; book.visible = person.gear.holding === 'book' && person.pose('carry') > .3; }, reset() { this.holding = null; } };
    } },
  'shy-pupil': { id: 'shy-pupil', name: 'Shy pupil', child: true, height: 1.44, preset: 'normal', headSize: 1.32, skin: '#c89068', hair: { style: 'short', color: '#1c1618' }, face: { eyeSize: 1.35 },
    clothing: { top: { style: 't_shirt', color: '#5a9ae0' }, bottom: { style: 'shorts', color: '#c87a4a' }, footwear: { style: 'shoes', color: '#ffffff' } }, reactions: ['wave', 'clap'], sounds: ['hello', 'giggle'],
    dress(tools) { const { kit, joint, k } = tools, { mesh, box, matte } = kit; roundGlasses(tools, 0xe8503c, { radius: .044, wire: .008 }); mesh(box, matte(0xffd24a), 0, .05 * k, .15 * k, .3 * k, .05 * k, .012 * k, joint('chest')); } },
  astronaut: { id: 'astronaut', name: 'Astronaut', height: 2.1, preset: 'normal', skin: '#e0ac80', hair: { style: 'short', color: '#4a2c1c' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f4f6fa' }, bottom: { style: 'trousers', color: '#f4f6fa' }, footwear: { style: 'shoes', color: '#8a96aa' } }, reactions: ['wave', 'cheer'], sounds: ['radio', 'cheer'],
    dress({ THREE, kit, joint, k, head: s }) { // a round helmet with a clear visor, a pack with jets, a panel of buttons, orange bands; a spanner to mend with
      const { mesh, box, round, matte } = kit, white = matte(0xf4f6fa), orange = matte(0xff8a4a), grey = matte(0x9aa6b8), dark = matte(0x33405c), sun = matte(0xffd24a), ring = (name, material, y, top, bottom, h, sz = 1) => mesh(new THREE.CylinderGeometry(top * k, bottom * k, h * k, 14), material, 0, y * k, 0, 1, 1, sz, joint(name));
      const helmet = addGroup(THREE, joint('head'), 'Space helmet', 0, .09 * s, -.005 * s); helmet.scale.setScalar(s); mesh(helmetShell(THREE, .285), new THREE.MeshLambertMaterial({ color: 0xf4f6fa, side: THREE.DoubleSide, flatShading: true }), 0, 0, 0, 1, 1, 1, helmet); const visor = mesh(new THREE.SphereGeometry(.272, 20, 14), new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: .16, depthWrite: false }), 0, 0, 0, 1, 1, 1, helmet); visor.name = 'Visor';
      for (const x of [-1, 1]) { mesh(round, orange, x * .285, -.01, -.03, .04, .09, .09, helmet); mesh(box, sun, x * .2, .2, .09, .06, .045, .1, helmet); }
      mesh(new THREE.TorusGeometry(.17 * k, .035 * k, 6, 20).rotateX(Math.PI / 2), grey, 0, .235 * k, 0, 1, 1, 1, joint('chest')); ring('chest', white, .05, .22, .22, .3, .78); ring('hips', white, .04, .215, .2, .18, .85); ring('hips', orange, .13, .22, .22, .04, .85);
      for (const side of ['left', 'right']) { ring(`${side}Elbow`, white, -.12, .07, .075, .22); ring(`${side}Elbow`, orange, -.03, .08, .08, .045); ring(`${side}Knee`, white, -.17, .095, .1, .3); ring(`${side}Knee`, orange, -.03, .105, .105, .05); mesh(round, white, 0, -.05 * k, .01 * k, .065 * k, .08 * k, .06 * k, joint(`${side}Wrist`)); }
      mesh(box, white, 0, .06 * k, -.27 * k, .42 * k, .5 * k, .2 * k, joint('chest')); mesh(box, grey, 0, .2 * k, -.38 * k, .3 * k, .1 * k, .03 * k, joint('chest')); for (const x of [-.13, .13]) { mesh(new THREE.CylinderGeometry(.05 * k, .075 * k, .1 * k, 10), dark, x * k, -.23 * k, -.27 * k, 1, 1, 1, joint('chest')); mesh(box, orange, x * k, .06 * k, -.38 * k, .05 * k, .3 * k, .02 * k, joint('chest')); }
      mesh(box, grey, 0, .04 * k, .19 * k, .22 * k, .16 * k, .05 * k, joint('chest')); [0xe8584a, 0xffd24a, 0x3ac0b4].forEach((color, i) => mesh(round, matte(color), (i - 1) * .06 * k, .07 * k, .22 * k, .02 * k, .02 * k, .012 * k, joint('chest'))); mesh(box, dark, 0, .005 * k, .22 * k, .15 * k, .035 * k, .01 * k, joint('chest'));
      const spanner = addGroup(THREE, joint('rightWrist'), 'Spanner', 0, -.12 * k, .02 * k); spanner.visible = false; mesh(box, sun, 0, -.1, 0, .05, .26, .03, spanner); for (const x of [-1, 1]) mesh(box, sun, x * .045, -.26, 0, .035, .1, .03, spanner); mesh(box, sun, 0, -.22, 0, .12, .04, .03, spanner);
      return { update(_, person) { spanner.visible = person.pose('reach') > .15; } };
    } },
  crew: { id: 'crew', name: 'Crew mate', height: 1.74, preset: 'slim', skin: '#7a4c32', hair: { style: 'bun', color: '#1c1416' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#4a7ad8' }, bottom: { style: 'trousers', color: '#3f66b8' }, footwear: { style: 'shoes', color: '#ffffff' } }, reactions: ['wave', 'clap'],
    dress({ THREE, kit, joint, k }) { const { mesh, box, round, matte } = kit; mesh(box, matte(0xffd24a), .09 * k, .1 * k, .14 * k, .08 * k, .05 * k, .012 * k, joint('chest')); mesh(round, matte(0xff8a4a), -.09 * k, .1 * k, .14 * k, .04 * k, .04 * k, .012 * k, joint('chest')); mesh(new THREE.CylinderGeometry(.2 * k, .2 * k, .035 * k, 12), matte(0xffffff), 0, .1 * k, 0, 1, 1, .82, joint('hips')); } },
  mum: { id: 'mum', name: 'Mum', height: 1.74, preset: 'female', skin: '#e6b48e', hair: { style: 'long', color: '#5a3420' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f7c04a' }, bottom: { style: 'trousers', color: '#d8604a' }, footwear: { style: 'shoes', color: '#7a3a30' } }, reactions: ['wave', 'clap'],
    dress({ THREE, kit, joint, k }) { const { mesh, box, matte } = kit; mesh(new THREE.CylinderGeometry(.15 * k, .28 * k, .5 * k, 12), matte(0xd8604a), 0, -.17 * k, 0, 1, 1, .85, joint('hips')); mesh(box, matte(0x8a5a3a), .22 * k, -.1 * k, 0, .08 * k, .2 * k, .24 * k, joint('hips')); } },
  lost: { id: 'little-girl', name: 'Little girl', child: true, height: 1.42, preset: 'normal', headSize: 1.32, skin: '#e6b48e', hair: { style: 'ponytail', color: '#5a3420' }, face: { eyeSize: 1.35 },
    clothing: { top: { style: 't_shirt', color: '#b48af0' }, bottom: { style: 'shorts', color: '#b48af0' }, footwear: { style: 'shoes', color: '#f58aa8' } }, reactions: ['wave', 'cheer'], sounds: ['hello', 'giggle'],
    dress({ THREE, kit, joint, k, head }) { const { mesh, round, matte } = kit; mesh(new THREE.CylinderGeometry(.14 * k, .26 * k, .26 * k, 12), matte(0xb48af0), 0, -.06 * k, 0, 1, 1, .85, joint('hips')); for (const s of [-1, 1]) mesh(round, matte(0xf58aa8), s * .06 * head, .27 * head, .02 * head, .05 * head, .035 * head, .03 * head, joint('head')); } },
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
/** A ball with a wide opening for the face (towards +z) and for the neck. */
const helmetShell = (THREE, radius) => new THREE.SphereGeometry(radius, 16, 10, Math.PI / 2 + .95, Math.PI * 2 - 1.9, 0, 2.3);
/** The ten toy hats of a child with `hat: 'all'`, in the order of the scenes; `gear.wear(index)` picks one. */
export const TOY_HATS = Object.freeze(['fire', 'doctor', 'police', 'pilot', 'builder', 'robot', 'chef', 'farmer', 'teacher', 'space']);
const HATS = Object.freeze({
  police: tools => policeCap(tools, 0x5a9af0),
  pilot: tools => policeCap(tools, 0xffe07a),
  builder: tools => hardHat(tools, 0x5ac0f0),
  chef: tools => chefHat(tools),
  farmer: tools => strawHat(tools, 0x5ab0e8),
  teacher: tools => squareCap(tools, 0x4a6ad0),
  space({ THREE, kit, joint, head: s }) { // an open toy space helmet with a little aerial
    const { mesh, round, matte } = kit, hat = addGroup(THREE, joint('head'), 'Toy space helmet', 0, .09 * s, -.01 * s); hat.scale.setScalar(s);
    mesh(helmetShell(THREE, .245), new THREE.MeshLambertMaterial({ color: 0xf4f7fc, side: THREE.DoubleSide, flatShading: true }), 0, 0, 0, 1, 1, 1, hat); for (const x of [-.24, .24]) mesh(round, matte(0xff8a4a), x, -.02, -.02, .04, .075, .075, hat);
    mesh(new THREE.CylinderGeometry(.01, .01, .13, 5), matte(0x9aa6b8), .12, .27, -.05, 1, 1, 1, hat); mesh(round, matte(0xffd24a), .12, .345, -.05, .03, .03, .03, hat);
  },
  robot({ THREE, kit, joint, head: s }) { // a headband with two bouncy robot feelers
    const { mesh, round, matte } = kit; mesh(new THREE.TorusGeometry(.168, .014, 5, 18, Math.PI), matte(0x7a68d0), 0, .06 * s, -.01 * s, s, s, s, joint('head'));
    for (const side of [-1, 1]) { mesh(new THREE.CylinderGeometry(.009, .009, .12, 5), matte(0xb4bcd4), side * .1 * s, .26 * s, -.01 * s, s, s, s, joint('head')).rotation.z = -side * .35; mesh(round, matte(side > 0 ? 0xffd24a : 0x4ae0d0), side * .125 * s, .325 * s, -.01 * s, .036 * s, .036 * s, .036 * s, joint('head')); }
  },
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
      } else for (const [x, y, z] of curls) if (!['fire', 'police', 'pilot', 'builder', 'chef', 'farmer', 'teacher', 'all'].includes(hat) || (y < .22 && z < .03)) mesh(round, matte(0x7a4524), x * head, y * head, z * head, .062 * head, .06 * head, .062 * head, joint('head'));
      const pack = matte(girl ? 0xffd24a : 0x4a90d8);
      mesh(box, pack, 0, .07 * k, -.17 * k, .26 * k, .3 * k, .13 * k, joint('chest'));
      mesh(box, matte(girl ? 0xe8a830 : 0x2f6cae), 0, .01 * k, -.245 * k, .18 * k, .12 * k, .04 * k, joint('chest'));
      for (const x of [-.11, .11]) mesh(box, pack, x * k, .1 * k, .115 * k, .035 * k, .24 * k, .02 * k, joint('chest'));
      if (hat !== 'all') { HATS[hat]?.(tools); return undefined; }
      const hats = TOY_HATS.map(name => { const one = addGroup(THREE, joint('head'), `Toy hat ${name}`); HATS[name]({ ...tools, joint: () => one }); return one; });
      const gear = { wear(index) { hats.forEach((one, i) => { one.visible = i === index; }); }, reset() { gear.wear(hats.length - 1); } };
      return gear;
    },
  };
}

export const createWorker = (THREE, parent, kit, who, options) => createPerson(THREE, parent, kit, LOOKS[who], options);
/** Tapping either child shows the scene through their eyes: one shared view, both children hidden (story shell, `humanView`). */
export const childrenView = (children, { eye, look }) => ({ targetIds: children.map(child => child.id), objects: children.map(child => child.object), position: [...eye], target: [...look] });

export const createChild = (THREE, parent, kit, which, { hat, copies = 'cheer', ...options }) =>
  createPerson(THREE, parent, kit, childLook(which, { hat, copies }), options);
