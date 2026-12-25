// "Bees and Honey" in AR, opened from the last page: a hive that hangs from a branch over the
// real floor, open in front like a doll's house (user, 2026-12-25). Bibi flies to a flower,
// drinks, comes home, dances and gives her nectar to Titi; the rooms fill with honey and get
// their lids, and a golden drop falls. The Queen watches from upstairs. Silent, no taps.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { BIBI, TITI, createBee, footing } from './bee.js';
import { hexLid, hexRing } from './hive.js';
import { createPath, glide } from './path.js';
import { TAU, arc, chance, createInstances, lambert } from './props.js';
import { limbShape } from './woods.js';

export const AR_HIVE_HEIGHT = .8; // metres, from the floor to the top of the branch
export const AR_HIVE_CYCLE = 32; // seconds until the program starts again
/** From-to in seconds. */
export const AR_HIVE_STEPS = Object.freeze({ wave: [.6, 2], out: [2.4, 4.9], drink: [5.1, 8.2], home: [8.5, 11], dance: [11.4, 16.4], face: [16.6, 19.6], give: [17.6, 18.5], store: [18.9, 19.8], fill: [19.7, 22.4], fan: [20, 23], lids: [23.4, 26], swell: [25.6, 27.4], fall: [27.4, 28.1], ring: [28.1, 29.1], cheer: [28.4, 30.2], empty: [30.4, 31.6] });
const S = AR_HIVE_STEPS, UPRIGHT = .8, SIZE = .62, SMALL = SIZE * .74, GAP = 1.05, FLOOR = 3.3, UPSTAIRS = 5.1, WALL = -.5, PETALS = 1.2;
/** The outside of the hive: [radius, height]. */
const PROFILE = [[.12, 2.1], [.95, 2.25], [1.65, 2.8], [2.08, 3.6], [2.2, 4.5], [2, 5.5], [1.5, 6.35], [.8, 6.95], [.16, 7.2]];
const wideAt = y => { const i = Math.max(1, PROFILE.findIndex(([, h]) => h >= y)), [r0, h0] = PROFILE[i - 1], [r1, h1] = PROFILE[i]; return r0 + (r1 - r0) * (y - h0) / (h1 - h0); };
const HOME = Object.freeze([.62, FLOOR + footing(SIZE, UPRIGHT), .95]), FLOWER = Object.freeze([0, PETALS + .12 + footing(SIZE, 0), 3.4]) /* low, in front of the hive (user, 2026-12-25) */, FRIEND = Object.freeze([-.78, FLOOR + footing(SMALL, UPRIGHT), .85]);
const OUT = createPath([HOME, [.6, 4.3, 2], [.35, 3.1, 3], FLOWER]), BACK = createPath([FLOWER, [.45, 2.9, 2.95], [.72, 4.2, 2.05], HOME]);
const ROOM = .26, STORE = Object.freeze([4.42, 4.03].flatMap((y, row) => Array.from({ length: 4 - row }, (_, i) => Object.freeze([(i - (3 - row) / 2) * ROOM * Math.sqrt(3), y]))));
const part = (t, window) => Math.max(0, Math.min(1, span(t, window))), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export function createHiveAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'AR hive';
  const kit = createSceneKit(THREE, object, { flatShading: true }), { mesh, round, matte } = kit, wax = matte(0xf4c468), amber = lambert(THREE, 0xffac20, { emissive: 0x6a3200 });

  // The branch grows out of a mossy root and carries the hive.
  const tree = addGroup(THREE, object, 'AR branch'), bark = matte(0x7a5238), leafy = [matte(0x55a044), matte(0x7cc454), matte(0x3f8a3c)]; mesh(limbShape(THREE, [[-2.9, 0, -1], [-3.15, 2.6, -1.1], [-2.7, 5.4, -.9], [-1.4, 7.4, -.4], [0, 7.75, 0], [1.3, 7.5, .1]], .42, .12), bark, 0, 0, 0, 1, 1, 1, tree); mesh(new THREE.CylinderGeometry(.09, .16, .7, 7), matte(0x9a6a34), 0, 7.42, 0, 1, 1, 1, tree);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .4; mesh(limbShape(THREE, [[-2.9, .75, -1], [-2.9 + Math.sin(a) * .5, .3, -1 + Math.cos(a) * .5], [-2.9 + Math.sin(a) * 1.05, .04, -1 + Math.cos(a) * 1.05]], .24, .06), bark, 0, 0, 0, 1, 1, 1, tree); mesh(round, leafy[i % 3], -2.9 + Math.sin(a + .6) * .5, .12, -1 + Math.cos(a + .6) * .5, .3, .12, .24, tree); }
  for (let i = 0; i < 26; i++) { const u = i / 25, x = -3 + 4.4 * u, y = 5 + 2.75 * Math.sin(Math.min(1, u * 1.25) * Math.PI / 2), a = i * 2.39996; mesh(round, leafy[i % 3], x + .3 * Math.sin(a), Math.min(7.72, y + .1 * Math.cos(a)), -1 + u + .5 * Math.cos(a), .34, .07, .19, tree).rotation.set(.3 * Math.sin(a), a, .35); }

  // The hive: bands of wax round the back and the sides; the front is open, with a golden edge.
  const hive = addGroup(THREE, object, 'AR open hive'), shades = [0xd69a3c, 0xe8b452, 0xc88830].map(tint => lambert(THREE, tint, { side: THREE.DoubleSide, emissive: 0x2a1604 })), long = TAU - 2 * GAP; for (let i = 1; i < PROFILE.length; i++) { const [a, b] = [PROFILE[i - 1], PROFILE[i]]; mesh(new THREE.LatheGeometry([a, [(a[0] + b[0]) / 2 + .07, (a[1] + b[1]) / 2], b].map(([x, y]) => new THREE.Vector2(x, y)), 26, GAP, long), shades[i % 3], 0, 0, 0, 1, 1, 1, hive); if (i > 1 && i < PROFILE.length - 1) mesh(new THREE.TorusGeometry(a[0], .09, 5, 26, long).rotateZ(-Math.PI / 2 + GAP).rotateX(-Math.PI / 2), wax, 0, a[1], 0, 1, 1, 1, hive); }
  for (const s of [-1, 1]) mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(PROFILE.map(([r, y]) => new THREE.Vector3(Math.sin(s * GAP) * r, y, Math.cos(GAP) * r))), 30, .12, 7), wax, 0, 0, 0, 1, 1, 1, hive);
  mesh(new THREE.CylinderGeometry(1.86, 1.7, .16, 30), wax, 0, FLOOR - .08, 0, 1, 1, 1, hive); mesh(new THREE.CylinderGeometry(1.6, 1.5, .14, 24, 1, false, Math.PI / 2, Math.PI), wax, 0, UPSTAIRS - .07, .2, 1, 1, 1, hive); mesh(new THREE.SphereGeometry(1, 18, 8, 0, TAU, Math.PI / 2, Math.PI / 2), amber, 0, FLOOR - .18, 0, 1.5, .95, 1.5, hive).name = 'AR honey cellar';
  // The comb on the back wall; the rooms of STORE start empty.
  const rooms = []; for (let row = 0; row < 11; row++) for (let i = -5; i <= 5; i++) { const x = (i + (row % 2 ? 0 : .5)) * ROOM * Math.sqrt(3), y = 3.64 + row * .39; if (y < 6.7 && Math.hypot(x, .5) < wideAt(y) * .9 && Math.abs(y - UPSTAIRS) > .2 && !STORE.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < .3)) rooms.push([x, y, row * 13 + i]); }
  const board = mesh(new THREE.CylinderGeometry(1, 1, .1, 26).rotateX(Math.PI / 2), matte(0xa8682c), 0, 4.75, WALL - .1, 1.85, 2, 1, hive); board.name = 'AR comb board'; const all = [...rooms, ...STORE], cells = createInstances(THREE, hive, 'AR rooms', hexRing(THREE, ROOM, .2), wax, all.length), fills = createInstances(THREE, hive, 'AR room honey', hexLid(THREE, ROOM * .86, .05), lambert(THREE, 0xffffff, { emissive: 0x4a2400 }), rooms.length); all.forEach(([x, y], i) => cells.put(i, [x, y, WALL])); rooms.forEach(([x, y, n], i) => { fills.put(i, [x, y, WALL + .12]); fills.color(i, [0xffb52e, 0xf7941c, 0xffd04a, 0xfff0cc, 0xff8ab4][Math.floor(chance(n) * 5)]); });
  const honey = createInstances(THREE, hive, 'AR new honey', hexLid(THREE, ROOM * .86, .05), amber, STORE.length), lids = createInstances(THREE, hive, 'AR wax lids', hexLid(THREE, ROOM * .92, .07), lambert(THREE, 0xfff2d0, { emissive: 0x2c2010 }), STORE.length);

  // The flower with its nectar, on its own two leaves.
  const plant = addGroup(THREE, object, 'AR flower', FLOWER[0], 0, FLOWER[2]); mesh(limbShape(THREE, [[.15, 0, -.1], [.22, PETALS * .36, -.05], [-.06, PETALS * .72, 0], [0, PETALS, 0]], .13, .09), leafy[0], 0, 0, 0, 1, 1, 1, plant); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; mesh(round, leafy[i % 3], .15 + Math.sin(a) * .5, .1, -.1 + Math.cos(a) * .5, .2, .06, .52, plant).rotation.set(-.12, a, 0, 'YXZ'); } const bloom = addGroup(THREE, plant, 'AR bloom', 0, PETALS, 0); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, under = i % 2; mesh(round, matte(under ? 0xff7ab4 : 0xffa8d0), Math.sin(a) * .72, under ? -.05 : .04, Math.cos(a) * .72, .2, .05, .52, bloom).rotation.set(-.16, a, 0, 'YXZ'); } mesh(round, matte(0xffc62a), 0, .03, 0, .4, .13, .4, bloom); for (let i = 0; i < 9; i++) mesh(round, matte(0xff9a2c), Math.sin(i * 2.4) * .3, .15, Math.cos(i * 2.4) * .3, .05, .06, .05, bloom);

  const bibi = createBee(THREE, object, kit, { ...BIBI, name: 'AR Bibi', size: SIZE, drinks: true, dusty: true }), titi = createBee(THREE, object, kit, { ...TITI, name: 'AR Titi', size: SMALL }), queen = createBee(THREE, object, kit, { name: 'AR Queen', size: SIZE, crown: true, parts: 4, colors: { fur: 0xffd050, collar: 0xffe4f4 } });
  titi.object.position.set(...FRIEND); queen.object.position.set(0, UPSTAIRS + footing(SIZE, .9), .02);
  const drop = mesh(new THREE.IcosahedronGeometry(1, 2), amber, 0, 0, 0, .1, .1, .1, object), tear = mesh(new THREE.IcosahedronGeometry(1, 2), amber, 0, 2, 0, .1, .1, .1, object), ripple = mesh(new THREE.RingGeometry(.78, 1, 30).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffc848, transparent: true, opacity: .8, depthWrite: false }), 0, .05, 0, 1, 1, 1, object); drop.name = 'AR nectar drop'; tear.name = 'AR honey drop'; ripple.name = 'AR ripple';

  let clock = 0, scale = 1, heading = 0, shade = null;
  function update(dt) {
    clock = (clock + dt) % AR_HIVE_CYCLE; const t = clock, calm = reducedMotion(), move = calm ? 0 : 1, away = t < S.home[0] ? 0 : 1, drink = hold(t, S.drink, .6) * move, fly = Math.max(hold(t, [S.out[0] - .1, S.out[1] + .1], .4), hold(t, [S.home[0] - .1, S.home[1] + .1], .4)) * move, fan = hold(t, S.fan, .6), cheer = hold(t, S.cheer, .5), dance = hold(t, S.dance, .6) * move, face = hold(t, S.face, .5);
    // Where Bibi is: at home, on the way, on the flower, or dancing a figure of eight.
    let at = HOME, wanted = 0; if (move) { if (!away && t > S.out[0]) { const u = glide(part(t, S.out)); at = OUT.at(u); wanted = u > .02 && u < .93 ? OUT.yaw(u) : 0; } else if (away && t < S.home[1]) { const u = glide(part(t, S.home)); at = BACK.at(u); wanted = u > .02 && u < .93 ? BACK.yaw(u) : 0; } }
    const a = 2 * TAU * smooth(part(t, S.dance)), low = UPRIGHT * (1 - Math.max(drink, dance, fly * .7)); if (dance > .001) { at = [HOME[0] + .38 * Math.sin(a) * dance, HOME[1], HOME[2] + .24 * Math.sin(2 * a) * dance]; wanted = t > S.dance[0] + .5 && t < S.dance[1] - .5 ? Math.atan2(.38 * Math.cos(a), .48 * Math.cos(2 * a)) : 0; } if (t > S.face[0] && t < S.face[1]) wanted = -Math.PI / 2; heading = calm ? (t > S.face[0] && t < S.face[1] ? turnToward(heading, wanted, dt, 3.4) : turnToward(heading, 0, dt, 3.4)) : turnToward(heading, wanted, dt, 3.4);
    const onFlower = !away && move ? smooth(part(t, [S.out[1] - .8, S.out[1]])) : away && move ? 1 - smooth(part(t, S.home)) : 0; bibi.object.position.set(at[0], at[1] + (footing(SIZE, low) - footing(SIZE, UPRIGHT)) * (1 - onFlower) + arc(part(t, [28.9, 29.7]), .3) * move, at[2]); bibi.object.rotation.y = heading + .16 * dance * Math.sin(t * 9);
    const given = smooth(part(t, S.give)), loaded = smooth(part(t, S.drink)); Object.assign(bibi, { rear: low, flap: Math.max(fly, fan), walk: dance, wave: hold(t, S.wave, .5), straw: drink, full: Math.max(0, loaded - given), pollen: loaded * (1 - smooth(part(t, [26, 28]))), cheer: Math.max(cheer, .8 * hold(t, [S.give[0] - .5, S.give[1] - .3], .4)), nod: .15 * drink });
    Object.assign(titi, { rear: UPRIGHT, wave: hold(t, [S.wave[0] + .5, S.wave[1] + .5], .5), cheer: Math.max(cheer, .8 * hold(t, [S.give[1] - .5, S.store[0] + .2], .4), .6 * hold(t, [S.home[1] - .4, S.home[1] + .7], .4)), flap: fan, look: .4 * hold(t, [S.out[0] + .4, S.home[1]], .8) }); titi.object.rotation.y = .5 + .75 * face;
    Object.assign(queen, { rear: .9, wave: .5 * hold(t, [12.5, 15.5], .6), bow: .4 * hold(t, [S.lids[1], S.lids[1] + 1.6], .5), look: .25 * Math.sin(t * TAU / 8), cheer }); for (const bee of [bibi, titi, queen]) bee.update(dt);

    // The nectar goes from Bibi to Titi and into the rooms, which fill and get their lids.
    const up = [.62 - .3, HOME[1] + .72, .95], near = [FRIEND[0] + .2, FRIEND[1] + .6, FRIEND[2]], u = part(t, S.give), v = part(t, S.store), shown = t > S.give[0] && t < S.store[1]; drop.visible = shown; const spot = v > 0 ? mix(near, [0, 4.25, WALL + .3], smooth(v)) : mix(up, near, smooth(u)); drop.position.set(spot[0], spot[1] + arc(v > 0 ? v : u, .25), spot[2]); drop.scale.setScalar(Math.max(.001, .115 * Math.min(1, u * 5) * (1 - smooth(part(v, [.8, 1])))));
    const stay = 1 - smooth(part(t, S.empty)); STORE.forEach(([x, y], i) => { const w = i / STORE.length, full = smooth(part(t, [S.fill[0] + w * 1.6, S.fill[0] + 1.1 + w * 1.6])), lid = smooth(part(t, [S.lids[0] + w * 1.8, S.lids[0] + .7 + w * 1.8])); honey.put(i, [x, y, WALL + .1], Math.max(.001, full * stay)); lids.put(i, [x, y, WALL + .19], Math.max(.001, lid * stay)); });
    const swell = smooth(part(t, S.swell)), fall = part(t, S.fall), ring = part(t, S.ring); tear.visible = swell > .01 && fall < 1; tear.position.y = 2.04 - .12 * swell - 1.8 * fall * fall; tear.scale.set(Math.max(.001, .13 * swell), Math.max(.001, (.17 + .06 * hold(t, S.fall, .2)) * swell), Math.max(.001, .13 * swell)); ripple.visible = ring > 0 && ring < 1; ripple.scale.setScalar(Math.max(.001, .9 * Math.sqrt(ring))); ripple.material.opacity = .8 * (1 - ring);
    bloom.rotation.z = .03 * Math.sin(t * TAU / 4) - .05 * hold(t, S.drink, .4) * move;
    if (shade) { shade.mesh.position.x = bibi.object.position.x; shade.mesh.position.z = bibi.object.position.z; shade.setHeight(Math.min(1, bibi.object.position.y / 6)); }
  }
  update(0);
  mergeRigidParts(THREE, object);

  // The top of the branch is 80 cm above the floor.
  object.updateMatrixWorld(true); scale = AR_HIVE_HEIGHT / new THREE.Box3().setFromObject(tree, true).max.y; object.scale.setScalar(scale); ripple.position.y = .005 / scale;
  createSoftShadow(THREE, object, { radius: [2.5, 2.3], opacity: .42, y: .003 / scale, name: 'AR hive shadow' }).mesh.renderOrder = -1;
  createSoftShadow(THREE, object, { radius: 1.5, opacity: .5, x: -2.9, z: -1, y: .0036 / scale, name: 'AR branch shadow' }); createSoftShadow(THREE, object, { radius: 1.15, opacity: .5, x: FLOWER[0], z: FLOWER[2], y: .0036 / scale, name: 'AR flower shadow' });
  shade = createSoftShadow(THREE, object, { radius: .85, opacity: .42, x: HOME[0], z: HOME[2], y: .0044 / scale, name: 'AR Bibi shadow' });
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
