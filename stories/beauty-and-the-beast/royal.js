import { addGroup } from '../../core/geometry.js';
import { createVillagePerson } from './characters.js';
import { frockCoat, headdress } from './looks.js';
import { cape, tailor, taper } from './wardrobe.js';

// The Beast: the same rig and poses as the villagers (characters.js) with an animal head, paws, a
// mane, ram's horns and a tail. His coat, waistcoat and medallion are the prince's own (looks.js).
const GOLD = 0xd9ad5c;
export const BEAST_COLORS = Object.freeze({ coat: 0x2d5661, vest: 0x8c3350, gold: GOLD, cravat: 0xf3e3cf, mane: 0x553746, dark: 0x412b42, silver: 0xb8a9ad, horn: 0xcdb187, tip: 0xf0dfba, ear: 0xc28d73, jewel: 0x58b59f });
const C = BEAST_COLORS;

// The animal features are the rig's own parts, so that the eyes, mouth and paws move like everyone's.
// The muzzle is one clean colour: no spots on the face (user, 2027-01-02).
const parts = {
  head({ shaped, rounded }) {
    shaped('head', 'Beast skull', [[-.05, .07, .076, .012], [-.008, .112, .098, .001], [.057, .132, .111], [.123, .137, .111], [.185, .113, .094], [.223, .066, .062]], 'skin', undefined, 14);
    rounded('head', 'warm', [0, .102, .104], [.034, .062, .05], [-.3, 0, 0], 'snout bridge');
    rounded('head', 'warm', [0, .04, .118], [.076, .05, .062], undefined, 'snout');
    rounded('head', 'warm', [0, -.014, .108], [.056, .034, .05], undefined, 'lower jaw');
    for (const side of [-1, 1]) {
      rounded('head', 'warm', [side * .034, .046, .148], [.043, .036, .037], undefined, 'whisker pad');
      rounded('head', 'skin', [side * .104, .05, .045], [.046, .068, .05], [0, 0, side * .25], 'fur cheek');
      rounded('head', 'eyes', [side * .054, .134, .1], [.031, .025, .018], [0, side * .18, 0], 'eye');
      rounded('head', 'iris', [side * .052, .133, .115], [.0165, .018, .009], undefined, 'iris');
      rounded('head', 'cream', [side * .052 - .005, .14, .1235], [.005, .005, .002], undefined, 'cream');
      rounded('head', 'brow', [side * .058, .172, .096], [.042, .0125, .024], [0, side * .2, side * -.16], 'eyebrow');
      rounded('head', 'cream', [side * .031, .0, .166], [.0075, .0135, .0075], undefined, 'small fang');
    }
    rounded('head', 'mouth', [0, .01, .1625], [.036, .0065, .013], undefined, 'mouth');
    rounded('head', 'brow', [0, .08, .172], [.034, .023, .022], undefined, 'Beast nose');
  },
  hand({ rounded }, _default, side) {
    const joint = `${side}Wrist`, sign = side === 'left' ? 1 : -1;
    rounded(joint, 'skin', [0, -.043, .008], [.06, .064, .043], undefined, 'furred paw');
    rounded(joint, 'skin', [-sign * .048, -.05, .029], [.021, .036, .023], [0, 0, -sign * .36], 'furred paw');
    for (let i = 0; i < 3; i++) {
      const x = sign * (i - 1) * .033, y = -.092 + (i === 1 ? 0 : .007);
      rounded(joint, 'skin', [x, y, .023], [.022, .033, .022], [-.18, 0, 0], 'furred paw');
      rounded(joint, 'cream', [x, y - .023, .032], [.01, .011, .01], [-.39, 0, 0]);
    }
  },
  foot({ shaped, detail }, _default, side) {
    const joint = `${side}Ankle`;
    shaped(joint, 'Beast boot', [[-.09, .084, .132, .058], [-.03, .083, .12, .049], [.022, .071, .088, .018], [.06, .068, .072, .008], [.113, .062, .065, 0]], 'boot', undefined, 10);
    shaped(joint, 'sole', [[-.106, .087, .136, .059], [-.08, .091, .142, .059]], 'sole', undefined, 10);
    detail(joint, 'cream', [0, .024, .101], [.063, .012, .009], [.43, 0, 0]);
  },
};

/** Costumes: `court` every day; `ceremonial` a cape and a bright jewel; `winter` a red scarf. */
function dress(costume) {
  return tools => {
    const { THREE, kit, joint, k, head: s } = tools, { mesh, round, facet, matte } = kit, head = headdress(THREE, joint, s), chest = joint('chest'), { part, on } = tailor(tools);
    const dark = matte(C.dark), fur = matte(C.mane), silver = matte(C.silver), gold = matte(C.gold), top = part('chest', 'top');
    frockCoat(tools, { coat: C.coat, vest: C.vest, cravat: C.cravat, button: C.gold, tails: .5, cuff: C.gold });
    // The mane: a cap of hair, then two rings of locks that point away from the face, and a beard.
    const mane = addGroup(THREE, head, 'Beast mane');
    mesh(round, dark, 0, .075 * s, -.035 * s, .155 * s, .118 * s, .135 * s, mane); mesh(round, dark, 0, -.05 * s, -.085 * s, .17 * s, .19 * s, .105 * s, mane);
    const lock = new THREE.ConeGeometry(1, 1, 6).translate(0, .28, 0);
    for (const [count, r, long, thick, z, lean] of [[17, .128, .135, .047, .018, -.5], [15, .15, .19, .058, -.045, -.75]]) for (let i = 0; i < count; i++) {
      const a = (i / (count - 1) * 2 - 1) * 2.72, side = Math.sin(a), up = Math.cos(a), tuft = mesh(lock, Math.abs(a) > .75 && Math.abs(a) < 1.35 && i % 2 ? silver : i % 2 ? fur : dark, side * r * 1.02 * s, (.01 + up * r * .98) * s, z * s, thick * s, long * (1 - .22 * (up > .8 ? 1 : 0)) * s, thick * .8 * s, mane);
      tuft.rotation.order = 'ZYX'; tuft.rotation.set(lean, 0, -a + .25 * Math.sin(a) * up);
    }
    for (const [x, y, z, r] of [[0, -.155, .07, .2], [-.05, -.145, .055, .32], [.05, -.145, .055, -.32]]) { const tuft = mesh(lock, x ? fur : dark, x * s, y * s, z * s, .034 * s, .1 * s, .028 * s, mane); tuft.rotation.set(Math.PI - .25, 0, r); }
    for (const side of [-1, 1]) { // a forelock that falls to both sides, above the brows
      const tuft = mesh(round, side < 0 ? fur : dark, side * .05 * s, .112 * s, .078 * s, .066 * s, .034 * s, .044 * s, mane); tuft.rotation.z = -side * .45;
    }
    for (const side of [-1, 1]) {
      const ear = mesh(round, fur, side * .188 * s, .062 * s, .0, .075 * s, .037 * s, .022 * s, mane); ear.rotation.set(0, side * -.35, side * .18);
      const inner = mesh(round, matte(C.ear), side * .192 * s, .06 * s, .016 * s, .05 * s, .021 * s, .016 * s, addGroup(THREE, head, 'Beast inner ear')); inner.rotation.set(0, side * -.35, side * .18);
      // Ram's horns: back, out and round to the front, with rings.
      const horns = addGroup(THREE, head, 'Beast horns'), way = [[.072, .135, .03], [.108, .225, -.005], [.172, .272, -.05], [.238, .25, -.055], [.262, .185, -.02], [.24, .135, .025]].map(([x, y, z]) => [side * x * s, y * s, z * s]);
      taper(tools, horns, way, .036 * s, .008 * s, matte(C.horn), { sides: 9, steps: 18 });
      const curve = new THREE.CatmullRomCurve3(way.map(p => new THREE.Vector3(...p))), ring = new THREE.TorusGeometry(1, .17, 5, 12), at = new THREE.Vector3();
      for (let i = 0; i < 7; i++) { const u = .05 + i * .11, one = mesh(ring, matte(i % 2 ? C.tip : C.horn), ...curve.getPointAt(u, at).toArray(), (.036 - .028 * u) * s, (.036 - .028 * u) * s, .05 * s, horns); one.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), curve.getTangentAt(u, at)); }
    }
    // Fur at the collar and shoulders, and the medallion.
    on('chest', [top.ring(.13, .03), [.17, .2, .155], [.215, .15, .125], [.25, .112, .1]], C.mane, { folds: 13, amp: .1, segments: 52, taper: false });
    for (const side of ['left', 'right']) on(`${side}Shoulder`, [[-.1, .1, .104], [-.03, .12, .12], [.05, .085, .085]], C.coat, { folds: 7, amp: .05 });
    const [, y, z] = top.spot(-.01, 0, .05), jewel = addGroup(THREE, chest, 'Beast medallion', 0, y, z);
    mesh(round, gold, 0, 0, 0, .062 * k, .062 * k, .02 * k, jewel); mesh(facet, matte(costume === 'ceremonial' ? 0x75d7ba : C.jewel), 0, 0, .017 * k, .038 * k, .042 * k, .018 * k, jewel);
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) { const [lx, ly, lz] = top.spot(.025 + i * .026, side * (.1 + i * .11), .036); mesh(round, gold, lx, ly, lz, .012 * k, .012 * k, .01 * k, chest); }
    let cloak = null, scarf = null;
    if (costume === 'ceremonial') cloak = cape(tools, { color: C.vest, lining: 0x5e2440, edge: C.gold, length: .98, wide: .46 }).group;
    if (costume === 'winter') {
      on('chest', [[.12, .185, .17], [.175, .2, .185], [.235, .165, .16], [.28, .13, .13]], 0xc8443f, { folds: 9, amp: .07, segments: 45, taper: false });
      scarf = addGroup(THREE, chest, 'Scarf end', .09 * k, .13 * k, .19 * k); for (let i = 0; i < 5; i++) mesh(round, matte(i % 2 ? 0xfaf0dc : 0xc8443f), 0, -.04 * k - i * .055 * k, .008 * k, .05 * k, .034 * k, .02 * k, scarf);
    }
    // A long tail with a tuft, out from under the coat.
    const tail = addGroup(THREE, joint('hips'), 'Beast tail', 0, -.05 * k, -.15 * k);
    taper(tools, tail, [[0, 0, 0], [.02, -.16, -.16], [.05, -.34, -.24], [.06, -.48, -.36], [.03, -.5, -.5]].map(p => p.map(n => n * k)), .036 * k, .02 * k, fur, { sides: 7 }); for (const [dx, dy, dz, r] of [[.03, -.5, -.54, .06], [.03, -.48, -.6, .05]]) mesh(round, dark, dx * k, dy * k, dz * k, r * k, r * .8 * k, r * 1.3 * k, tail);
    return { update(time, walk, lively, phase) {
      tail.rotation.y = .22 * Math.sin(time * 1.2) + .3 * lively * Math.sin(time * 5) + .1 * walk * Math.sin(phase); tail.rotation.x = .06 * Math.sin(time * .9) + .12 * walk;
      if (cloak) { cloak.rotation.x = .02 + .17 * walk + .1 * lively + .012 * Math.sin(time * 1.2); cloak.rotation.z = .025 * walk * Math.sin(phase); }
      if (scarf) scarf.rotation.x = .04 * Math.sin(time * 1.3) + .1 * walk;
    } };
  };
}

const spec = costume => ({ name: 'Beast', height: 2.35, preset: 'muscular', skin: '#8a6150', highlight: '#c39a7c', hair: 'bald', hairColor: '#4a3040', coat: '#2d5661', trousers: '#3e3a4e', face: 'square', eyeColor: '#5b7f95',
  body: { chestScale: 1.36, chestDepth: 1.29, armThickness: 1.35, handSize: 1.28, neckThickness: 1.28 }, reactions: ['bend', 'wave'], sounds: ['beast', 'beast'], dress: dress(costume) });

export function createRoyal(THREE, scene, kit, id, home, sound, { ceremonial = false, costume = ceremonial ? 'ceremonial' : 'court' } = {}) {
  const actor = createVillagePerson(THREE, scene, kit, id, home, { costume, spec: spec(costume), sound, rigHooks: { parts } });
  actor.object.scale.setScalar(1.13);
  return actor;
}
