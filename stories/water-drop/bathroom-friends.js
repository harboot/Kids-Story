import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, createPropSet, lambert, shapesOf } from './props.js';
import { SHELF, SPOUT, WALL } from './waterworks.js';

// The things on the shelf round the washbasin in scene 9, giants for a water drop. All stand
// more than 10.2 m from Plip; only the spout of the tap reaches the middle, high above the camera.
export const BATH_PLACES = Object.freeze({ tap: Object.freeze([0, -11.6]), brushes: Object.freeze([6.4, -10]), soap: Object.freeze([-6, -10]), duck: Object.freeze([11.6, -3]), paste: Object.freeze([-12, -3]), sponge: Object.freeze([10.8, 6]), cactus: Object.freeze([-11, 6.4]), bottle: Object.freeze([4.4, 12]), mirror: Object.freeze([-12, WALL + .3]), window: Object.freeze([12, WALL + .6]) });
const INK = 0x1c2333, WHITE = 0xffffff, inward = ([x, z]) => Math.atan2(-x, -z);

export function createBathFriends(THREE, world, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, own = shapesOf(THREE, kit), set = createPropSet(THREE, world, sound), state = { gush: 0, shake: 0 };
  const prop = (id, name, hit, cue, build, options) => set.prop(id, name, BATH_PLACES[id], ['tap', 'mirror', 'window'].includes(id) ? 0 : inward(BATH_PLACES[id]), hit, cue, object => { object.position.y = SHELF; return build(object); }, options);
  /** A friendly face, `w` wide, on the front of a thing. */
  const face = (parent, y, z, w) => { const f = own(parent); for (const s of [-1, 1]) { f.ball(WHITE, s * w * .3, y, z, w * .16, w * .19, w * .08); f.ball(INK, s * w * .29, y - w * .01, z + w * .06, w * .09, w * .12, w * .05); f.ball(0xff9aa8, s * w * .48, y - w * .2, z - w * .03, w * .1, w * .07, w * .05); } mesh(new THREE.TorusGeometry(w * .14, w * .03, 5, 14, Math.PI).rotateZ(Math.PI), matte(INK), 0, y - w * .18, z + w * .03, 1, 1, 1, parent); };
  const bubbles = (parent, name, count) => createInstances(THREE, parent, name, new THREE.IcosahedronGeometry(.2, 1), new THREE.MeshPhongMaterial({ color: 0xe8f8ff, specular: 0xffffff, shininess: 100, transparent: true, opacity: .6 }), count);

  // The tap: its handles turn, water pours from the spout into the middle. `state.gush` opens it from the scene.
  prop('tap', 'Tap', { y: 4, radius: 2.6 }, 'tap', object => {
    const chrome = new THREE.MeshPhongMaterial({ color: 0xc8d8e8, specular: 0xffffff, shininess: 110, emissive: 0x202830 }), body = addGroup(THREE, object, 'Tap body'), reach = -BATH_PLACES.tap[1], high = SPOUT - SHELF + 1.7; body.add(new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.5, high, 20).translate(0, high / 2, 0), chrome)); body.add(new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, .5, 24).translate(0, .25, 0), chrome));
    const curve = new THREE.CatmullRomCurve3([[0, high - .6, 0], [0, high + 1.1, 1.2], [0, high + 1.7, 4.4], [0, high + 1.5, reach - 2.4], [0, high + .7, reach - .4], [0, high - .2, reach]].map(p => new THREE.Vector3(...p))); body.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 1, 16), chrome)); const lip = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, .5, 20), chrome); lip.position.set(0, high - .15, reach); body.add(lip); face(body, 3.4, 1.35, 1.7);
    const handles = [-1, 1].map(s => { const handle = addGroup(THREE, body, 'Tap handle', s * 2.1, 2.2, 0), h = own(handle); h.pipe(0xc8d8e8, -s * .5, 0, 0, .3, .3, 1.4, 10).rotation.z = Math.PI / 2; const wheel = addGroup(THREE, handle, 'Tap wheel', s * .45, 0, 0), w = own(wheel); for (let i = 0; i < 2; i++) w.box(s < 0 ? 0xf07870 : 0x58a8f0, 0, 0, 0, .35, i ? .35 : 1.9, i ? 1.9 : .35); w.ball(WHITE, s * .2, 0, 0, .3); return { wheel, s }; });
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(.62, .8, 1, 16).translate(0, -.5, 0), new THREE.MeshPhongMaterial({ color: 0x8cdcfa, emissive: 0x103850, specular: WHITE, shininess: 100, transparent: true, opacity: .8 })); stream.name = 'Tap stream'; stream.position.set(0, high - .3, reach); object.add(stream); let turn = 0;
    return (k, t, phase, dt) => { const gush = Math.max(k, state.gush); turn = dt ? turn + dt * 2.6 * k : 0; for (const { wheel, s } of handles) wheel.rotation.x = s * turn; stream.visible = gush > .02; stream.scale.set((.75 + .25 * gush) * (1 + .05 * Math.sin(t * 12)), Math.max(.001, gush * (high - .3 + SHELF)), .75 + .25 * gush); body.position.x = .05 * state.shake * Math.sin(t * 24); body.rotation.z = .012 * state.shake * Math.sin(t * 19) + .015 * k * Math.sin(phase); };
  }, { duration: 3 });

  // Two toothbrushes dance in their cup.
  prop('brushes', 'Toothbrushes', { y: 2.8, radius: 2.6 }, 'brushes', object => {
    mesh(new THREE.CylinderGeometry(1.5, 1.25, 2.6, 20, 1, true).translate(0, 1.3, 0), lambert(THREE, 0xffd45c, { side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, object); own(object).pipe(0xffd45c, 0, .1, 0, 1.25, 1.25, .2, 20); face(object, 1.5, 1.36, 1.3); const brushes = [[-.55, 0xff7090], [.55, 0x50b8f0]].map(([x, tint], i) => { const brush = addGroup(THREE, object, 'Toothbrush', x, .3, 0), b = own(brush); b.box(tint, 0, 2.2, 0, .38, 4.4, .26); b.box(tint, 0, 4.9, 0, .55, 1.4, .26); b.box(WHITE, 0, 4.95, .28, .46, 1.2, .32); b.box(i ? 0xa8e4ff : 0xffc8d4, 0, 4.95, .5, .46, .5, .14); const f = addGroup(THREE, brush, 'Brush face', 0, 3.6, .12); face(f, 0, 0, .55); return { brush, i }; });
    return (k, t, phase) => { for (const { brush, i } of brushes) { const s = i ? 1 : -1; brush.rotation.z = -s * .13 + .03 * Math.sin(t * 1.1 + i) + .16 * k * Math.sin(phase * .7); brush.position.y = .3 + .7 * k * Math.sin(phase * .7 + i * 1.6) ** 2; } };
  });

  // A bar of soap in its dish makes bubbles.
  prop('soap', 'Soap', { y: 1.2, radius: 2.3 }, 'bubbles', object => {
    const o = own(object); o.ball(0x9cdcc8, 0, .25, 0, 2.3, .4, 1.6); const soap = addGroup(THREE, object, 'Soap bar', 0, 1.15, 0), s = own(soap); s.ball(0xffa8c4, 0, 0, 0, 1.65, .8, 1.1); s.ball(0xffc0d4, 0, .3, 0, 1.3, .56, .82); face(soap, .1, 1.04, 1.5); const foam = bubbles(object, 'Soap foam', 20);
    return (k, t, phase) => { soap.rotation.z = .03 * Math.sin(t) + .14 * k * Math.sin(phase * .6); soap.position.y = 1.15 + .35 * k * Math.sin(phase * .6) ** 2; for (let i = 0; i < 20; i++) { const u = (t * .25 + chance(i)) % 1, a = i * 2.39996; foam.put(i, [Math.sin(a) * (1 + u), 1.3 + 4 * u, Math.cos(a) * (.7 + u)], Math.max(.0001, (.35 + 1.1 * k) * Math.min(1, 6 * Math.sin(Math.PI * u)) * (.6 + .8 * chance(i + 3)))); } };
  });

  // A rubber duck.
  prop('duck', 'Rubber duck', { y: 1.6, radius: 2.2 }, 'rubberduck', object => {
    const duck = addGroup(THREE, object, 'Duck body'), d = own(duck), sun = 0xffd638; d.ball(sun, 0, 1, 0, 1.25, 1, 1.5); d.cone(sun, 0, 1.55, -1.35, .55, 1, 8).rotation.x = -.9; d.ball(sun, 0, 2.4, .6, .88, .84, .86); d.ball(0xff8c34, 0, 2.25, 1.5, .42, .14, .42); for (const s of [-1, 1]) { d.ball(INK, s * .4, 2.65, 1.28, .13, .17, .08); d.ball(WHITE, s * .37, 2.71, 1.35, .05); d.ball(0xffc020, s * 1.15, 1.1, -.1, .22, .5, .8); }
    return (k, t, phase) => { const press = k * Math.sin(phase * .6) ** 2; duck.scale.set(1 + .14 * press, 1 - .26 * press, 1 + .14 * press); duck.rotation.z = .04 * Math.sin(t * 1.3) + .1 * k * Math.sin(phase * .3); };
  });

  // Toothpaste squeezes out a stripy worm.
  prop('paste', 'Toothpaste', { y: 2.2, radius: 2.2 }, 'paste', object => {
    const tube = addGroup(THREE, object, 'Paste tube'), p = own(tube); p.pipe(0xf4f4f8, 0, .35, 0, .62, .72, .7, 14); const shape = new THREE.CylinderGeometry(1, 1.05, 3.4, 18), at = shape.attributes.position; for (let i = 0; i < at.count; i++) { const u = at.getY(i) / 3.4 + .5; at.setZ(i, at.getZ(i) * (1 - .92 * u)); at.setX(i, at.getX(i) * (1 + .15 * u)); } shape.computeVertexNormals(); mesh(shape, lambert(THREE, 0x48c4b4), 0, 2.4, 0, 1, 1, 1, tube); p.box(0xf4f4f8, 0, 4.2, 0, 2.4, .3, .22); face(tube, 2, .82, 1.2);
    const worm = createInstances(THREE, object, 'Paste worm', new THREE.IcosahedronGeometry(.24, 1), lambert(THREE, 0xffffff), 18); for (let i = 0; i < 18; i++) worm.color(i, [0xffffff, 0x58d0e0, 0xff8ca0][i % 3]); return (k, t, phase) => { const squeeze = k * Math.sin(phase * .5) ** 2; tube.scale.set(1 + .06 * squeeze, 1 - .08 * squeeze, 1); tube.rotation.z = .025 * Math.sin(t * .9) + .06 * k * Math.sin(phase * .5); for (let i = 0; i < 18; i++) { const out = smooth(k * 1.6 - i * .035); worm.put(i, [.3 * Math.sin(i * .6), .2, .75 + i * .15 * out], Math.max(.0001, out)); } };
  });

  // A sponge drinks and lets go.
  prop('sponge', 'Sponge', { y: 1.2, radius: 2.1 }, 'sponge', object => {
    const sponge = addGroup(THREE, object, 'Sponge body'), s = own(sponge); s.box(0xffcf4a, 0, 1.15, 0, 3, 1.7, 1.7); s.box(0x58c088, 0, .2, 0, 3, .4, 1.7); for (let i = 0; i < 14; i++) s.ball(0xe8ac2c, (chance(i) - .5) * 2.6, .7 + 1.1 * chance(i + 5), .84, .07 + .09 * chance(i + 2), .07 + .09 * chance(i + 2), .05); face(sponge, 1.35, .88, 1.3); const drip = createInstances(THREE, object, 'Sponge drops', new THREE.IcosahedronGeometry(.12, 0), lambert(THREE, 0x8cd8fa, { emissive: 0x183848 }), 18);
    return (k, t, phase) => { const press = k * Math.sin(phase * .5) ** 2; sponge.scale.set(1 + .16 * press, 1 - .34 * press, 1 + .1 * press); sponge.rotation.z = .02 * Math.sin(t); for (let i = 0; i < 18; i++) { const u = (t * .9 + i / 18) % 1, a = i * 2.39996; drip.put(i, [Math.sin(a) * (1.5 + u), .5 + 3 * u * (1 - u), Math.cos(a) * (.9 + u)], Math.max(.0001, k * Math.sin(Math.PI * u))); } };
  });

  // A cactus in a pot puts out its flowers.
  prop('cactus', 'Cactus', { y: 2.2, radius: 2.2 }, 'cactus', object => {
    const o = own(object); o.pipe(0xe08058, 0, .75, 0, 1.2, .9, 1.5, 16); o.pipe(0xf09870, 0, 1.45, 0, 1.32, 1.32, .3, 16); const cactus = addGroup(THREE, object, 'Cactus body', 0, 1.5, 0), c = own(cactus), green = 0x58b468; c.ball(green, 0, 1.35, 0, .95, 1.5, .9); for (const s of [-1, 1]) { c.ball(green, s * 1.05, 1.2, 0, .45, .3, .3); c.ball(green, s * 1.35, 1.7 + .2 * s, 0, .3, .65, .3); } for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .5 + 2 * chance(i), r = Math.sqrt(Math.max(.05, 1 - ((y - 1.35) / 1.5) ** 2)); c.ball(0xf4ffe0, Math.sin(a) * r * .95, y, Math.cos(a) * r * .9, .05); } face(cactus, 1.45, .88, 1.1);
    const flowers = [[0, 2.85, 0], [-1.35, 2.15, 0], [1.35, 2.5, 0]].map(([x, y, z], i) => { const flower = addGroup(THREE, cactus, 'Cactus flower', x, y, z), f = own(flower); for (let n = 0; n < 6; n++) f.ball(i % 2 ? 0xffd050 : 0xff6c9c, Math.sin(n * TAU / 6) * .28, .05, Math.cos(n * TAU / 6) * .28, .2, .1, .2); f.ball(WHITE, 0, .12, 0, .16); return flower; }); return (k, t, phase) => { cactus.rotation.z = .03 * Math.sin(t * .9) + .13 * k * Math.sin(phase * .6); flowers.forEach((flower, i) => flower.scale.setScalar(.55 + .85 * smooth(k * 1.3 - i * .1))); };
  });

  // A pump bottle blows bubbles.
  prop('bottle', 'Pump bottle', { y: 2.2, radius: 2.1 }, 'pump', object => {
    const o = own(object); o.pipe(0xa884f0, 0, 1.5, 0, 1.1, 1.2, 3, 18); o.pipe(0xfff0fa, 0, 1.4, 0, 1.17, 1.21, 1.6, 18); o.pipe(0xa884f0, 0, 3.2, 0, .5, 1.05, .45, 18); face(object, 1.6, 1.16, 1.2); const pump = addGroup(THREE, object, 'Pump', 0, 3.5, 0), p = own(pump); p.pipe(WHITE, 0, .3, 0, .16, .16, .8, 9); p.box(WHITE, 0, .75, .35, .5, .26, 1.3); const foam = bubbles(object, 'Pump bubbles', 16);
    return (k, t, phase) => { pump.position.y = 3.5 - .42 * k * Math.sin(phase * .7) ** 2; for (let i = 0; i < 16; i++) { const u = (t * .4 + i / 16) % 1; foam.put(i, [.8 * Math.sin(i * 2.4) * u, 4.2 + 1.6 * u, 1.1 + 2 * u], Math.max(.0001, k * Math.min(1, 6 * Math.sin(Math.PI * u)) * (.6 + chance(i)))); } };
  });

  // The mirror gleams; a sparrow sings at the window.
  prop('mirror', 'Mirror', { y: 7, radius: 4 }, 'mirror', object => {
    mesh(new THREE.TorusGeometry(4, .35, 10, 44), matte(0xffd45c), 0, 7, .1, 1, 1, 1, object); mesh(new THREE.CircleGeometry(4, 44), new THREE.MeshPhongMaterial({ color: 0xb8e4f8, emissive: 0x405868, specular: WHITE, shininess: 120 }), 0, 7, .06, 1, 1, 1, object); const gleams = [-1, .5].map((x, i) => { const gleam = mesh(box, new THREE.MeshBasicMaterial({ color: WHITE, transparent: true, opacity: .55 }), x, 7, .12, i ? .35 : .8, 5, .02, object); gleam.name = 'Gleam'; gleam.rotation.z = -.6; return gleam; }), stars = createInstances(THREE, object, 'Mirror stars', new THREE.OctahedronGeometry(.4, 0).scale(.4, 1, .4), new THREE.MeshBasicMaterial({ color: 0xfffbe0 }), 9);
    return (k, t, phase) => { gleams.forEach((gleam, i) => { gleam.position.x = (i ? .5 : -1) + .25 * Math.sin(t * .5) + 1.2 * k * Math.sin(phase * .3); }); for (let i = 0; i < 9; i++) { const a = i * 2.39996, r = 3.6 * Math.sqrt((i + .5) / 9); stars.put(i, [Math.sin(a) * r, 7 + Math.cos(a) * r, .5], Math.max(.0001, k * (.6 + .5 * Math.sin(phase + i * 1.3))), [0, t * 2 + i, 0]); } };
  });
  prop('window', 'Window', { y: 8, radius: 4 }, 'sparrow', object => {
    const curtains = [-1, 1].map(s => { const curtain = addGroup(THREE, object, 'Curtain', s * 5.4, 12.6, .3); for (let i = 0; i < 4; i++) own(curtain).pipe(i % 2 ? 0xff9cb0 : 0xffb4c4, -s * i * .48 + s * .6, -4.2, .1 * (i % 2), .3, .36, 8.4, 8); return { curtain, s }; }); own(object).pipe(0xffd45c, 0, 12.8, .3, .13, .13, 13, 8).rotation.z = Math.PI / 2; const bird = addGroup(THREE, object, 'Sparrow', -1.5, 4.75, .3), b = own(bird); b.ball(0xb87c4c, 0, .7, 0, .62, .6, .8); b.ball(0xfff0d8, 0, .58, .3, .45, .45, .56); b.ball(0x8c5830, 0, 1.45, .3, .48, .44, .46); b.cone(0xffb03c, 0, 1.4, .85, .13, .35, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { b.ball(INK, s * .24, 1.55, .66, .07); b.ball(0x8c5830, s * .55, .72, -.05, .14, .36, .55); } mesh(round, matte(0x8c5830), 0, .65, -.95, .2, .1, .5, bird);
    return (k, t, phase) => { for (const { curtain, s } of curtains) curtain.rotation.z = s * (.02 * Math.sin(t * .8) + .07 * k * Math.sin(phase * .4)); bird.position.y = 4.75 + .7 * k * Math.abs(Math.sin(phase * .55)); bird.rotation.y = .4 * Math.sin(t * .7); };
  });
  return { state, targets: set.targets, update: set.update, reset() { state.gush = state.shake = 0; set.reset(); } };
}

/** Foam that gathers on Plip as a hat and a beard (`on` 0..1, `off` 0..1 throws it away), and a whirl in the water (`whirl` 0..1). */
export function createFoam(THREE, scene) {
  const count = 46, balls = createInstances(THREE, scene, 'Foam', new THREE.IcosahedronGeometry(.2, 1), new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0x586068, specular: 0xffffff, shininess: 60 }), count), places = Array.from({ length: count }, (_, i) => { const a = i * 2.39996; if (i < 24) { const u = (i + .5) / 24, r = .72 * Math.sqrt(u); return [Math.sin(a) * r, 1.75 + .75 * (1 - u), Math.cos(a) * r]; } const u = (i - 23.5) / 22, s = (i % 2 ? 1 : -1) * u ** .7; return [s * .72, .46 - .32 * (1 - Math.abs(s)) * chance(i), .84 * Math.cos(s * 1.05) + .06]; });
  const rings = createInstances(THREE, scene, 'Whirl', new THREE.TorusGeometry(1, .035, 5, 30, 4.4).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf0fcff }), 6); let time = 0;
  const foam = { on: 0, off: 0, yaw: 0, y: 0, whirl: 0,
    update(dt) { time += dt; balls.mesh.visible = foam.on > .01 && foam.off < 1; if (balls.mesh.visible) places.forEach(([x, y, z], i) => { const k = smooth(foam.on * 1.6 - .6 * chance(i)), a = i * 2.39996, c = Math.cos(foam.yaw), s = Math.sin(foam.yaw), far = 1 - k, fly = foam.off; balls.put(i, [x * c + z * s + Math.sin(a) * (3 * far + 3.4 * fly), Math.max(.05, (y + foam.y) * k + 2.4 * fly - 5 * fly * fly), z * c - x * s + Math.cos(a) * (3 * far + 3.4 * fly)], Math.max(.0001, Math.min(1, 4 * foam.on) * (.8 + .6 * chance(i + 4)) * (1 - fly))); }); rings.mesh.visible = foam.whirl > .01; if (rings.mesh.visible) for (let i = 0; i < 6; i++) { const r = .6 + i * .42; rings.put(i, [0, .06 + .012 * i, 0], [r * foam.whirl + .0001, 1, r * foam.whirl + .0001], [0, time * (4.4 - .5 * i) + i, 0]); } },
    reset() { time = 0; foam.rest(); }, rest() { foam.on = foam.off = foam.whirl = foam.y = 0; } };
  return foam;
}
