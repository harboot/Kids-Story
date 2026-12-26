import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, arc, createInstances, lambert, lerp, shapesOf } from './props.js';

// What the wind takes and what goes into the bins (scene 6), the leaping fish and the rainbow.
// The way of the wrapper: [time, [x, y, z]]; it rests where two points are the same.
const FLIGHT = [[1, null], [1.9, [1.2, 2.6, .8]], [2.8, [3, 1.8, -.5]], [3.6, [3.8, 2.8, .1]], [4.6, [3.3, 1.3, -2.9]], [5.5, [3.3, 1.3, -2.9]], [6.2, [.9, 3, -.9]]];

/** The sweet wrapper. `show(t, hand)`: in the hand, on the wind until `caught`, in the hand again, and in an arc into the bin. */
export function createWrapper(THREE, scene, kit, { caught, drop, bin: [bx, by, bz] }) {
  const object = addGroup(THREE, scene, 'Wrapper'), { ball, cone } = shapesOf(THREE, kit)(object); object.rotation.order = 'YXZ';
  ball(0xff6f91, 0, 0, 0, .2, .17, .17); for (const x of [-.08, .08]) ball(0xfff2d8, x, 0, 0, .035, .178, .178); for (const s of [-1, 1]) { cone(0xff8fb4, s * .3, 0, 0, .17, .24, 7).rotation.z = s * Math.PI / 2; ball(0xffd24a, s * .2, 0, 0, .035, .07, .07); }
  const at = new THREE.Vector3(), to = new THREE.Vector3();
  return {
    object,
    show(t, hand) {
      object.visible = t < drop[1]; let wild = 0;
      if (t <= FLIGHT[0][0]) at.copy(hand);
      else if (t < caught) {
        let i = FLIGHT.findIndex(([time]) => time > t); if (i < 0) i = FLIGHT.length - 1; const [t0, a] = FLIGHT[i - 1], [t1, b] = FLIGHT[i], k = smooth(Math.min(1, (t - t0) / (t1 - t0))); if (a) at.set(...a); else at.copy(hand); at.lerp(to.set(...b), k);
        const still = a && a.every((v, n) => v === b[n]) ? 1 : 0; wild = still ? .15 : Math.min(1, (t - 1) * 2); at.y += .12 * wild * (1 - still) * Math.sin(t * 9) * Math.sin(Math.PI * k); at.lerp(hand, smooth((t - caught + .3) / .3));
      } else { const k = smooth((t - drop[0]) / (drop[1] - drop[0])); at.copy(hand).lerp(to.set(bx, by, bz), k); at.y += arc(k, .9); object.scale.setScalar(1.25 * (1 - .4 * k)); }
      if (t < drop[0]) object.scale.setScalar(1.25); object.position.copy(at); object.rotation.set(wild * 1.2 * Math.sin(t * 5), wild * t * 4, .3 + wild * Math.sin(t * 7));
    },
  };
}

/** The basket with litter that was picked up: three paper balls, a bottle and a leaf. */
export function createLitter(THREE, scene, kit, [bx, bz]) {
  const basket = addGroup(THREE, scene, 'Litter basket', bx, 0, bz), b = shapesOf(THREE, kit)(basket); b.pipe(0xd8a868, 0, .26, 0, .46, .36, .5, 16); for (const y of [.12, .3, .48]) b.pipe(0xb8843c, 0, y, 0, .4 + .18 * y, .39 + .18 * y, .06, 16); const grip = kit.mesh(new THREE.TorusGeometry(.42, .035, 6, 18, Math.PI), kit.matte(0xb8843c), 0, .5, 0, 1, 1, 1, basket); grip.rotation.y = .3;
  const make = (name, rest, build) => { const object = addGroup(THREE, scene, `Litter ${name}`); build(shapesOf(THREE, kit)(object)); return { object, spinning: false, lie: name === 'bottle' ? -.3 : .2, rest: [bx + rest[0], rest[1], bz + rest[2]] }; };
  const paper = n => make(`paper ${n}`, [-.17, .58, .05], ({ ball }) => { ball(0xffffff, 0, 0, 0, .2, .18, .2); for (let i = 0; i < 6; i++) ball(i % 2 ? 0xe4ecf4 : 0xffffff, Math.sin(i * 2.4) * .11, Math.cos(i * 1.9) * .1, Math.cos(i * 2.4) * .11, .1); });
  const items = { paper1: paper(1), paper2: paper(2), paper3: paper(3),
    bottle: make('bottle', [.17, .68, .06], ({ pipe }) => { pipe(0x8ae0c8, 0, 0, 0, .12, .12, .4, 12); pipe(0x8ae0c8, 0, .26, 0, .05, .12, .13, 12); pipe(0xf2705a, 0, .35, 0, .06, .06, .07, 10); pipe(0xfffaf0, 0, 0, 0, .125, .125, .16, 12); }),
    leaf: make('leaf', [.02, .74, -.14], ({ ball }) => { ball(0xf09a3a, 0, .05, 0, .17, .25, .03); ball(0xd87a2a, 0, 0, .015, .02, .28, .025); for (const s of [-1, 1]) ball(0xf4b04a, s * .1, .1, .012, .09, .14, .025).rotation.z = -s * .6; }) };
  const api = {
    items,
    /** An item on its way through `points`, [[time, [x, y, z], height of the arc to it], …]; gone after the last. */
    fly(id, t, points) {
      const { object } = items[id], last = points[points.length - 1]; let i = points.findIndex(([time]) => time > t); if (t >= last[0]) { object.visible = items[id].spinning = false; return; } i = Math.max(1, i);
      const [t0, a] = points[i - 1], [t1, b, high] = points[i], u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))); object.visible = t >= points[0][0] || api.kept(id); object.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + arc(u, high), lerp(a[2], b[2], u)); object.scale.setScalar(1.15); items[id].spinning = t > points[0][0];
    },
    kept: id => id !== 'paper2' && id !== 'paper3',
    /** Back in the basket, size k. */
    rest(id, k = 1) { const { object, rest } = items[id]; object.visible = api.kept(id) && k > .02; object.position.set(...rest); object.scale.setScalar(1.15 * Math.max(.02, k)); items[id].spinning = false; },
    /** Turns what flies; what lies down turns back to its place the short way. */
    update(dt) { for (const { object: { rotation }, spinning, lie } of Object.values(items)) { const left = rotation.z - lie - TAU * Math.round((rotation.z - lie) / TAU); rotation.z += spinning ? dt * 5 : -Math.sign(left) * Math.min(Math.abs(left), dt * 6); } },
    reset() { for (const { object, lie } of Object.values(items)) object.rotation.z = lie; },
  };
  return api;
}

/** Three fish. `leap(i, u, x, z, high)` puts fish i on its leap (u 0..1), hidden outside it. */
export function createFish(THREE, scene, kit) {
  const fish = [0xff8a3a, 0xffd24a, 0xff7a9a].map((tint, i) => {
    const object = addGroup(THREE, scene, `Fish ${i + 1}`), { ball } = shapesOf(THREE, kit)(object), tail = addGroup(THREE, object, 'Fish tail', -.5, 0, 0); ball(tint, 0, 0, 0, .55, .33, .22); ball(0xfff6e4, .06, -.12, 0, .4, .2, .19); ball(tint, -.02, .32, 0, .22, .13, .05); for (const s of [-1, 1]) { ball(0xffffff, .3, .08, s * .17, .1, .11, .06); ball(0x33211c, .32, .09, s * .21, .055, .07, .04); ball(tint, .02, -.08, s * .24, .16, .08, .04); ball(0xffffff, -.12, .06, s * .19, .05, .17, .03); } ball(0xf2705a, .53, -.04, 0, .04, .05, .08);
    for (const s of [-1, 1]) shapesOf(THREE, kit)(tail).ball(tint, -.18, s * .15, 0, .22, .11, .05).rotation.z = -s * .6; return { object, tail };
  });
  return { leap(i, u, x = 0, z = 0, high = 2.6) {
    const { object, tail } = fish[i]; object.visible = u > 0 && u < 1; if (!object.visible) return;
    object.position.set(x - 1 + 2 * u, -.8 + arc(u, high + .8), z); object.rotation.z = 1.05 * (1 - 2 * u); tail.rotation.y = .5 * Math.sin(u * 30);
  } };
}

export function createRainbow(THREE, scene) {
  const bow = addGroup(THREE, scene, 'Rainbow', -.4, -.4, -13.2); [0xff6f6f, 0xffa84a, 0xffe05a, 0x7ad86a, 0x5ab8f4, 0xa98af0].forEach((color, i) => { const band = new THREE.Mesh(new THREE.TorusGeometry(8.4 - i * .42, .22, 6, 44, Math.PI), new THREE.MeshBasicMaterial({ color, fog: false })); band.name = 'Rainbow band'; bow.add(band); });
  return { show(k) { bow.visible = k > .02; bow.scale.setScalar(Math.max(.02, k)); } };
}

/** Leaves on the wind from left to right; `show(amount, dt)`. */
export function createWind(THREE, scene, count = 22) {
  const leaves = createInstances(THREE, scene, 'Wind leaves', new THREE.SphereGeometry(1, 7, 5), lambert(THREE, 0xffffff), count); let time = 0; for (let i = 0; i < count; i++) leaves.color(i, [0xf4b04a, 0x9ad86a, 0xf2905a, 0xffffff][i % 4]);
  return {
    show(amount, dt) { time += dt; leaves.mesh.visible = amount > .02; for (let i = 0; i < count; i++) { const u = (time * (.34 + .05 * (i % 3)) + i / count) % 1; leaves.put(i, [-9 + 18 * u, .6 + (i * 7 % 10) * .34 + .35 * Math.sin(u * TAU * 2 + i), 1.6 - (i * 3 % 8) * .8], [.15 * amount + .0001, .02 * amount + .0001, .08 * amount + .0001], [u * 9, i, u * 7]); } },
    reset() { time = 0; },
  };
}
