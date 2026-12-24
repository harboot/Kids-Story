import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, createPropSet, flyRound, lambert, lerp, shapesOf } from './props.js';

// Who travels with the wind in scene 4: the Wind with its round cheeks, a fox under a
// glider, storks, a dandelion seed with a ladybird and a frog under an umbrella.
export const WIND_PLACES = Object.freeze({ wind: Object.freeze([-9.8, 1.2, -9.2]), glider: Object.freeze([8.6, 1.6, -10.4]), seed: Object.freeze([10.4, -.2, 5]), frog: Object.freeze([-10.2, -.2, 5]) });
export const STORKS = Object.freeze({ radius: 15.5, height: 4.2, speed: .16 });

export function createWindFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, own = shapesOf(THREE, kit), set = createPropSet(THREE, scene, sound), INK = 0x1c2333, WHITE = 0xffffff, RED = 0xe8503c, SUN = 0xffc93c, both = extra => ({ side: THREE.DoubleSide, ...extra });
  const smile = (parent, x, y, z, r) => mesh(new THREE.TorusGeometry(r, r * .2, 6, 14, Math.PI).rotateZ(Math.PI), matte(INK), x, y, z, 1, 1, 1, parent);
  const put = (id, name, yaw, hit, cue, build, options) => { const [x, y, z] = WIND_PLACES[id]; set.prop(id, name, [x, z], yaw, hit, cue, object => { object.position.y = y; return build(addGroup(THREE, object, `${name} body`), object); }, options); };
  const wind = { blow: 0, away: 0 };

  // The Wind breathes in, rounds its cheeks and blows. `wind.blow` is set by the scene.
  put('wind', 'Wind', .95, { y: .4, radius: 2.3 }, 'blow', (body, object) => {
    const pale = lambert(THREE, 0xd4ecff, { emissive: 0x3c5468 }), blue = lambert(THREE, 0x9cccf4, { emissive: 0x24405c }), puff = (parent, skin, x, y, z, a, b = a, c = a) => mesh(round, skin, x, y, z, a, b, c, parent);
    puff(body, pale, 0, .3, 0, 1.55, 1.45, 1.35); for (const [x, y, z, r] of [[-1.1, 1, -.5, .8], [0, 1.5, -.4, .9], [1.05, 1.05, -.5, .8], [-1.4, .1, -.7, .75], [1.35, .1, -.7, .75]]) puff(body, blue, x, y, z, r);
    const { ball } = own(body); const eyes = [-1, 1].map(s => { const eye = addGroup(THREE, body, 'Wind eye', s * .5, .72, 1.12), e = own(eye); e.ball(WHITE, 0, 0, 0, .25, .3, .12); e.ball(INK, s * -.04, -.03, .08, .15, .19, .08); e.ball(WHITE, .02, .06, .155, .05, .06, .02); return eye; }); for (const s of [-1, 1]) ball(0x6ca8e0, s * .5, 1.16, 1.02, .3, .06, .08).rotation.z = -s * .2;
    const cheeks = [-1, 1].map(s => { const cheek = addGroup(THREE, body, 'Wind cheek', s * .72, .02, .9); puff(cheek, lambert(THREE, 0xffc0d0, { emissive: 0x402830 }), 0, 0, 0, .4, .36, .34); return cheek; }), lips = addGroup(THREE, body, 'Wind lips', 0, -.18, 1.3); mesh(new THREE.TorusGeometry(.2, .08, 8, 16), matte(0x6ca8e0), 0, 0, 0, 1, 1, 1, lips); mesh(new THREE.CircleGeometry(.18, 14), matte(0x35507a), 0, 0, 0, 1, 1, 1, lips);
    const curls = [[-.9, 1.9, 0], [.2, 2.35, .6], [1.2, 1.9, 1.2]].map(([x, y, a], i) => { const curl = addGroup(THREE, body, 'Wind curl', x, y, -.6); mesh(new THREE.TorusGeometry(.42, .13, 7, 18, 4.6), blue, 0, 0, 0, 1, 1, 1, curl); return { curl, a, i }; }), breath = createInstances(THREE, object, 'Wind breath', new THREE.IcosahedronGeometry(1, 1).scale(.05, .05, .8), new THREE.MeshBasicMaterial({ color: 0xf0faff }), 26);
    return (k, t, phase) => { const blow = Math.max(k, wind.blow), sway = .15 * Math.sin(t * .8); body.position.set(0, sway, -14 * wind.away); body.rotation.set(-.08 * Math.sin(t * .7) + .1 * blow, 0, .06 * Math.sin(t * .6)); for (const cheek of cheeks) cheek.scale.setScalar(1 + .45 * blow + .05 * blow * Math.sin(phase)); lips.scale.setScalar(.75 + .5 * blow); for (const eye of eyes) eye.scale.y = 1 - .55 * blow; for (const { curl, a, i } of curls) curl.rotation.z = a + .35 * Math.sin(t * 1.1 + i) + .3 * blow * Math.sin(t * 5 + i);
      for (let i = 0; i < 26; i++) { const u = (t * (1.1 + .3 * chance(i)) + chance(i + 6)) % 1, a = i * 2.39996, r = .15 + 1.5 * u; breath.put(i, [Math.sin(a) * r, -.18 + sway + Math.cos(a) * r, 1.6 + 6.5 * u - 14 * wind.away], Math.max(.0001, blow * Math.sin(Math.PI * u) * (.7 + .6 * chance(i + 2)))); } };
  }, { duration: 3 });

  // A fox under a striped glider.
  put('glider', 'Fox glider', -.7, { y: .4, radius: 2.4 }, 'glider', body => {
    const sheet = (tint, points) => { const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3)); geometry.computeVertexNormals(); mesh(geometry, lambert(THREE, tint, both({ emissive: 0x282828 })), 0, 0, 0, 1, 1, 1, body); }, nose = [0, 1.5, 1.7], tail = [0, 1.7, -.7];
    for (const s of [-1, 1]) { const tip = [s * 2.9, 1.4, -1], half = [s * 1.45, 1.45, .35], back = [s * 1.45, 1.72, -.9]; sheet(SUN, [nose, half, tail]); sheet(RED, [half, back, tail]); sheet(0x58c0e8, [half, tip, back]); const bar = own(body).box(0x5a6474, s * .42, .85, .2, .05, 1.35, .05); bar.rotation.z = s * -.42; } own(body).box(0x5a6474, 0, .3, .2, 1.3, .06, .06);
    const fox = addGroup(THREE, body, 'Fox', 0, .1, -.1), f = own(fox), fur = 0xf08a3c; f.ball(fur, 0, -.05, -.35, .3, .27, .62); f.ball(0xfff0dc, 0, -.14, -.2, .22, .2, .44); f.ball(fur, 0, .12, .42, .3, .27, .28); f.ball(0xfff0dc, 0, .03, .66, .15, .11, .16); f.ball(INK, 0, .07, .82, .05); for (const s of [-1, 1]) { f.cone(fur, s * .19, .42, .38, .12, .28, 5); f.ball(INK, s * .13, .2, .66, .04); f.ball(fur, s * .34, .14, .2, .09, .09, .24); } const brush = addGroup(THREE, fox, 'Fox tail', 0, 0, -.9); own(brush).ball(fur, 0, .04, -.3, .17, .17, .4); own(brush).ball(WHITE, 0, .06, -.68, .12, .12, .18);
    return (k, t, phase) => { body.position.set(.4 * Math.sin(t * .5), .3 * Math.sin(t * .8) + .8 * k * Math.sin(phase * .4), 0); body.rotation.z = -.1 * Math.sin(t * .5) + .5 * k * Math.sin(phase * .5); body.rotation.x = .06 * Math.sin(t * .8 + 1); brush.rotation.set(.2 * Math.sin(t * 1.7), .4 * Math.sin(t * 1.3), 0); };
  });

  // A dandelion seed carries a ladybird.
  put('seed', 'Dandelion seed', -2, { y: .6, radius: 1.7 }, 'seeds', (body, object) => {
    const silk = lambert(THREE, 0xffffff, { emissive: 0x78808a }), { ball, pipe } = own(body); pipe(0xe8dcc0, 0, .5, 0, .03, .03, 2, 5); ball(0x9a6c3c, 0, -.62, 0, .12, .3, .12); for (let i = 0; i < 18; i++) { const a = i * 2.39996, tilt = .35 + .95 * Math.sqrt(i / 18), ray = addGroup(THREE, body, 'Seed ray', 0, 1.5, 0); ray.rotation.set(tilt, a, 0, 'YXZ'); mesh(new THREE.CylinderGeometry(.012, .018, 1.15, 4).translate(0, .57, 0), silk, 0, 0, 0, 1, 1, 1, ray); mesh(kit.facet, silk, 0, 1.18, 0, .1, .07, .1, ray); }
    const bug = addGroup(THREE, body, 'Ladybird', 0, -.95, .12), b = own(bug); b.ball(RED, 0, 0, 0, .3, .24, .3); b.ball(INK, 0, .02, .27, .17); for (const s of [-1, 1]) { b.ball(WHITE, s * .08, .07, .41, .05); b.ball(INK, s * .13, .19, .08, .055, .03, .06); b.ball(INK, s * .16, .13, -.14, .055, .04, .06); b.pipe(INK, s * .09, .24, .3, .012, .012, .16, 4).rotation.z = -s * .4; } b.box(INK, 0, .235, -.05, .02, .02, .4);
    const others = createInstances(THREE, object, 'Little seeds', new THREE.IcosahedronGeometry(.12, 0), silk, 14); return (k, t, phase) => { body.position.set(.3 * Math.sin(t * .6), .35 * Math.sin(t * .9) + 1 * k, 0); body.rotation.set(.1 * Math.sin(t * .8), t * .25 + 2.6 * k, .12 * Math.sin(t * .7)); for (let i = 0; i < 14; i++) { const u = (t * .45 + i / 14) % 1, a = i * 2.39996; others.put(i, [Math.sin(a) * (.5 + 1.6 * u), 1.7 + 2 * u, Math.cos(a) * (.5 + 1.6 * u)], Math.max(.0001, k * Math.sin(Math.PI * u))); } };
  });

  // A frog sails along under its umbrella.
  put('frog', 'Umbrella frog', 1.95, { y: .7, radius: 1.7 }, 'frog', body => {
    for (let i = 0; i < 8; i++) mesh(new THREE.SphereGeometry(1.35, 2, 5, i / 8 * TAU, TAU / 8, 0, 1.15), lambert(THREE, [0xff8fb0, 0xfff4f0][i % 2], both()), 0, 1.15, 0, 1, 1, 1, body); const { ball, pipe } = own(body); pipe(0x94683c, 0, 1.3, 0, .045, .045, 2.4, 6); ball(SUN, 0, 2.56, 0, .09);
    const frog = addGroup(THREE, body, 'Frog', 0, .1, 0), f = own(frog), green = 0x6cc850; f.ball(green, 0, -.35, 0, .36, .42, .32); f.ball(0xe4f4b8, 0, -.38, .1, .27, .33, .25); f.ball(green, 0, .2, .02, .4, .3, .34); for (const s of [-1, 1]) { f.ball(green, s * .22, .46, .08, .15); f.ball(WHITE, s * .22, .48, .17, .1); f.ball(INK, s * .22, .48, .255, .05); f.ball(0xff9a9a, s * .27, .13, .28, .06, .04, .03); } smile(frog, 0, .15, .35, .12); f.ball(green, .16, .28, .3, .06); const legs = [-1, 1].map(s => { const leg = addGroup(THREE, frog, 'Frog leg', s * .2, -.66, 0); own(leg).ball(green, 0, -.22, 0, .1, .28, .1); own(leg).ball(0xffa63d, 0, -.48, .08, .13, .06, .2); return { leg, s }; });
    return (k, t, phase) => { body.position.y = .3 * Math.sin(t * .8) + 1.1 * k; body.rotation.set(.08 * Math.sin(t * .7), .3 * Math.sin(t * .4) + 0, .14 * Math.sin(t * .9) + .25 * k * Math.sin(phase * .5)); for (const { leg, s } of legs) leg.rotation.x = s * (.25 * Math.sin(t * 1.5) + .7 * k * Math.sin(phase * .8)); };
  });

  // Two storks glide in a wide circle.
  flyRound(set, 'storks', 'Storks', STORKS, { y: 0, radius: 2.4 }, 'stork', 3.6, object => {
    const pair = [[0, 0, .8], [1.5, .3, -1.3]].map(([x, y, z], i) => { const stork = addGroup(THREE, object, 'Stork', x, y, z), g = own(stork); g.ball(WHITE, 0, 0, 0, .3, .28, .62); g.ball(WHITE, 0, .16, .74, .09, .1, .4); g.ball(WHITE, 0, .24, 1.12, .16); g.cone(RED, 0, .2, 1.52, .06, .6, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { g.ball(INK, s * .11, .28, 1.2, .03); g.box(RED, s * .1, -.05, -1, .04, .04, .8); } const wings = [-1, 1].map(s => { const wing = addGroup(THREE, stork, 'Stork wing', s * .22, .1, 0), w = own(wing); w.ball(WHITE, s * .7, 0, 0, .75, .05, .34); w.ball(0x2c3040, s * 1.45, 0, -.08, .38, .04, .27); return { wing, s }; }); return { stork, wings, y, i }; });
    return (k, t, phase) => { for (const { stork, wings, y, i } of pair) { stork.position.y = y + .2 * Math.sin(t * .9 + i) + .7 * k * Math.sin(phase * .4 + i) ** 2; stork.rotation.z = .35 * k * Math.sin(phase * .4 + i); const beat = .1 + .2 * Math.sin(t * 2.2 + i) + .4 * k * Math.sin(phase * .9 + i); for (const { wing, s } of wings) wing.rotation.z = s * beat; } };
  });
  return { wind, targets: set.targets, update: set.update, reset() { wind.blow = wind.away = 0; set.reset(); } };
}

/** Leaves in the wind: they stream past, and `whirl` 0..1 winds them round [x, z] up to `top`. */
export function createLeaves(THREE, scene) {
  const count = 46, shape = new THREE.OctahedronGeometry(.16, 0).scale(.7, .12, 1.3), leaves = createInstances(THREE, scene, 'Leaves', shape, lambert(THREE, 0xffffff), count); for (let i = 0; i < count; i++) leaves.color(i, [0x8ccc50, 0xf4b83c, 0xe87840, 0xb8d850, 0xd85848][i % 5]);
  let time = 0; const api = { blow: 0, whirl: 0, top: 3,
    update(dt) { time += dt; for (let i = 0; i < count; i++) { const u = (time * (.13 + .05 * chance(i)) + chance(i + 30)) % 1, side = i % 2 ? 1 : -1, stream = [-14 + 28 * u, -1 + 5 * chance(i + 7) + .4 * Math.sin(time * 1.5 + i), side * (5.2 + 6 * chance(i + 12)) - (side > 0 ? 11 : 0)], a = i * 2.39996 + time * 3.2, v = (i / count + time * .16) % 1, r = .95 + .5 * v, spiral = [Math.sin(a) * r, .1 + api.top * v, Math.cos(a) * r];
      leaves.put(i, stream.map((n, axis) => lerp(n, spiral[axis], api.whirl)), Math.max(.0001, Math.max(api.blow * Math.min(1, 6 * Math.sin(Math.PI * u)), api.whirl * Math.min(1, 6 * Math.sin(Math.PI * v)))), [time * 1.3 + i, time + i * 2, 0]); } },
    reset() { time = api.blow = api.whirl = 0; api.top = 3; } };
  return api;
}

/** A big leaf: `sail` 0..1 raises it on a mast behind Plip, `chute` 0..1 opens another over Plip's head at `at`. */
export function createLeafSail(THREE, scene, kit) {
  const { mesh, box, matte } = kit, outline = new THREE.Shape(); outline.moveTo(0, 0); outline.bezierCurveTo(1.7, .5, 1.5, 2.3, 0, 3.4); outline.bezierCurveTo(-1.5, 2.3, -1.7, .5, 0, 0);
  const blade = new THREE.ShapeGeometry(outline, 10), at = blade.attributes.position; for (let i = 0; i < at.count; i++) at.setZ(i, -.28 * at.getX(i) ** 2 + .12 * Math.sin(at.getY(i))); blade.computeVertexNormals();
  const leaf = parent => { mesh(blade, lambert(THREE, 0x78c848, { side: THREE.DoubleSide, emissive: 0x142808 }), 0, 0, 0, 1, 1, 1, parent); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const rib = mesh(box, matte(0xd0f090), s * .32, .75 + i * .5, .05, .03, .6, .03, parent); rib.rotation.z = -s * .8; } mesh(box, matte(0xd0f090), 0, 1.6, .1, .05, 3.2, .04, parent); };
  const mast = addGroup(THREE, scene, 'Leaf sail', -.5, -.1, -1.75, Math.PI / 2.6), sheet = addGroup(THREE, mast, 'Sail leaf', 0, 1, .1); mesh(new THREE.CylinderGeometry(.07, .1, 4.8, 8).translate(0, 2.4, 0), matte(0x94683c), 0, 0, 0, 1, 1, 1, mast); leaf(sheet);
  const chute = addGroup(THREE, scene, 'Leaf parachute'), top = addGroup(THREE, chute, 'Parachute leaf', 0, 0, 0); top.rotation.set(-Math.PI / 2, 0, 0); const middle = addGroup(THREE, top, 'Parachute middle', 0, -1.7, 0); leaf(middle);
  let time = 0; const api = { sail: 0, chute: 0, at: [0, 0, 0],
    update(dt) { time += dt; mast.visible = api.sail > .01; mast.scale.setScalar(Math.max(.001, smooth(api.sail))); sheet.rotation.x = -.12 * api.sail + .05 * Math.sin(time * 3); chute.visible = api.chute > .01; chute.scale.setScalar(Math.max(.001, smooth(api.chute))); chute.position.set(...api.at); chute.rotation.z = .14 * Math.sin(time * 1.8); },
    reset() { time = api.sail = api.chute = 0; } };
  return api;
}

/** The wind blows the cloud into a whale, head to the right: `grow` 0..1. Its body is the cloud itself. */
export function createCloudWhale(THREE, scene, kit) {
  const { mesh, round } = kit, whale = addGroup(THREE, scene, 'Cloud whale'), white = lambert(THREE, 0xffffff, { emissive: 0x6c7480 }), ink = lambert(THREE, 0x1c2333), pink = lambert(THREE, 0xffb8c8, { emissive: 0x402830 }), puff = (parent, x, y, z, a, b = a, c = a, skin = white) => mesh(round, skin, x, y, z, a, b, c, parent);
  const head = addGroup(THREE, whale, 'Whale head', 4.2, -.5, 0); puff(head, 0, .35, 0, 1.9, 1.35, 2.3); puff(head, 1.4, .1, 0, 1.5, 1.1, 1.8); puff(head, .4, -.7, 0, 2, .9, 2.1); for (const s of [-1, 1]) { puff(head, 1.75, .5, s * 1.42, .2, .26, .12, ink); puff(head, 1.82, .6, s * 1.53, .07, .08, .04); puff(head, 1.45, .02, s * 1.66, .26, .17, .1, pink); }
  const tail = addGroup(THREE, whale, 'Cloud whale tail', -4.1, -.4, 0); puff(tail, -.7, .1, 0, 1.5, .95, 1.3); puff(tail, -2, .5, 0, 1.1, .7, .8); const fluke = addGroup(THREE, tail, 'Cloud whale fluke', -2.9, 1, 0); for (const s of [-1, 1]) { puff(fluke, -.3, .3, s * .8, .75, .35, .8); puff(fluke, -.8, .55, s * 1.6, .6, .28, .6); } puff(fluke, 0, 0, 0, .7, .5, .6);
  const spout = createInstances(THREE, whale, 'Cloud whale spout', new THREE.IcosahedronGeometry(.13, 0), lambert(THREE, 0x8cd4fa, { emissive: 0x183848 }), 34); let time = 0;
  const api = { grow: 0, spout: 0,
    update(dt) { time += dt; const k = smooth(api.grow); whale.visible = k > .01; head.scale.setScalar(Math.max(.001, k)); tail.scale.setScalar(Math.max(.001, k)); tail.rotation.z = -.25 * k * Math.sin(time * 2.4); fluke.rotation.z = -.35 * k * Math.sin(time * 2.4 - .7); head.rotation.z = .07 * k * Math.sin(time * 1.2); for (let i = 0; i < 34; i++) { const u = (time * .7 + i / 34) % 1, a = i * 2.39996, r = 1.3 * u * chance(i + 2); spout.put(i, [4 + Math.sin(a) * r, 1 + 2.7 * u * 2 - 4.4 * u * u, Math.cos(a) * r], Math.max(.0001, api.spout * Math.sin(Math.PI * u) * (.8 + chance(i)))); } },
    reset() { time = api.grow = api.spout = 0; } };
  return api;
}
