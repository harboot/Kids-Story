import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth, turnToward } from '../../core/story-timeline.js';
import { approach, createReaction } from './props.js';

// The animals of Cinderella's house: six mice (plain mice: no clothes, no talking) and a cat.
const COATS = [0xa88a74, 0xc8b49c, 0x8a7a78, 0xd8b088, 0xb09a92, 0x9a7458];
export const MOUSE_COUNT = COATS.length;

/** Rounder shapes and soft fur for the animals: one material per colour and scene. */
export function furry(THREE, kit) {
  const made = kit.furs ??= { ball: new THREE.IcosahedronGeometry(1, 2), coats: new Map() };
  return { ball: made.ball, fur(color) { if (!made.coats.has(color)) made.coats.set(color, new THREE.MeshLambertMaterial({ color })); return made.coats.get(color); } };
}
/** A tube through points that narrows from `from` to `to`: tails, ears of corn, handles. */
export function taper(THREE, points, from, to, steps = 12, sides = 6) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), geometry = new THREE.TubeGeometry(curve, steps, 1, sides, false), at = geometry.attributes.position, middle = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) { curve.getPointAt(i / steps, middle); const r = from + (to - from) * i / steps; for (let j = 0; j <= sides; j++) { const n = i * (sides + 1) + j; at.setXYZ(n, middle.x + (at.getX(n) - middle.x) * r, middle.y + (at.getY(n) - middle.y) * r, middle.z + (at.getZ(n) - middle.z) * r); } }
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Six mice, one tap target. A scene sets where each one goes with
 * `mice.go(i => ({ x, y, z, yaw }))`: they scurry there on their own, first over the floor
 * and then up. `place()` puts them there at once. Channels 0..1: `eat` (they nibble a crumb),
 * `dance`, `cheer` (up on their hind legs).
 */
export function createMice(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh } = kit, { ball, fur: soft } = furry(THREE, kit), object = addGroup(THREE, scene, 'Mice'), pink = soft(0xeaa098), black = soft(0x2a2024), glint = soft(0xffffff), cream = soft(0xf6e6d0), bread = soft(0xf0c880);
  const hit = createHitBox(THREE, object, { y: .3, radius: .95, name: 'Mice hit area' });
  const ear = new THREE.SphereGeometry(1, 12, 8), hair = new THREE.CylinderGeometry(.0022, .0022, .17, 3).rotateZ(Math.PI / 2);
  const tailShape = taper(THREE, [[0, 0, 0], [0, -.03, -.09], [0, -.045, -.2], [0, 0, -.3], [0, .09, -.35]], .02, .006);
  const crew = COATS.map((coat, i) => {
    const mouse = addGroup(THREE, object, 'Mouse'), body = addGroup(THREE, mouse, 'Mouse body', 0, .17, 0), fur = soft(coat), dark = soft(new THREE.Color(coat).multiplyScalar(.82).getHex());
    mesh(ball, fur, 0, .005, -.045, .135, .135, .15, body); mesh(ball, fur, 0, .02, .075, .1, .105, .12, body); mesh(ball, cream, 0, -.04, .04, .098, .092, .15, body); mesh(ball, dark, 0, .075, -.05, .075, .07, .13, body);
    const head = addGroup(THREE, body, 'Mouse head', 0, .1, .16);
    mesh(ball, fur, 0, .025, .0, .115, .105, .112, head); mesh(ball, fur, 0, -.005, .085, .07, .058, .09, head); mesh(ball, cream, 0, -.03, .08, .058, .04, .075, head); mesh(ball, pink, 0, .004, .174, .022, .018, .018, head);
    for (const s of [-1, 1]) {
      const shell = mesh(ear, fur, s * .104, .13, -.02, .088, .092, .022, head), inner = mesh(ear, pink, s * .106, .128, -.006, .062, .066, .02, head); shell.rotation.set(-.12, s * .3, -s * .2); inner.rotation.copy(shell.rotation);
      mesh(ball, black, s * .058, .046, .088, .02, .026, .016, head); mesh(ball, glint, s * .053, .057, .102, .0065, .0065, .004, head); mesh(ball, pink, s * .06, -.012, .1, .016, .012, .01, head);
      for (const [y, tilt] of [[.004, .18], [-.01, 0], [-.024, -.18]]) mesh(hair, cream, s * .125, y, .115, 1, 1, 1, head).rotation.set(0, s * .25, s * tilt);
      mesh(ball, fur, s * .1, -.05, -.075, .055, .085, .09, body); // the haunch
    }
    const legs = [[.055, .1, 0], [-.055, .1, Math.PI], [.09, -.075, Math.PI], [-.09, -.075, 0]].map(([x, z, lag]) => { const leg = addGroup(THREE, body, 'Mouse leg', x, -.09, z), back = z < 0; mesh(ball, back ? pink : fur, 0, -.03, .01, .022, .045, .024, leg); mesh(ball, pink, 0, -.066, back ? .04 : .022, .024, .014, back ? .055 : .034, leg); return { leg, lag }; });
    const tail = addGroup(THREE, body, 'Mouse tail', 0, -.03, -.17); mesh(tailShape, pink, 0, 0, 0, 1, 1, 1, tail);
    const crumb = addGroup(THREE, body, 'Crumb', 0, .035, .33); mesh(ball, bread, 0, 0, 0, .05, .038, .045, crumb); mesh(ball, soft(0xc98a42), 0, .018, .004, .043, .026, .04, crumb);
    mouse.scale.setScalar(1.12);
    return { mouse, body, head, tail, legs, crumb, goal: { x: 0, y: 0, z: 0, yaw: 0 }, run: 0, phase: i * 1.3, size: 0 };
  });
  const react = createReaction(() => sound('squeak'));
  let time = 0, beat = 0, eat = 0, dance = 0, cheer = 0;
  const mice = {
    id: 'mice', object, hit, crew, eat: 0, dance: 0, cheer: 0, speed: 3.4, onTap: react.onTap,
    go(where) { crew.forEach((one, i) => Object.assign(one.goal, { y: 0, yaw: 0 }, where(i))); },
    place() { for (const { mouse, goal } of crew) { mouse.position.set(goal.x, goal.y, goal.z); mouse.rotation.y = goal.yaw; } },
    /** True once everybody has arrived. */
    get arrived() { return crew.every(({ mouse: { position: p }, goal: g }) => Math.hypot(p.x - g.x, p.y - g.y, p.z - g.z) < .03); },
    update(dt) {
      const step = dt > 0 ? dt : 0, tapped = react.step(step);
      time += step; beat += step * 6;
      eat = approach(eat, mice.eat, 2.4 * step); dance = approach(dance, mice.dance, 2.4 * step); cheer = approach(cheer, mice.cheer, 2.4 * step);
      let cx = 0, cy = 0, cz = 0;
      crew.forEach((one, i) => {
        const { mouse, body, head, tail, legs, crumb, goal } = one, p = mouse.position, dx = goal.x - p.x, dz = goal.z - p.z, far = Math.hypot(dx, dz);
        const move = Math.min(far, mice.speed * step); if (far > 1e-6) { p.x += dx / far * move; p.z += dz / far * move; }
        if (far < .3 || goal.y < p.y) p.y = approach(p.y, goal.y, 1.5 * step);
        const running = far > .06 ? 1 : 0; one.run = approach(one.run, running, 4 * step); one.phase += step * 12.5 * one.run;
        mouse.rotation.y = turnToward(mouse.rotation.y, running ? Math.atan2(dx, dz) : goal.yaw, step, 6.5);
        const hop = Math.sin(beat - i * .7) ** 2, up = Math.max(cheer, tapped, .75 * eat) * (1 - one.run);
        body.position.y = .17 + .035 * Math.abs(Math.sin(one.phase)) * one.run + .2 * tapped * hop + .13 * dance * hop + .07 * up;
        body.rotation.x = -.85 * up + .1 * Math.sin(one.phase) * one.run; body.rotation.z = .16 * dance * Math.sin(beat * .5 + i);
        head.rotation.x = .6 * up + .09 * eat * Math.sin(beat * 1.4 + i) + .05 * Math.sin(time * 2 + i * 1.7); head.rotation.y = .3 * Math.sin(time * .8 + i * 2.1) * (1 - eat) * (1 - one.run);
        tail.rotation.y = .4 * Math.sin(time * 2.2 + i) + .3 * one.run * Math.sin(one.phase); tail.rotation.x = .7 * up;
        for (const { leg, lag } of legs) leg.rotation.x = .33 * one.run * Math.sin(one.phase + lag) - (leg.position.z > 0 ? .9 : -.5) * up;
        crumb.visible = eat > .02; crumb.scale.setScalar(Math.max(.02, smooth(eat)));
        cx += p.x / crew.length; cy += p.y / crew.length; cz += p.z / crew.length;
      });
      hit.position.set(cx, cy + .3, cz);
    },
    reset() { react.reset(); time = beat = eat = dance = cheer = 0; mice.eat = mice.dance = mice.cheer = 0; mice.speed = 3.4; crew.forEach((one, i) => { one.run = 0; one.phase = i * 1.3; }); mice.place(); mice.update(0); },
  };
  return mice;
}

/** The kitchen cat on its cushion: it dozes, and stretches or rolls its tail on a tap. */
export function createCat(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, matte } = kit, { ball, fur } = furry(THREE, kit), object = addGroup(THREE, scene, 'Cat', x, 0, z, yaw);
  const grey = fur(0x6f7386), stripe = fur(0x4f5264), white = fur(0xf4eee6), pink = fur(0xe8a0a0), black = fur(0x2a2630), green = fur(0x9ccc5a), red = matte(0xb8485a), gold = matte(0xf0c860);
  // A quilted cushion with a gold cord and tassels, and a dent where the cat lies.
  mesh(ball, red, 0, .11, 0, .84, .13, .64, object); mesh(new THREE.TorusGeometry(.8, .035, 6, 28).rotateX(Math.PI / 2), gold, 0, .1, 0, 1, 1, .77, object); for (const [px, pz] of [[-.62, -.42], [.62, -.42], [-.62, .42], [.62, .42]]) { mesh(ball, gold, px, .09, pz, .06, .05, .06, object); mesh(new THREE.ConeGeometry(.05, .12, 6), gold, px * 1.08, .05, pz * 1.1, 1, 1, 1, object).rotation.set(pz, 0, -px); }
  const body = addGroup(THREE, object, 'Cat body', 0, .38, 0);
  mesh(ball, grey, -.06, .02, 0, .48, .245, .27, body); mesh(ball, grey, -.3, .02, 0, .27, .255, .285, body); mesh(ball, grey, .25, .05, .03, .22, .21, .2, body); mesh(ball, white, .27, -.04, .13, .19, .16, .13, body);
  mesh(ball, grey, -.28, -.06, .2, .2, .17, .12, body); mesh(ball, white, -.1, -.19, .27, .13, .045, .06, body); // haunch and hind paw
  for (let i = 0; i < 5; i++) mesh(new THREE.TorusGeometry(.262 - Math.abs(i - 1.8) * .012, .021, 5, 16, Math.PI * .8), stripe, -.42 + i * .125, .025, 0, 1, 1, 1.12, body).rotation.set(Math.PI * .1, Math.PI / 2, 0, 'YXZ');
  const paws = [-.02, .2].map(dz => { const paw = addGroup(THREE, body, 'Cat paw', .32, -.14, dz + .02); mesh(ball, white, .1, 0, 0, .16, .055, .062, paw); for (const t of [-.025, 0, .025]) mesh(ball, fur(0xdcd2c8), .245, .005, t, .012, .03, .004, paw); return paw; });
  mesh(new THREE.TorusGeometry(.135, .022, 6, 18), red, .37, .1, .09, 1, 1, 1, body).rotation.set(1.15, .9, 0); mesh(ball, gold, .45, .0, .2, .032, .034, .032, body);
  const head = addGroup(THREE, body, 'Cat head', .44, .17, .12); head.rotation.y = Math.PI * .28;
  mesh(ball, grey, 0, 0, 0, .2, .17, .172, head); for (const s of [-1, 1]) { mesh(ball, grey, s * .1, -.045, .06, .105, .09, .1, head); mesh(ball, white, s * .042, -.066, .15, .056, .045, .05, head); } mesh(ball, white, 0, -.105, .12, .05, .035, .05, head); mesh(ball, pink, 0, -.03, .193, .023, .016, .014, head);
  for (const x of [-.045, 0, .045]) mesh(ball, stripe, x, .135, .1, .012, .05, .03, head).rotation.x = -.6;
  const point = new THREE.ConeGeometry(1, 1, 10);
  for (const s of [-1, 1]) {
    mesh(point, grey, s * .12, .18, -.01, .085, .18, .045, head).rotation.z = -s * .24; mesh(point, pink, s * .118, .17, .02, .05, .115, .03, head).rotation.z = -s * .24;
    for (const y of [-.05, -.068, -.086]) mesh(kit.box, white, s * .17, y, .15, .17, .005, .005, head).rotation.z = s * (y + .068) * 7;
  }
  const eyes = [-1, 1].map(s => { const eye = addGroup(THREE, head, 'Cat eye', s * .078, .03, .148); mesh(ball, green, 0, 0, 0, .038, .04, .018, eye); mesh(ball, black, 0, 0, .012, .013, .033, .01, eye); mesh(ball, white, .01, .014, .021, .007, .007, .004, eye); return eye; });
  const tail = Array.from({ length: 6 }, () => null); let parent = body;
  tail.forEach((_, i) => { const part = addGroup(THREE, parent, 'Cat tail', i ? -.13 : -.5, i ? 0 : -.08, i ? 0 : .02); mesh(ball, i === 5 ? white : i % 2 ? stripe : grey, -.06, 0, 0, .1, .058 - i * .002, .058 - i * .002, part); tail[i] = part; parent = part; });
  const react = createReaction(v => sound(v ? 'purr' : 'meow'), { variations: 2 });
  let time = x + z, phase = 0;
  const cat = {
    id: 'cat', object, /** 0..1: it watches with open eyes. */ awake: 0, hit: createHitBox(THREE, object, { y: .45, radius: .85, name: 'Cat hit area' }), onTap: react.onTap,
    update(dt) {
      const step = dt > 0 ? dt : 0, amount = react.step(step), stretch = react.variation === 1 ? 0 : amount, roll = react.variation === 1 ? amount : 0;
      time += step; phase += step * 5;
      body.scale.set(1 + .1 * stretch, 1 + .03 * Math.sin(time * 1.6) - .06 * stretch, 1); body.rotation.z = .16 * stretch;
      head.rotation.x = -.35 * stretch + .1 * (1 - amount); head.rotation.z = .35 * roll * Math.sin(phase * .5);
      const open = Math.max(.12, amount, cat.awake) * (time % 3.7 < .15 ? .2 : 1); for (const eye of eyes) eye.scale.y = open;
      paws.forEach((paw, i) => { paw.position.x = .32 + .13 * stretch; paw.rotation.z = .5 * roll * Math.max(0, Math.sin(phase + i * Math.PI)); });
      tail.forEach((part, i) => { part.rotation.y = -.34 + (.12 + .2 * amount) * Math.sin(phase * .4 - i * .6); part.rotation.z = -.04 * i - .12 * amount; });
    },
    reset() { react.reset(); time = x + z; phase = 0; cat.awake = 0; cat.update(0); },
  };
  cat.update(0);
  return cat;
}
