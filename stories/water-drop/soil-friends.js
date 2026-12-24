import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, createPropSet, lambert, shapesOf } from './props.js';
import { DEPTH, rootGeometry } from './soil.js';

// Who lives in the soil in scene 6. All stay more than 10.2 m from Plip, off the ring where the camera turns.
export const SOIL_PLACES = Object.freeze({ roots: Object.freeze([-1.5, -13.6]), acorn: Object.freeze([4.4, -10]), worm: Object.freeze([-7.4, -8.2]), mole: Object.freeze([9.6, -7]), glowworms: Object.freeze([8.6, -14]), ants: Object.freeze([-12.4, -1.4]), crystals: Object.freeze([12, 2.6]), mouse: Object.freeze([-9.6, 7.4]), ammonite: Object.freeze([7.6, 9.4]) });
const inward = ([x, z]) => Math.atan2(-x, -z);

export function createSoilFriends(THREE, world, kit, { sound = () => {} } = {}) {
  const { mesh, round } = kit, own = shapesOf(THREE, kit), set = createPropSet(THREE, world, sound), INK = 0x1c2333, WHITE = 0xffffff, state = { drink: 0, sprout: 0, wake: 0, dark: 0 };
  const prop = (id, name, hit, cue, build, options) => set.prop(id, name, SOIL_PLACES[id], inward(SOIL_PLACES[id]), hit, cue, build, options);
  const eyesOf = (parent, x, y, z, r) => { for (const s of [-1, 1]) { const e = own(parent); e.ball(WHITE, s * x, y, z, r, r * 1.15, r * .5); e.ball(INK, s * x, y - r * .1, z + r * .38, r * .58, r * .7, r * .3); e.ball(WHITE, s * x + r * .2, y + r * .25, z + r * .62, r * .2); } };
  const mound = (parent, tint, count, radius, seed) => { for (let i = 0; i < count; i++) { const a = i / count * TAU, s = .4 + .35 * chance(i + seed); mesh(new THREE.DodecahedronGeometry(1, 0), lambert(THREE, tint), Math.sin(a) * radius, s * .3, Math.cos(a) * radius, s, s * .75, s, parent); } };

  // The roots of the big tree: water climbs up inside them.
  prop('roots', 'Tree roots', { y: 4.4, radius: 3.2 }, 'drink', object => {
    const bark = lambert(THREE, 0xc89868, { emissive: 0x000000 }), wet = new THREE.Color(0x1c5c90), curves = [[[0, DEPTH, 0], [.3, 10, .2], [-.4, 6, .4], [.2, 3, .6], [-.1, .5, 1]], [[.2, 10.5, .2], [2, 8, .3], [3, 5, .8], [4.2, 2.4, 1], [4.6, .8, 1.4]], [[-.2, 9.5, .2], [-2, 7.4, .4], [-3.4, 5, .6], [-3.6, 2.6, 1.2], [-4.4, .9, 1.2]], [[0, 6.6, .4], [1.4, 4.6, 1], [1.6, 2.4, 1.6], [2.3, .7, 1.8]], [[-.2, 6, .4], [-1.4, 4, 1.2], [-1.8, 2, 1.6], [-2.2, .6, 2.2]]].map((points, i) => { const { geometry, curve } = rootGeometry(THREE, points, i ? .5 - .05 * i : 1.15, i ? .07 : .16, { steps: 26, sides: 9 }); mesh(geometry, bark, 0, 0, 0, 1, 1, 1, object); return curve; });
    const count = 55, beads = createInstances(THREE, object, 'Climbing water', new THREE.IcosahedronGeometry(.2, 1), new THREE.MeshBasicMaterial({ color: 0x7cdcff }), count), p = new THREE.Vector3();
    return (k, t) => { const drink = Math.max(k, state.drink); bark.emissive.copy(wet).multiplyScalar(.75 * drink); beads.mesh.visible = drink > .01; if (beads.mesh.visible) for (let i = 0; i < count; i++) { const u = (t * .32 + i / count * 5 + chance(i) * .06) % 1, a = i * 2.39996 + t, one = curves[i % 5], out = (i % 5 ? .32 : .62) * (1 - u) * .4 + (i % 5 ? .42 : 1.05) * u; one.getPointAt(1 - u, p); beads.put(i, [p.x + Math.sin(a) * out, p.y, p.z + Math.cos(a) * out], Math.max(.0001, drink * Math.min(1, 8 * Math.sin(Math.PI * u)) * (.7 + .5 * chance(i + 2)))); } };
  }, { duration: 3.6 });

  // An acorn drinks and sprouts.
  prop('acorn', 'Acorn', { y: 1.2, radius: 1.8 }, 'sprout', object => {
    mound(object, 0x8a5c3c, 7, .95, 3); const body = addGroup(THREE, object, 'Acorn body', 0, .75, 0), b = own(body); b.ball(0xd89048, 0, 0, 0, .62, .75, .62); b.cone(0xd89048, 0, -.72, 0, .16, .3, 8).rotation.x = Math.PI; b.ball(0x8a5c34, 0, .42, 0, .72, .38, .72); eyesOf(body, .2, .06, .55, .1); mesh(new THREE.TorusGeometry(.12, .025, 5, 12, Math.PI).rotateZ(Math.PI), lambert(THREE, INK), 0, -.18, .6, 1, 1, 1, body); for (const s of [-1, 1]) b.ball(0xff9a88, s * .36, -.12, .48, .09, .06, .04);
    const shoot = addGroup(THREE, object, 'Shoot', 0, 1.45, 0); mesh(rootGeometry(THREE, [[0, 0, 0], [.12, .6, 0], [-.05, 1.2, 0], [0, 1.7, 0]], .09, .05, { steps: 8, sides: 6 }).geometry, lambert(THREE, 0x8cd858), 0, 0, 0, 1, 1, 1, shoot); const leaves = [-1, 1].map(s => { const leaf = addGroup(THREE, shoot, 'Shoot leaf', 0, 1.65, 0); own(leaf).ball(0x74cc48, s * .48, .08, 0, .5, .07, .27); return { leaf, s }; });
    return (k, t, phase) => { const grow = smooth(Math.max(state.sprout, k)); shoot.scale.setScalar(.25 + .75 * grow); for (const { leaf, s } of leaves) leaf.rotation.z = s * (1.1 - .85 * grow + .08 * Math.sin(t * 1.6)); body.rotation.z = .04 * Math.sin(t) + .16 * k * Math.sin(phase * .7); };
  }, { duration: 3.4 });

  // An earthworm with a bow tie.
  prop('worm', 'Earthworm', { y: 1.4, radius: 1.8 }, 'worm', object => {
    mound(object, 0x7c5034, 8, 1, 11); const links = Array.from({ length: 9 }, (_, i) => { const link = addGroup(THREE, object, 'Worm link'), r = i > 7 ? .46 : .4; own(link).ball(i === 4 ? 0xffc0b4 : i % 2 ? 0xf08c8c : 0xf49c98, 0, 0, 0, r, r * .85, r); return link; }), head = links[8], h = own(head); eyesOf(head, .19, .12, .36, .14); for (const s of [-1, 1]) { h.ball(0xff6c80, s * .3, -.08, .32, .08, .05, .04); h.cone(0x5a8ce8, s * .17, -.42, .36, .13, .26, 5).rotation.z = s * Math.PI / 2; } h.ball(0xffd850, 0, -.42, .38, .07); mesh(new THREE.TorusGeometry(.11, .025, 5, 12, Math.PI).rotateZ(Math.PI), lambert(THREE, INK), 0, -.06, .43, 1, 1, 1, head);
    return (k, t, phase) => { const up = .55 + .45 * Math.max(state.wake, k); links.forEach((link, i) => { const u = i / 8; link.position.set((.22 * Math.sin(t * 1.5 - i * .6) + .45 * k * Math.sin(phase * .55 - i * .5)) * u, -.3 + i * .38 * up, .5 * u * u); }); head.rotation.set(0, .15 * Math.sin(t * .8), .1 * Math.sin(t * 1.1) + .2 * k * Math.sin(phase * .55)); };
  });

  // A mole with a lamp on its helmet digs.
  prop('mole', 'Mole', { y: 1.4, radius: 2 }, 'mole', object => {
    const hole = mesh(new THREE.SphereGeometry(2.1, 14, 8, 0, TAU, 0, Math.PI / 2), lambert(THREE, 0x4c3222), 0, 0, -1, 1, 1.1, .7, object); hole.name = 'Burrow'; mound(object, 0x9c6c44, 9, 1.9, 21);
    const body = addGroup(THREE, object, 'Mole body', 0, 0, .9), b = own(body), fur = 0x5c5870; b.ball(fur, 0, .85, 0, .72, .85, .62); b.ball(0x8c88a0, 0, .7, .3, .46, .55, .36); b.ball(fur, 0, 1.6, .15, .5, .46, .5); b.cone(0x8c88a0, 0, 1.5, .72, .22, .5, 8).rotation.x = Math.PI / 2; b.ball(0xff88a0, 0, 1.52, .98, .13); for (const s of [-1, 1]) { b.ball(INK, s * .2, 1.72, .58, .055); b.ball(0xff88a0, s * .3, .1, .4, .2, .12, .3); } b.ball(0xffc838, 0, 1.92, .08, .54, .26, .54); b.box(0xffc838, 0, 1.85, .5, .7, .06, .3); const lamp = mesh(round, new THREE.MeshBasicMaterial({ color: 0xfff6b0 }), 0, 2.02, .6, .15, .15, .09, body); lamp.name = 'Lamp';
    const paws = [-1, 1].map(s => { const paw = addGroup(THREE, body, 'Mole paw', s * .62, 1.1, .25), q = own(paw); q.ball(fur, s * .08, -.2, .1, .17, .32, .17); q.ball(0xff88a0, s * .1, -.5, .2, .24, .24, .12); for (let i = -1; i < 2; i++) q.cone(WHITE, s * .1 + i * .13, -.72, .24, .05, .18, 5).rotation.x = Math.PI; return { paw, s }; }), crumbs = createInstances(THREE, object, 'Crumbs', new THREE.DodecahedronGeometry(.13, 0), lambert(THREE, 0x9c6c44), 16);
    return (k, t, phase) => { body.rotation.y = .12 * Math.sin(t * .7); body.position.y = .06 * Math.sin(t * 1.6); for (const { paw, s } of paws) paw.rotation.x = -.35 - .1 * Math.sin(t * 1.5 + s) - .75 * k * (1 + Math.sin(phase * .9 + (s > 0 ? Math.PI : 0))); for (let i = 0; i < 16; i++) { const u = (t * .9 + i / 16) % 1, a = i * 2.39996; crumbs.put(i, [Math.sin(a) * (.8 + 1.2 * u), .6 + 5.5 * u * (1 - u), 1.3 + Math.cos(a) * u], Math.max(.0001, k * Math.sin(Math.PI * u))); } };
  });

  // Glowworms hang from the ceiling like little lamps.
  prop('glowworms', 'Glowworms', { y: 6.4, radius: 2.4 }, 'glowworms', object => {
    const glow = new THREE.MeshBasicMaterial({ color: 0xc8ff8c }), worms = Array.from({ length: 7 }, (_, i) => { const drop = 6.4 + 2.6 * chance(i + 2), line = addGroup(THREE, object, 'Glow thread', -2.1 + i * .7, DEPTH, 1.1 * (chance(i) - .5)); own(line).pipe(0xf0ecd8, 0, -drop / 2, 0, .02, .02, drop, 4); const bulb = addGroup(THREE, line, 'Glowworm', 0, -drop, 0); mesh(round, glow, 0, -.18, 0, .2, .3, .2, bulb).name = 'Glow'; own(bulb).ball(0x8c6444, 0, .16, 0, .15, .16, .15); return { line, bulb, i }; }), low = new THREE.Color(0x98c868), high = new THREE.Color(0xf0ffb0);
    return (k, t, phase) => { const shine = Math.max(k, state.dark); glow.color.copy(low).lerp(high, shine); for (const { line, bulb, i } of worms) { line.rotation.z = .02 * Math.sin(t * .9 + i) + .05 * k * Math.sin(phase * .4 + i); bulb.scale.setScalar(1 + .45 * shine + .06 * Math.sin(t * 2 + i * 2)); } };
  });

  // Ants carry leaves along their shelf.
  prop('ants', 'Ants', { y: 1.2, radius: 2.2 }, 'ants', object => {
    mesh(new THREE.DodecahedronGeometry(1, 0), lambert(THREE, 0xb07c50), 0, .35, -.3, 3, .55, 1.3, object); mesh(new THREE.DodecahedronGeometry(1, 0), lambert(THREE, 0x9c6a44), .4, .1, .5, 2.6, .5, 1, object); const ants = Array.from({ length: 5 }, (_, i) => { const ant = addGroup(THREE, object, 'Ant'), a = own(ant), red = 0xb0483c; a.ball(red, 0, .32, -.36, .24, .22, .3); a.ball(red, 0, .32, .02, .15, .14, .18); a.ball(red, 0, .4, .36, .2, .19, .2); for (const s of [-1, 1]) { a.ball(WHITE, s * .1, .46, .5, .07); a.ball(INK, s * .1, .46, .56, .035); a.pipe(INK, s * .1, .66, .44, .012, .012, .3, 4).rotation.z = -s * .4; for (const z of [-.15, .05, .22]) a.pipe(0x7c3028, s * .2, .15, z, .02, .02, .34, 4).rotation.z = s * .5; } const load = addGroup(THREE, ant, 'Ant load', 0, .72, 0); own(load).ball([0x74cc48, 0xf0bc4c, 0xe87c50, 0x9cd858, 0xff9cc0][i], 0, .12, 0, .1, .34, .42); return { ant, load, i }; }); let walked = 0;
    return (k, t, phase, dt) => { walked = dt ? walked + dt * (.35 + .5 * k) : 0; for (const { ant, load, i } of ants) { const a = walked * .8 + i / 5 * TAU; ant.position.set(Math.sin(a) * 1.75, .86 + .35 * k * Math.max(0, Math.sin(phase * .7 - i)) + .02 * Math.sin(t * 9 + i), -.1 + Math.cos(a) * .55); ant.rotation.y = Math.atan2(Math.cos(a) * 1.75 + 0, -Math.sin(a) * 1.75); load.rotation.z = .1 * Math.sin(t * 2 + i); load.position.y = .72 + .25 * k; } };
  });

  // Crystals ring softly.
  prop('crystals', 'Crystals', { y: 1.5, radius: 2 }, 'crystal', object => {
    const skins = [0x8ce0ff, 0xd0a4ff, 0xffa8dc].map(color => new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: .25, specular: 0xffffff, shininess: 90, flatShading: true })), gems = Array.from({ length: 9 }, (_, i) => { const a = i * 2.39996, r = .35 * Math.sqrt(i) * 1.15, high = 3 - .25 * i, gem = addGroup(THREE, object, 'Crystal', Math.sin(a) * r, 0, Math.cos(a) * r); gem.rotation.set(Math.cos(a) * r * .3, 0, -Math.sin(a) * r * .3); mesh(new THREE.CylinderGeometry(.3, .36, high * .75, 6).translate(0, high * .375, 0), skins[i % 3], 0, 0, 0, 1, 1, 1, gem); mesh(new THREE.ConeGeometry(.3, high * .25, 6).translate(0, high * .875, 0), skins[i % 3], 0, 0, 0, 1, 1, 1, gem); return { gem, i }; });
    return (k, t, phase) => { const shine = Math.max(k, state.dark); skins.forEach((skin, i) => { skin.emissiveIntensity = .25 + .55 * shine * (.7 + .3 * Math.sin(t * 2.4 + i * 2)); }); for (const { gem, i } of gems) gem.scale.set(1, 1 + .16 * k * Math.sin(phase * .8 - i * .7) ** 2, 1); };
  });

  // A mouse in its pantry.
  prop('mouse', 'Mouse pantry', { y: 1.4, radius: 2 }, 'mouse', object => {
    const dome = mesh(new THREE.SphereGeometry(2.2, 14, 8, 0, TAU, 0, Math.PI / 2), lambert(THREE, 0x5a3c28), 0, 0, -1.2, 1, 1.05, .6, object); dome.name = 'Pantry'; const { box, ball, pipe } = own(object); box(0xc89058, 0, 1.75, .1, 2.6, .12, .6); box(0xc89058, -1.15, .87, .1, .12, 1.75, .5); box(0xc89058, 1.15, .87, .1, .12, 1.75, .5); for (const [x, tint] of [[-.9, 0xe86850], [-.35, 0xf4c44c], [.2, 0xb45cc0]]) { pipe(tint, x, 2.05, .1, .2, .2, .46, 10); pipe(0xfff4dc, x, 2.33, .1, .22, .22, .1, 10); } ball(0xd89048, .8, 2, .1, .2, .25, .2); ball(0xf0b85c, 1.6, .3, .7, .3); ball(0xd89048, -1.6, .28, .8, .28);
    const mouse = addGroup(THREE, object, 'Mouse', 0, 0, .75), m = own(mouse), fur = 0xc8b4a4; m.ball(fur, 0, .55, 0, .42, .55, .38); m.ball(0xfff0e4, 0, .5, .16, .28, .4, .26); m.ball(fur, 0, 1.2, .08, .36, .33, .36); m.ball(0xff90a8, 0, 1.15, .46, .07); for (const s of [-1, 1]) { m.ball(fur, s * .33, 1.52, 0, .24, .24, .07); m.ball(0xffb4c0, s * .33, 1.52, .05, .16, .16, .04); m.ball(INK, s * .14, 1.28, .37, .055); m.ball(fur, s * .2, .07, .22, .14, .08, .22); } const cheese = addGroup(THREE, mouse, 'Cheese', 0, .75, .5); mesh(new THREE.CylinderGeometry(.42, .42, .26, 3), lambert(THREE, 0xffd44c), 0, 0, 0, 1, 1, 1, cheese); for (const s of [-1, 1]) own(cheese).ball(fur, s * .3, -.04, 0, .11);
    return (k, t, phase) => { mouse.position.y = .45 * k * Math.abs(Math.sin(phase * .55)); mouse.rotation.z = .04 * Math.sin(t * 1.3); mouse.rotation.y = .1 * Math.sin(t * .8); cheese.position.y = .75 + .06 * Math.sin(t * 1.8) + .95 * k; cheese.rotation.y = .3 * Math.sin(t * .6); };
  });

  // An ammonite in its stone, older than the forest.
  prop('ammonite', 'Ammonite', { y: 1.5, radius: 2 }, 'ammonite', object => {
    mesh(new THREE.DodecahedronGeometry(1.7, 0), lambert(THREE, 0x8c94a4), 0, 1, -.7, 1.15, 1, .7, object); const shell = addGroup(THREE, object, 'Ammonite shell', 0, 1.45, .55), cream = lambert(THREE, 0xf0d4a4, { emissive: 0x000000 }), brown = lambert(THREE, 0xd0a068, { emissive: 0x000000 }), light = new THREE.Color(0x806020); for (let i = 0; i < 40; i++) { const a = i * .42, r = 1.18 * Math.exp(-i * .052), s = r * .34; mesh(round, i % 2 ? cream : brown, Math.cos(a) * r, Math.sin(a) * r, 0, s, s, s * .85, shell); }
    return (k, t, phase) => { shell.rotation.z = .5 * k * Math.sin(phase * .35); const shine = Math.max(k, .5 * state.dark); for (const skin of [cream, brown]) skin.emissive.copy(light).multiplyScalar(shine); shell.scale.setScalar(1 + .1 * k * Math.sin(phase * .35) ** 2); };
  });
  return { state, targets: set.targets, update: set.update, reset() { state.drink = state.sprout = state.wake = state.dark = 0; set.reset(); } };
}
