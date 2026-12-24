import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth, turnToward } from '../../core/story-timeline.js';
import { approach, createReaction, lambert } from './props.js';

// The animals of Cinderella's house: six mice (plain mice: no clothes, no talking) and a cat.
const COATS = [0xa88a74, 0xc8b49c, 0x8a7a78, 0xd8b088, 0xb09a92, 0x9a7458];
export const MOUSE_COUNT = COATS.length;

/**
 * Six mice, one tap target. A scene sets where each one goes with
 * `mice.go(i => ({ x, y, z, yaw }))`: they scurry there on their own, first over the floor
 * and then up. `place()` puts them there at once. Channels 0..1: `eat` (they nibble a crumb),
 * `dance`, `cheer` (up on their hind legs).
 */
export function createMice(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Mice'), pink = matte(0xeaa098), black = matte(0x2a2024), cream = matte(0xf6e6d0), bread = matte(0xf0c880);
  const hit = createHitBox(THREE, object, { y: .3, radius: .95, name: 'Mice hit area' });
  const ear = new THREE.CylinderGeometry(1, 1, .25, 12).rotateX(Math.PI / 2);
  const crew = COATS.map((coat, i) => {
    const mouse = addGroup(THREE, object, 'Mouse'), body = addGroup(THREE, mouse, 'Mouse body', 0, .17, 0), fur = lambert(THREE, coat);
    mesh(round, fur, 0, 0, 0, .13, .13, .19, body); mesh(round, cream, 0, -.035, .05, .1, .1, .14, body);
    const head = addGroup(THREE, body, 'Mouse head', 0, .1, .16);
    mesh(round, fur, 0, .02, 0, .115, .105, .12, head); mesh(new THREE.ConeGeometry(.07, .13, 8).rotateX(Math.PI / 2), fur, 0, -.01, .13, 1, 1, 1, head); mesh(round, pink, 0, 0, .2, .026, .022, .022, head);
    for (const s of [-1, 1]) {
      mesh(ear, fur, s * .1, .125, -.02, .085, .085, .07, head).rotation.y = s * .25; mesh(ear, pink, s * .1, .125, -.006, .056, .056, .07, head).rotation.y = s * .25;
      mesh(round, black, s * .052, .045, .098, .021, .026, .016, head);
      mesh(round, pink, s * .07, -.14, .1, .035, .025, .06, body);
      mesh(round, fur, s * .085, -.105, -.08, .06, .065, .09, body);
    }
    const tail = addGroup(THREE, body, 'Mouse tail', 0, -.06, -.17);
    for (let j = 0; j < 5; j++) mesh(round, pink, 0, .012 * j * j, -.05 - j * .062, .016, .016, .04, tail).rotation.x = .1 * j;
    const crumb = addGroup(THREE, body, 'Crumb', 0, .02, .33); mesh(round, bread, 0, 0, 0, .05, .04, .045, crumb);
    mouse.scale.setScalar(1.12);
    return { mouse, body, head, tail, crumb, goal: { x: 0, y: 0, z: 0, yaw: 0 }, run: 0, phase: i * 1.3, size: 0 };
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
        const { mouse, body, head, tail, crumb, goal } = one, p = mouse.position, dx = goal.x - p.x, dz = goal.z - p.z, far = Math.hypot(dx, dz);
        const move = Math.min(far, mice.speed * step); if (far > 1e-6) { p.x += dx / far * move; p.z += dz / far * move; }
        if (far < .3 || goal.y < p.y) p.y = approach(p.y, goal.y, 1.5 * step);
        const running = far > .06 ? 1 : 0; one.run = approach(one.run, running, 5 * step); one.phase += step * 15 * one.run;
        mouse.rotation.y = turnToward(mouse.rotation.y, running ? Math.atan2(dx, dz) : goal.yaw, step, 6.5);
        const hop = Math.sin(beat - i * .7) ** 2, up = Math.max(cheer, tapped, .75 * eat) * (1 - one.run);
        body.position.y = .17 + .035 * Math.abs(Math.sin(one.phase)) * one.run + .2 * tapped * hop + .13 * dance * hop + .07 * up;
        body.rotation.x = -.85 * up + .1 * Math.sin(one.phase) * one.run; body.rotation.z = .16 * dance * Math.sin(beat * .5 + i);
        head.rotation.x = .6 * up + .09 * eat * Math.sin(beat * 1.4 + i) + .05 * Math.sin(time * 2 + i * 1.7); head.rotation.y = .3 * Math.sin(time * .8 + i * 2.1) * (1 - eat) * (1 - one.run);
        tail.rotation.y = .4 * Math.sin(time * 2.2 + i) + .3 * one.run * Math.sin(one.phase); tail.rotation.x = .7 * up;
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
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Cat', x, 0, z, yaw);
  const grey = matte(0x6f7386), stripe = matte(0x545768), white = matte(0xf4eee6), pink = matte(0xe8a0a0), black = matte(0x2a2630), green = matte(0x9ccc5a);
  mesh(new THREE.CylinderGeometry(.78, .82, .16, 20), matte(0xb8485a), 0, .09, 0, 1, 1, .74, object); mesh(new THREE.TorusGeometry(.78, .07, 6, 22).rotateX(Math.PI / 2), matte(0xf0c860), 0, .13, 0, 1, 1, .74, object);
  const body = addGroup(THREE, object, 'Cat body', 0, .38, 0);
  mesh(round, grey, -.08, .02, 0, .5, .25, .29, body); mesh(round, white, .22, -.05, .12, .22, .17, .18, body);
  for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(.262 - Math.abs(i - 1.4) * .022, .03, 5, 14, Math.PI), stripe, -.36 + i * .17, .02, 0, 1, 1, 1.12, body).rotation.y = Math.PI / 2;
  const paws = [-.02, .2].map(dz => { const paw = addGroup(THREE, body, 'Cat paw', .32, -.14, dz + .02); mesh(round, white, .1, 0, 0, .16, .06, .065, paw); return paw; });
  const head = addGroup(THREE, body, 'Cat head', .44, .16, .12); head.rotation.y = Math.PI * .28;
  mesh(round, grey, 0, 0, 0, .2, .175, .18, head); mesh(round, white, 0, -.06, .13, .1, .07, .07, head); mesh(round, pink, 0, -.025, .2, .024, .018, .016, head);
  for (const s of [-1, 1]) {
    mesh(new THREE.ConeGeometry(.085, .17, 4), grey, s * .12, .18, -.01, 1, 1, .6, head).rotation.z = -s * .22; mesh(new THREE.ConeGeometry(.045, .1, 4), pink, s * .118, .17, .035, 1, 1, .5, head).rotation.z = -s * .22;
    for (const y of [-.05, -.08]) mesh(kit.box, white, s * .17, y, .15, .16, .008, .008, head).rotation.z = s * (y + .06) * 5;
  }
  const eyes = [-1, 1].map(s => { const eye = addGroup(THREE, head, 'Cat eye', s * .078, .035, .155); mesh(round, green, 0, 0, 0, .036, .04, .018, eye); mesh(round, black, 0, 0, .014, .012, .032, .01, eye); return eye; });
  const tail = Array.from({ length: 6 }, (_, i) => null); let parent = body;
  tail.forEach((_, i) => { const part = addGroup(THREE, parent, 'Cat tail', i ? -.13 : -.5, i ? 0 : -.08, i ? 0 : .02); mesh(round, i === 5 ? white : i % 2 ? stripe : grey, -.06, 0, 0, .095, .055, .055, part); tail[i] = part; parent = part; });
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
