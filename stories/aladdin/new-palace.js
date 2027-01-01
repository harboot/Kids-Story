import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, arc, chance, createInstances, createReaction, lambert } from './props.js';

// Aladdin's new palace (scene 7): fourteen pieces that fly in one after another with
// `built` (0..1). Walls and towers grow out of the ground, the rest comes down from the sky.
export const PALACE = Object.freeze({ x: 0, z: -17, wide: 10, front: 5 });
/** Dome colours by scheme; a scheme with one colour paints every dome the same. */
export const DOME_COLORS = Object.freeze([Object.freeze([0x7a4ad8, 0x2ab4b0]), Object.freeze([0xf0486a, 0xffb0c0]), Object.freeze([0x28b068, 0xc4e85a]), Object.freeze([0xff5a6a, 0xffa83c, 0xffe04a, 0x4ac870, 0x4a9af0])]);
const LENGTH = .2, spring = u => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2);

/** A pointed arch one wide and 1.55 high, standing on y = 0. */
export function archShape(THREE) { const s = new THREE.Shape(); s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(.5, .9); s.quadraticCurveTo(.46, 1.25, 0, 1.55); s.quadraticCurveTo(-.46, 1.25, -.5, .9); s.lineTo(-.5, 0); return s; }

export function createNewPalace(THREE, scene, kit, { sound = () => {} } = {}) {
  const object = addGroup(THREE, scene, 'New palace', PALACE.x, 0, PALACE.z), { mesh, box, matte } = kit, pearl = matte(0xfff4ea), blush = matte(0xf8d0d8), lilac = matte(0xd8c4f4), gold = lambert(THREE, 0xffc93c, { emissive: 0x6a4000, emissiveIntensity: .5 });
  const arch = new THREE.ExtrudeGeometry(archShape(THREE), { depth: .12, bevelEnabled: false, curveSegments: 6 }), onion = new THREE.LatheGeometry([[0, 0], [.86, 0], [1, .22], [1.04, .5], [.9, .85], [.55, 1.15], [.2, 1.36], [.06, 1.6], [0, 1.75]].map(([r, y]) => new THREE.Vector2(r, y)), 20);
  const glass = lambert(THREE, 0xffffff, { emissive: 0xffa040, emissiveIntensity: .9 }), pieces = [], domes = [], windows = [], swing = [];
  const piece = (name, from, high, build) => { const group = addGroup(THREE, object, name), at = []; build(group, (x, y, z, w, h) => { mesh(arch, gold, x, y - .06 * h, z, w * 1.24, h * 1.14, .8, group); at.push([x, y, z + .03, w, h]); }); if (at.length) { const panes = createInstances(THREE, group, 'Palace windows', arch, glass, at.length); at.forEach(([x, y, z, w, h], i) => { panes.put(i, [x, y, z], [w, h, 1]); panes.color(i, [0xffd070, 0xff9ab8, 0x8ae0f0][(i + pieces.length) % 3]); }); windows.push({ panes, at }); } pieces.push({ group, from, high }); };
  // Carved stone, tiles, railings and flowers of one piece, painted into one mesh: `put(shape, colour, at, scale, turn)`.
  const cube = new THREE.BoxGeometry(1, 1, 1), bead = new THREE.IcosahedronGeometry(1, 0), post = new THREE.CylinderGeometry(1, 1, 1, 8).translate(0, .5, 0), TILES = [0x7a4ad8, 0x2ab4b0, 0xffd070], ROSES = [0xff7a9a, 0xffe07a, 0xffffff, 0xc89aff];
  const trim = (group, build) => { const paint = createPainter(THREE); build((shape, color, at, scale, turn) => paint.add(shape, color, { at, scale, turn })); paint.mesh('Palace trim', group, { flatShading: true }); };
  const balcony = (put, x, y, z, wide) => { put(cube, 0xfff8f0, [x, y, z], [wide, .12, .7]); put(cube, 0xffc93c, [x, y + .5, z + .32], [wide, .07, .07]); for (let n = 0; n < Math.round(wide / .22); n++) put(post, 0xffc93c, [x - wide / 2 + .11 + n * .22, y, z + .32], [.03, .5, .03]); for (let n = 0; n < Math.round(wide / .3); n++) { const u = x - wide / 2 + .15 + n * .3; put(bead, 0x5cae50, [u, y + .08, z + .4], [.17, .15, .13], [0, n, 0]); put(bead, ROSES[n % 4], [u, y + .2, z + .46], [.08, .07, .07]); } };
  const dome = (group, x, y, z, r, n) => { const paint = lambert(THREE, 0xffffff, { emissive: 0x181020 }), top = mesh(onion, paint, x, y, z, r, r * 1.05, r, group); top.name = 'Palace dome'; domes.push({ paint, n, color: new THREE.Color(DOME_COLORS[0][n % 2]) }); mesh(new THREE.TorusGeometry(r * .92, r * .09, 6, 22).rotateX(Math.PI / 2), gold, x, y + .02, z, 1, 1, 1, group); mesh(new THREE.ConeGeometry(.07 * r + .03, .7 * r, 6), gold, x, y + 2.05 * r, z, 1, 1, 1, group); mesh(kit.round, gold, x, y + 1.8 * r, z, .1 * r + .03, .1 * r + .03, .1 * r + .03, group); };
  const tower = (group, x, z, r, h) => { mesh(new THREE.CylinderGeometry(r * .88, r, h, 14), pearl, x, h / 2, z, 1, 1, 1, group); for (const u of [.36, .7, 1]) mesh(new THREE.CylinderGeometry(r * 1.12, r * 1.02, .26, 14), u === .7 ? lilac : gold, x, h * u - .1, z, 1, 1, 1, group); };
  piece('Palace steps', 'up', 1.2, g => { for (let i = 0; i < 3; i++) mesh(box, i % 2 ? blush : pearl, 0, .12 + i * .24, .4 - i * .42, 15.4 - i * .8, .24, 9 - i * .8, g); });
  piece('Great hall', 'up', 5.4, (g, window) => { mesh(box, pearl, 0, 2.7, -.6, 11.6, 4.2, 6, g); mesh(box, gold, 0, 4.86, -.6, 12, .24, 6.4, g); mesh(box, lilac, 0, 1, 2.42, 11.7, .5, .1, g); for (let i = 0; i < 9; i++) mesh(box, i % 2 ? blush : pearl, -5.6 + i * 1.4, 5.3, 2.3, .7, .7, .4, g); for (const x of [-4.8, -3.2, 3.2, 4.8]) { window(x, 1.4, 2.4, .8, 1.1); window(x, 3.3, 2.4, .7, .8); }
    trim(g, put => { for (const x of [-5.6, -4, -2.3, 2.3, 4, 5.6]) { put(post, 0xfffaf0, [x, .6, 2.62], [.15, 3.7, .15]); put(cube, 0xffc93c, [x, 4.35, 2.62], [.44, .18, .44]); put(cube, 0xf0a8b8, [x, .7, 2.62], [.44, .28, .44]); } for (let i = 0; i < 24; i++) put(cube, TILES[i % 3], [-5.5 + i * .478, 4.62, 2.42], [.27, .27, .08], [0, 0, Math.PI / 4]); for (const x of [-4.8, -3.15, 3.15, 4.8]) balcony(put, x, 3.1, 2.72, 1.2); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) put(cube, TILES[i % 2], [s * 5.84, 1.6 + i * .6, .4 - i % 2], [.06, .5, .5], [Math.PI / 4, 0, 0]); }); });
  for (const s of [-1, 1]) piece(s < 0 ? 'Left tower' : 'Right tower', 'up', 9, (g, window) => { tower(g, s * 7.1, 1.2, 1.15, 7.8); for (const y of [1.6, 4, 6]) window(s * 7.1, y, 2.2, .55, .8);
    trim(g, put => { for (const [y, r] of [[2.72, 1.24], [5.36, 1.2], [7.5, 1.2]]) for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; put(cube, TILES[i % 3], [s * 7.1 + Math.sin(a) * r, y - .34, 1.2 + Math.cos(a) * r], [.2, .2, .08], [0, a, 0]); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; put(cube, 0xfff8f0, [s * 7.1 + Math.sin(a) * 1.28, 7.98, 1.2 + Math.cos(a) * 1.28], [.3, .42, .16], [0, a, 0]); } balcony(put, s * 7.1, 3.75, 2.6, 1); }); });
  for (const s of [-1, 1]) piece(s < 0 ? 'Left dome' : 'Right dome', 'down', 9, g => dome(g, s * 7.1, 7.8, 1.2, 1.25, s < 0 ? 1 : 3));
  piece('Upper hall', 'down', 9, (g, window) => { mesh(box, blush, 0, 6.4, -.9, 7, 3, 4.4, g); mesh(box, gold, 0, 7.95, -.9, 7.4, .24, 4.8, g); for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) window(x, 5.7, 1.3, .7, 1);
    trim(g, put => { balcony(put, 0, 5.35, 1.66, 5.4); for (let i = 0; i < 15; i++) put(cube, TILES[i % 3], [-3.3 + i * .471, 7.6, 1.33], [.25, .25, .08], [0, 0, Math.PI / 4]); for (let i = 0; i < 9; i++) put(cube, 0xfff8f0, [-3.4 + i * .85, 8.25, 1.35], [.42, .5, .24]); for (const x of [-1.8, -.6, .6, 1.8]) put(post, 0xfffaf0, [x, 5.4, 1.42], [.09, 2, .09]); }); });
  for (const s of [-1, 1]) piece(s < 0 ? 'Left spire' : 'Right spire', 'up', 13, (g, window) => { tower(g, s * 4.6, -4.2, .95, 11); window(s * 4.6, 9, -3.36, .5, .8);
    trim(g, put => { for (const y of [7.4, 10.6]) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; put(cube, TILES[(i + 1) % 3], [s * 4.6 + Math.sin(a) * .95, y, -4.2 + Math.cos(a) * .95], [.18, .18, .1], [0, a, Math.PI / 4]); } }); });
  for (const s of [-1, 1]) piece(s < 0 ? 'Left spire dome' : 'Right spire dome', 'down', 9, g => dome(g, s * 4.6, 11, -4.2, 1.05, s < 0 ? 2 : 4));
  piece('Palace gate', 'down', 8, g => { mesh(arch, gold, 0, .5, 2.44, 3.5, 2.9, 2.6, g); mesh(arch, matte(0x5a2aa0), 0, .5, 2.7, 2.8, 2.45, 1, g); for (let i = 0; i < 9; i++) { const a = (i - 4) * .36; mesh(kit.round, matte([0xff5a7a, 0x4ad8c0, 0xffe45a][i % 3]), Math.sin(a) * 1.75, 2.7 + Math.cos(a) * 1.75, 2.85, .15, .15, .1, g); } for (const s of [-1, 1]) mesh(kit.round, gold, s * .28, 1.7, 2.86, .11, .11, .08, g); mesh(box, gold, 0, 2, 2.84, .06, 3, .03, g); });
  piece('Main dome', 'down', 10, g => { mesh(new THREE.CylinderGeometry(2.7, 2.8, .7, 20), pearl, 0, 8.3, -.9, 1, 1, 1, g); dome(g, 0, 8.6, -.9, 2.75, 0); });
  piece('Palace flags', 'down', 6, g => { for (const [x, y, z, n] of [[-7.1, 10.9, 1.2, 0], [7.1, 10.9, 1.2, 1], [0, 15.2, -.9, 2]]) { mesh(new THREE.CylinderGeometry(.04, .04, 1.2, 5), gold, x, y, z, 1, 1, 1, g); const flag = addGroup(THREE, g, 'Palace flag', x, y + .35, z); mesh(new THREE.ConeGeometry(.32, 1.2, 3).rotateZ(-Math.PI / 2).scale(1, 1, .15), matte([0xf0486a, 0xffa83c, 0x4a9af0][n]), .62, 0, 0, 1, 1, 1, flag); swing.push(flag); } });
  const many = 110, dust = createInstances(THREE, object, 'Building sparks', new THREE.OctahedronGeometry(.13, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), many); for (let i = 0; i < many; i++) dust.color(i, [0xffe07a, 0xd8a0ff, 0xffffff][i % 3]);
  const hit = createHitBox(THREE, object, { y: 5, radius: 6, name: 'New palace hit area' }), react = createReaction(() => sound('windows'), { duration: 3 }), tint = new THREE.Color(); let time = 0, phase = 0;
  const palace = { id: 'palace', object, hit, onTap: () => react.onTap(), built: 0, scheme: 0,
    /** Where a flying ball of paint lands. */
    marks: Object.freeze([[-7.1, 9, PALACE.z + 1.2], [7.1, 9, PALACE.z + 1.2], [0, 11, PALACE.z - .9]].map(Object.freeze)),
    /** When piece `i` is in its place, as a value of `built`. */
    landed: i => (1 - LENGTH) * i / (pieces.length - 1) + LENGTH * .8, count: pieces.length,
    update(dt) {
      time += dt; phase += dt * 6; const k = react.step(dt);
      pieces.forEach(({ group, from, high }, i) => {
        const u = Math.max(0, Math.min(1, (palace.built - (1 - LENGTH) * i / (pieces.length - 1)) / LENGTH)), s = spring(u); group.visible = u > .001; group.position.y = from === 'up' ? high * (s - 1) : 7 * (1 - s); const wide = from === 'up' ? 1 : Math.max(.001, Math.min(1, smooth(u * 2.2))); group.scale.set(wide, wide, wide); group.rotation.y = from === 'up' ? 0 : .5 * (1 - smooth(u)); if (from === 'down' && wide < 1) group.position.y += high * (1 - wide);
      });
      const colors = DOME_COLORS[palace.scheme]; for (const one of domes) { one.color.lerp(tint.set(colors.length > 2 ? colors[one.n] : colors[one.n % 2]), Math.min(1, dt * 5)); one.paint.color.copy(one.color); }
      windows.forEach(({ panes, at }, w) => at.forEach(([x, y, z, wide, h], i) => { const s = 1 + .22 * k * Math.sin(phase * 1.1 + i * .9 + w); panes.put(i, [x, y, z + .04 * k], [wide * s, h * s, 1]); })); swing.forEach((flag, i) => { flag.rotation.y = .3 * Math.sin(time * 1.6 + i) + .5 * k * Math.sin(phase * .8 + i); });
      const busy = arc(palace.built, 1); dust.mesh.visible = busy > .01; if (dust.mesh.visible) for (let i = 0; i < many; i++) { const u = (chance(i) + time * .16) % 1, a = i * 2.4 + time * 1.3, r = 9 - 4.5 * u + chance(i + 7); dust.put(i, [Math.sin(a) * r, 13 * u, Math.cos(a) * r * .55], Math.max(.0001, Math.min(1, busy * 2.5) * Math.min(1, 7 * u, 5 * (1 - u)) * (.8 + .6 * Math.sin(time * 6 + i))), [0, a, 0]); }
    },
    reset() { react.reset(); time = phase = 0; palace.built = palace.scheme = 0; for (const one of domes) one.color.set(DOME_COLORS[0][one.n % 2]); } };
  return palace;
}

/** A palace as small as a cake that opens like a box over his hands: `show(size, open, y, time)`. */
export function createTinyPalace(THREE, scene, kit) {
  const object = addGroup(THREE, scene, 'Tiny palace'), { mesh, matte } = kit, pearl = matte(0xfff4ea), gold = matte(0xffc93c); mesh(new THREE.CylinderGeometry(.72, .78, .12, 18), gold, 0, .06, 0, 1, 1, 1, object); mesh(kit.box, pearl, 0, .32, 0, .8, .42, .6, object); for (let i = 0; i < 3; i++) mesh(kit.box, matte([0xff9ab8, 0xffd070, 0x8ae0f0][i]), (i - 1) * .24, .3, .305, .12, .2, .03, object);
  for (const x of [-.48, .48]) for (const z of [-.3, .3]) { mesh(new THREE.CylinderGeometry(.09, .1, .7, 10), pearl, x, .46, z, 1, 1, 1, object); mesh(new THREE.ConeGeometry(.14, .3, 10), matte(x * z > 0 ? 0xf0486a : 0x2ab4b0), x, .95, z, 1, 1, 1, object); }
  const lid = addGroup(THREE, object, 'Tiny dome', 0, .53, -.28); mesh(new THREE.SphereGeometry(.34, 16, 8, 0, TAU, 0, Math.PI / 2), matte(0x7a4ad8), 0, 0, .28, 1, 1.1, 1, lid); mesh(kit.round, gold, 0, .4, .28, .06, .08, .06, lid);
  const each = 26, n = each * 4, stars = createInstances(THREE, scene, 'Tiny fireworks', new THREE.OctahedronGeometry(.09, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), n); for (let i = 0; i < n; i++) stars.color(i, [0xff5a8a, 0xffe04a, 0x5ae0d0, 0xb88aff][Math.floor(i / each)]);
  return { show(size, open, y, time, burst = 0) {
    object.visible = size > .004; if (object.visible) { object.position.set(0, y, .1); object.scale.setScalar(size); object.rotation.y = .25 * Math.sin(time * 1.2); } lid.rotation.x = -1.7 * smooth(open); stars.mesh.visible = burst > 0 && burst < 1; if (!stars.mesh.visible) return;
    for (let i = 0; i < n; i++) { const shell = Math.floor(i / each), u = Math.max(0, Math.min(1, burst * 1.9 - shell * .3)), up = smooth(Math.min(1, u * 3)), out = smooth(Math.max(0, u - .25) / .75), side = [-1.5, 1.4, -.4, .6][shell], c = 1 - 2 * (i % each + .5) / each, ring = Math.sqrt(1 - c * c), a = i * 2.4, r = 1.25 * Math.sqrt(out); stars.put(i, [side * up + Math.sin(a) * ring * r, y + .6 + (1.5 + .35 * (shell % 2)) * up + c * r - .7 * out * out, -.3 + Math.cos(a) * ring * r], Math.max(.0001, u <= 0 || u >= 1 ? .0001 : 1.3 * (1 - out) + .15), [i, time * 3, 0]); }
  } };
}

/** Balls of paint that fly from his hands to the domes: `show(i, u, from, to)`. */
export function createPaintBalls(THREE, scene) {
  const tail = 9, balls = createInstances(THREE, scene, 'Paint balls', new THREE.IcosahedronGeometry(.3, 1), lambert(THREE, 0xffffff, { emissive: 0x404040 }), 3 * tail); for (let i = 0; i < 3 * tail; i++) balls.color(i, i < 2 * tail ? DOME_COLORS[1 + Math.floor(i / tail)][0] : DOME_COLORS[3][i % 5]);
  return { hide() { balls.mesh.visible = false; for (let i = 0; i < 3 * tail; i++) balls.put(i, [0, -9, 0], .0001); }, show(n, u, from, to) { balls.mesh.visible = true; for (let i = 0; i < tail; i++) { const v = Math.max(0, Math.min(1, u * 1.25 - i * .03)), on = v > 0 && v < 1 ? 1 : 0; balls.put(n * tail + i, [from[0] + (to[0] - from[0]) * v, from[1] + (to[1] - from[1]) * v + arc(v, 3.5), from[2] + (to[2] - from[2]) * v], Math.max(.0001, on * (1 + 1.2 * v) * (1 - i * .1)), [v * 9, i, 0]); } } };
}

/** A golden throne that puts itself together under him: `show(built, time)`. The seat is .84 high; his feet rest on a step. */
export function createThrone(THREE, scene) {
  const gold = 0xffc93c, violet = 0x8a52e0, rose = 0xf0587a, cream = 0xfff0dc, parts = [[0, .06, .1, 1.5, .12, 1.5, violet], [0, .2, .42, .8, .4, .42, gold], ...[-.29, 0, .29].map(x => [x, .43, -.22, .285, .7, .68, x ? cream : rose]), [0, .8, -.2, .9, .08, .72, rose], ...[-1, 1].flatMap(s => [[s * .52, .62, -.2, .14, 1, .72, gold], [s * .52, 1.16, -.17, .2, .1, .8, violet]]), ...[0, 1, 2, 3].flatMap(row => [-1, 0, 1].map(x => [x * .31, 1.1 + row * .52, -.62, .3, .5, .16, (row + x) % 2 ? rose : violet])), ...[-1, 1].flatMap(s => [[s * .54, 1.7, -.62, .14, 2.9, .2, gold], [s * .54, 3.24, -.62, .24, .24, .24, rose]]), [0, 3.02, -.62, 1.1, .14, .22, gold], [0, 3.34, -.62, .4, .4, .16, gold]], n = parts.length;
  const blocks = createInstances(THREE, scene, 'Throne', new THREE.BoxGeometry(1, 1, 1), lambert(THREE, 0xffffff, { emissive: 0x2a1408 }), n); parts.forEach((p, i) => blocks.color(i, p[6]));
  return { show(built, time) { blocks.mesh.visible = built > .002; if (!blocks.mesh.visible) return; parts.forEach(([x, y, z, w, h, d], i) => { const u = smooth(Math.max(0, Math.min(1, built * 1.6 - .6 * i / n))), a = i * 2.4 + (1 - u) * 4, r = 2.6 * (1 - u), tilt = i === n - 1 ? Math.PI / 4 : 0; blocks.put(i, [x + Math.sin(a) * r, y + arc(u, 1.1) - .3 * (1 - u), z + Math.cos(a) * r], [w, h, d].map(v => Math.max(.0001, v * Math.min(1, u * 3))), [(1 - u) * 3, (1 - u) * 4, tilt]); }); } };
}
