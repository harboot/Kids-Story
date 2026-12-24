import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances } from './props.js';

// A misty morning in the apple tree: banks of mist, and who is awake (scene 8).
export const MORNING = Object.freeze({ web: [6.4, 8.2, -8.6], dewleaf: [10.6, 9.4, -5.8], apples: [-6.6, 13.5, -8], inchworm: [-1.5, 6.2, 0] });

/** Banks of mist that drift round the tree; `set(k, dt)` 1 thick .. 0 gone. */
export function createMist(THREE, scene) {
  const COUNT = 22, look = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .34, depthWrite: false }), banks = createInstances(THREE, scene, 'Mist', new THREE.IcosahedronGeometry(1, 2), look, COUNT);
  let time = 0;
  return { set(k, dt) { time += dt; look.opacity = .34 * k; banks.mesh.visible = k > .01; for (let i = 0; i < COUNT; i++) { const a = i / COUNT * TAU + time * .012 * (i % 2 ? 1 : -1), r = 17 + 15 * chance(i + 3); banks.put(i, [Math.sin(a) * r, -11 + 13 * chance(i + 40) + (1 - k) * 4, Math.cos(a) * r], [6 + 4 * chance(i + 60), 1 + 1.2 * chance(i + 80), 4 + 2 * chance(i + 90)], [0, a, 0]); } }, reset() { time = 0; } };
}

export function addMorningLife(THREE, set, kit) {
  const { mesh, round, matte } = kit, water = new THREE.MeshLambertMaterial({ color: 0xd4f4ff, emissive: 0x4a8aa4 }), eye = (parent, x, y, z, r) => { mesh(round, matte(0xffffff), x, y, z, r, r * 1.1, r * .6, parent); mesh(round, matte(0x241c28), x * .95, y, z + r * .42, r * .6, r * .78, r * .36, parent); mesh(round, matte(0xffffff), x * .8, y + r * .35, z + r * .72, r * .2, r * .22, r * .12, parent); };

  set.prop('web', 'Spider web', MORNING.web, -.3, { y: 0, radius: 3 }, 'spider', object => {
    const web = addGroup(THREE, object, 'Web threads'), silk = new THREE.MeshBasicMaterial({ color: 0xffffff }), rod = (x, y, X, Y, r = .022) => { const long = Math.hypot(X - x, Y - y), one = mesh(new THREE.CylinderGeometry(r, r, long, 4), silk, (x + X) / 2, (y + Y) / 2, 0, 1, 1, 1, web); one.rotation.z = -Math.atan2(X - x, Y - y); }, SPOKES = 10, tip = (i, r) => { const a = i / SPOKES * TAU; return [Math.sin(a) * r, Math.cos(a) * r]; };
    for (let i = 0; i < SPOKES; i++) { rod(0, 0, ...tip(i, i ? 2.9 : 5.2)); for (let n = 1; n < 6; n++) rod(...tip(i, n * .5), ...tip(i + 1, n * .5)); }
    const drops = createInstances(THREE, web, 'Web dew', new THREE.IcosahedronGeometry(.075, 1), water, 50); for (let i = 0; i < 50; i++) { const [x, y] = tip(i % 10, (1 + Math.floor(i / 10)) * .5); drops.put(i, [x, y - .04, .03], .7 + .6 * chance(i)); }
    const spider = addGroup(THREE, object, 'Spider body', 0, -.1, .3), plum = matte(0x8a6ab4), legs = []; mesh(round, plum, 0, .3, -.05, .52, .55, .46, spider); for (const [x, y] of [[-.2, .5], [.22, .42], [0, .7]]) mesh(round, matte(0xc4a8e4), x, y, .32, .1, .1, .06, spider); mesh(round, plum, 0, -.32, .1, .4, .36, .36, spider); for (const s of [-1, 1]) { eye(spider, s * .17, -.26, .42, .14); mesh(round, matte(0xff9ab0), s * .28, -.44, .34, .07, .045, .03, spider); }
    mesh(new THREE.TorusGeometry(.1, .02, 4, 10, Math.PI).rotateZ(Math.PI), matte(0x3a2a4a), 0, -.46, .45, 1, 1, 1, spider);
    for (const s of [-1, 1]) for (let n = 0; n < 4; n++) { const leg = addGroup(THREE, spider, 'Spider leg', s * .3, .1 - n * .1, 0); mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [s * .45, .3, .22], [s * .95, -.1, 0]].map(p => new THREE.Vector3(...p))), 8, .045, 5), matte(0x6a4e94), 0, 0, 0, 1, 1, 1, leg); legs.push({ leg, s, base: s * (.75 - n * .5), n }); }
    return (k, time, phase) => { web.position.z = .06 * Math.sin(time * .9); spider.position.y = -.1 + .1 * Math.sin(time * .8) + .7 * k * Math.sin(phase * .5); spider.rotation.z = .4 * k * Math.sin(phase * .45); for (const { leg, base, n, s } of legs) leg.rotation.z = base + .05 * Math.sin(time * 1.5 + n) + .3 * k * s * Math.sin(phase * .9 + n); };
  });

  set.prop('dewleaf', 'Dew leaf', MORNING.dewleaf, -.95, { y: -.4, radius: 2.8 }, 'drip', object => {
    const leaf = addGroup(THREE, object, 'Big apple leaf'), green = matte(0x7cc060), pale = matte(0xc4e89a); mesh(round, green, 0, 0, 0, 1.6, 2.6, .12, leaf); mesh(round, pale, 0, 0, .1, .07, 2.4, .06, leaf); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) mesh(round, pale, s * .6, 1.3 - i * .65, .1, .62, .035, .05, leaf).rotation.z = s * .45; mesh(new THREE.CylinderGeometry(.09, .09, 1.6, 6), matte(0x8e664c), 0, 3.3, 0, 1, 1, 1, leaf);
    const drops = [[-.7, 1, .4], [.6, .3, .5], [-.4, -.9, .42], [.5, 1.6, .3], [0, -2.1, .46]].map(([x, y, r], i) => { const drop = addGroup(THREE, leaf, 'Dew pearl', x, y, .3); mesh(new THREE.IcosahedronGeometry(r, 2), water, 0, 0, 0, 1, 1.1, .8, drop); mesh(round, matte(0xffffff), -r * .35, r * .4, r * .65, r * .18, r * .24, r * .1, drop); return { drop, y, i }; });
    return (k, time, phase) => { leaf.rotation.z = .05 * Math.sin(time * .8) + .12 * k * Math.sin(phase * .5); for (const { drop, y, i } of drops) { const wobble = .04 * Math.sin(time * 1.6 + i) + .16 * k * Math.sin(phase * 1.1 - i); drop.scale.set(1 - wobble * .5, 1 + wobble, 1); drop.position.y = y - .35 * k * Math.sin(phase * .5 + i) ** 2; } };
  });

  set.prop('apples', 'Red apples', MORNING.apples, .5, { y: -3.6, radius: 2.8 }, 'thud', object => {
    const apples = [[-1.1, 3, .95, 0xf0483c], [.9, 3.8, 1.05, 0xf4683c], [.1, 5, .85, 0xb8d454]].map(([x, long, r, tint], i) => { const one = addGroup(THREE, object, 'Hanging apple', x, 0, i * .3); mesh(new THREE.CylinderGeometry(.06, .06, long, 5), matte(0x8e664c), 0, -long / 2, 0, 1, 1, 1, one); for (const s of [-1, 1]) mesh(round, matte(tint), s * r * .22, -long - r * .8, 0, r * .84, r * .92, r, one); mesh(round, matte(0x6ab04a), .4, -long + .05, 0, .5, .08, .24, one).rotation.z = .3; mesh(round, matte(0xffffff), -r * .45, -long - r * .5, r * .82, r * .14, r * .22, r * .08, one); return { one, i }; });
    return (k, time, phase) => { for (const { one, i } of apples) one.rotation.z = .04 * Math.sin(time * .8 + i) + .26 * k * Math.sin(phase * .5 + i * 1.3); };
  });

  set.prop('inchworm', 'Inchworm', MORNING.inchworm, .2, { y: .5, radius: 1 }, 'crawl', object => {
    const parts = Array.from({ length: 9 }, (_, i) => { const part = addGroup(THREE, object, 'Inchworm part'), r = i === 8 ? .25 : .17; mesh(round, matte(i % 2 ? 0x9ad84a : 0xb4e86a), 0, 0, 0, r, r, r, part); if (i === 8) { eye(part, -.1, .06, .2, .075); eye(part, .1, .06, .2, .075); mesh(round, matte(0xff9a90), .17, -.06, .17, .04, .03, .02, part); mesh(round, matte(0xff9a90), -.17, -.06, .17, .04, .03, .02, part); } return part; });
    return (k, time, phase) => { const hump = .5 + .35 * Math.sin(time * 1.4) + .35 * k * Math.sin(phase * .7), half = .85 - .22 * hump; parts.forEach((part, i) => { const u = i / 8; part.position.set((u * 2 - 1) * half, .18 + Math.sin(Math.PI * u) * hump * .85 + (i === 8 ? .1 + .3 * k : i === 7 ? .15 * k : 0), .05); }); };
  });
}
