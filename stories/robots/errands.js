// The idle robots' work: each carries its parcel from one low pallet to another and back.
// Also the wide box with the app's logo on the top shelf at the back.
import { createHitBox } from '../../core/story-scene.js';
import { siteUrl } from '../../core/site-url.js';
import { smooth } from '../../core/story-timeline.js';
import { lerp } from './props.js';

/** `robot` is the index of the waiting robot; `stops` are where it halts, `pallets` where its parcel rests there. */
export const ERRANDS = Object.freeze([
  Object.freeze({ robot: 0, home: [-2.4, 0], stops: [[-4.2, 0], [-4.2, 1.9]], pallets: [[-5.9, 0], [-5.9, 1.9]], tint: 0xd9a566 }),
  Object.freeze({ robot: 1, home: [2.4, 0], stops: [[2.4, -1.2], [2.4, -3]], pallets: [[3.7, -1.2], [3.7, -3.5]], tint: 0x9fb8d8 }),
  Object.freeze({ robot: 3, home: [4.8, 1.6], stops: [[4.8, 1.6], [4.8, 0]], pallets: [[6.1, 1.6], [6.1, 0]], tint: 0xe6bb80 }),
]);
// One way: onto the plate (0..1.2), drive (1.2..4), off again (4..5.2), a short wait; then back.
const LEG = 6, LEAD = 2.5, ON = .57, REST = .12, SIZE = .42;
const between = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

export function createErrands(THREE, scene, kit) {
  const parcels = ERRANDS.map(({ pallets, tint }, i) => {
    const stands = kit.shapes(kit.group(scene, `Pallets ${i + 1}`));
    for (const [x, z] of pallets) { stands.box(0x8a5a38, x, .08, z, .44, .06, .44); for (const dx of [-.17, .17]) stands.box(0x6a4630, x + dx, .025, z, .08, .05, .44); }
    const box = kit.group(scene, `Errand parcel ${i + 1}`), o = kit.shapes(box);
    o.box(tint, 0, SIZE / 2, 0, SIZE, SIZE, SIZE); o.box(0xfff0c8, 0, SIZE + .004, 0, .09, .012, SIZE);
    return box;
  });
  /** Where errand `i` stands after `time` seconds of peace: the robot at [x, z], its parcel at [x, y, z]. */
  function at(i, time) {
    const { home, stops, pallets } = ERRANDS[i], t = Math.max(0, time - i * 1.3);
    if (t < LEAD) return { spot: between(home, stops[0], smooth(t / LEAD)), box: [pallets[0][0], REST, pallets[0][1]], riding: false, driving: true };
    const leg = Math.floor((t - LEAD) / LEG), u = (t - LEAD) % LEG, from = leg % 2, to = 1 - from;
    const spot = between(stops[from], stops[to], smooth((u - 1.2) / 2.8));
    const hop = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + Math.sin(Math.PI * k) * .7, lerp(a[2], b[2], k)];
    const rest = p => [p[0], REST, p[1]], plate = p => [p[0], ON, p[1]];
    const box = u < 1.2 ? hop(rest(pallets[from]), plate(stops[from]), smooth(u / 1.2)) : u < 4 ? plate(spot) : u < 5.2 ? hop(plate(stops[to]), rest(pallets[to]), smooth((u - 4) / 1.2)) : rest(pallets[to]);
    return { spot, box, riding: u >= 1.2 && u < 4, driving: u >= 1.2 && u < 4 };
  }
  return { parcels, at };
}

/** The app's own logo picture (1260 x 373): replacing that one file changes the box too. */
export const LOGO = './assets/harboot-story-logo.webp';
export const LOGO_BOX = Object.freeze({ x: 4.8, y: 5.45, width: 2.6, height: 1.05, depth: .7, picture: 2.4 });

export function createLogoBox(THREE, scene, kit, z) {
  const { x, y, width: w, height: h, depth: d } = LOGO_BOX, object = kit.group(scene, 'Logo box', x, y, z), o = kit.shapes(kit.group(object, 'Logo box parts', .0013, .0009, .0011));
  o.box(0xd9a566, 0, h / 2, 0, w, h, d); o.box(0xfff6dc, 0, h / 2, d / 2 + .008, w - .1, h - .16, .016); o.box(0xfff0c8, 0, h + .006, 0, .2, .012, d);
  const hit = createHitBox(THREE, object, { radius: 1.3, y: h / 2, name: 'Logo box hit area' });
  /** The picture goes on after the merge: it has its own material. */
  function paste() {
    const material = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .02 }), size = LOGO_BOX.picture;
    material.visible = false; // until the picture is in (and in tests, which have no document)
    if (typeof document !== 'undefined') { material.map = new THREE.TextureLoader().load(siteUrl(LOGO), () => { material.visible = true; }); material.map.colorSpace = THREE.SRGBColorSpace; material.map.anisotropy = 4; }
    const picture = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 373 / 1260), material);
    picture.name = 'Logo picture'; picture.position.set(0, h / 2, d / 2 + .024); object.add(picture);
  }
  return { object, hit, paste };
}
