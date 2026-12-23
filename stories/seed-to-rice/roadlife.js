import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { createCharacter } from './cast.js';
import { JOURNEY, heightAt, landAt, slopeAt } from './countryside.js';
import { shapesOf } from './paddy.js';
import { TAU, arc, chance, createInstances, createPropSet, lambert } from './props.js';
import { createVehicle } from './vehicles.js';

/** Everyone who travels along with the truck: a scooter, a minibus, a little train and a hot-air balloon. */
export function createRoadLife(THREE, scene, kit, country, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, { land } = country, { targets, prop, update, reset } = createPropSet(THREE, land, sound), dark = 0x2a2e38;
  /** Puts something on the road at x, tilted like the road there. */
  const ride = (object, x, z, lift = 0) => { const s = country.driven - x; object.position.set(x, heightAt(s) + lift, z); object.rotation.z = -Math.atan(slopeAt(s)); };
  let rider;
  prop('scooter', 'Scooter', [4, 2.6], 0, { y: .9, radius: .95 }, 'bike', object => {
    const bike = addGroup(THREE, object, 'Scooter body', 0, 0, 0, -Math.PI / 2), [part, ball] = shapesOf(THREE, kit)(bike), mint = 0x4ac0a8; part(mint, 0, .42, .05, .34, .12, 1); part(mint, 0, .62, -.42, .36, .4, .6); ball(mint, 0, .6, -.62, .22, .26, .3); part(0x7a4a34, 0, .86, -.4, .32, .1, .66); const front = part(mint, 0, .74, .6, .4, .74, .1); front.rotation.x = -.25; part(dark, 0, 1.14, .5, .66, .05, .05); ball(0xfff2b8, 0, 1.02, .64, .11, .11, .08); part(0xc8904c, 0, 1.12, -.78, .5, .36, .36); for (let i = 0; i < 4; i++) ball(i % 2 ? 0xff8a3a : 0x7cc648, -.15 + i % 2 * .3, 1.32, -.86 + (i >> 1) * .17, .12);
    for (const z of [-.62, .74]) mesh(new THREE.TorusGeometry(.22, .075, 8, 18).rotateY(Math.PI / 2), matte(dark), 0, .29, z, 1, 1, 1, bike);
    rider = createCharacter(THREE, bike, kit, 'neighbour', { x: 0, z: -.3 }); rider.object.scale.setScalar(.88);
    return (k, t, phase, dt) => { ride(object, 4.2 + 1.1 * Math.sin(t * .22), 2.6, .2 * k * Math.max(0, Math.sin(phase * .9)) ** 2 + life.dance * .12 * Math.sin(life.beat) ** 2); rider.travel.sit = 1; rider.travel.carry = .7 * (1 - k); rider.travel.wave = k; rider.update(dt); rider.object.position.y = .12; };
  });
  const bus = createVehicle(THREE, land, kit, 'minibus', sound); targets.push(bus);
  const cars = [];
  prop('train', 'Little train', [-3, JOURNEY.rail], 0, { y: 1.3, radius: 2.6 }, 'toot', object => {
    [[-6.4, 0xe8503c], [-2.6, 0xffd24a], [.8, 0x4a9ae0], [4.2, 0x5ac88a]].forEach(([x, tint], n) => {
      const car = addGroup(THREE, object, 'Train car', x), [part, ball, pipe] = shapesOf(THREE, kit)(car); cars.push({ car, x }); part(dark, 0, .5, 0, 3, .2, 1.3); for (const wx of [-1, 0, 1]) for (const s of [-1, 1]) { const w = pipe(0x4a4e5a, wx, .36, s * .62, .3, .3, .12, 14); w.rotation.x = Math.PI / 2; }
      if (n) { part(tint, 0, 1.25, 0, 2.9, 1.3, 1.5); part(0xfff6e0, 0, 1.98, 0, 3.1, .16, 1.7); for (const wx of [-.95, 0, .95]) for (const s of [-1, 1]) part(0xbfe8f8, wx, 1.4, s * .76, .62, .56, .04); part(0xfff6e0, 0, .84, .77, 2.9, .1, .04); }
      else { const boiler = pipe(tint, -.5, 1.2, 0, .56, .56, 1.9, 18); boiler.rotation.z = Math.PI / 2; part(tint, 1, 1.5, 0, 1, 1.7, 1.5); part(0x35547a, 1, 2.42, 0, 1.3, .14, 1.7); part(0xbfe8f8, 1, 1.75, .76, .5, .5, .04); pipe(dark, -1, 2.05, 0, .22, .15, .7, 12); ball(0xffd24a, -.2, 1.78, 0, .22); ball(0xfff2b8, -1.48, 1.3, 0, .1, .22, .22); part(0xffd24a, -1.6, .5, 0, .3, .3, 1.3); }
    });
    const smoke = createInstances(THREE, object, 'Train smoke', new THREE.IcosahedronGeometry(.34, 1), lambert(THREE, 0xffffff, { emissive: 0x707478 }), 9); let run = 0;
    return (k, t, phase, dt) => { const at = -2 + 3 * Math.sin(t * .11); object.position.x = at; run = dt ? run + dt * (.28 + .3 * k) : 0; for (const { car, x } of cars) { const s = country.driven - at - x; car.position.y = heightAt(s) + .16 + .12 * k * Math.max(0, Math.sin(phase * .8 - x * .4)) ** 2 + life.dance * .15 * Math.sin(life.beat - x * .3) ** 2; car.rotation.z = -Math.atan(slopeAt(s)); } const top = heightAt(country.driven - at + 7.4) + 2.6; for (let i = 0; i < 9; i++) { const u = (run + i / 9) % 1; smoke.put(i, [-7.4 + 5 * u, top + 2.2 * u, .4 * Math.sin(i)], Math.sin(Math.PI * Math.min(1, u * 1.1)) * (.5 + 1.3 * u + .5 * k) + .0001); } };
  });
  prop('balloon', 'Hot-air balloon', [-9, -23], 0, { y: 11, radius: 3 }, 'burner', object => {
    const ship = addGroup(THREE, object, 'Balloon ship'), [part, , pipe] = shapesOf(THREE, kit)(ship), tints = [0xff6a5a, 0xfff2dc, 0xffc23a, 0xfff2dc]; for (let i = 0; i < 12; i++) mesh(new THREE.SphereGeometry(2.4, 3, 14, i / 12 * TAU, TAU / 12), matte(tints[i % 4]), 0, 3.6, 0, 1, 1.1, 1, ship); pipe(0xd8553c, 0, 1.2, 0, 1, .55, .5, 14); part(0xa8703c, 0, -.5, 0, 1, .8, 1); part(0xd8a864, 0, -.1, 0, 1.12, .14, 1.12); for (const x of [-.45, .45]) for (const z of [-.45, .45]) part(0x6a4a34, x, .5, z, .04, 1.3, .04);
    const flame = addGroup(THREE, ship, 'Burner flame', 0, .4, 0); mesh(new THREE.ConeGeometry(.2, .8, 8), new THREE.MeshBasicMaterial({ color: 0xffb03a }), 0, .3, 0, 1, 1, 1, flame).name = 'Flame';
    return (k, t) => { ship.position.set(2.5 * Math.sin(t * .13), 9 + .4 * Math.sin(t * .5) + 2.4 * smooth(k), 0); ship.rotation.y = t * .08; flame.scale.setScalar(.25 + k); };
  }, { duration: 3.4 });
  let time = 0;
  const life = {
    targets, dance: 0, beat: 0, get rider() { return rider; },
    update(dt) { time += dt; update(dt); bus.update(dt, country.driven); bus.object.rotation.order = 'ZYX'; bus.object.rotation.y = -Math.PI / 2; ride(bus.object, 8.2 + 1.2 * Math.sin(time * .17), -2.9, life.dance * .15 * Math.sin(life.beat) ** 2); },
    reset() { time = 0; life.dance = life.beat = 0; reset(); rider.reset(); bus.reset(); life.update(0); },
  };
  life.reset();
  return life;
}

/** Flowers that spring up on both sides of the road where Pak Tani throws his seeds. */
export function createBloom(THREE, country) {
  const many = 84, { land } = country, corners = 6, petals = new THREE.CylinderGeometry(.34, .1, .12, corners * 2), at = petals.attributes.position; for (let i = 0; i < at.count; i++) { const a = Math.atan2(at.getX(i), at.getZ(i)), r = Math.hypot(at.getX(i), at.getZ(i)), k = r > .2 && Math.round(a / TAU * corners * 2) % 2 ? .62 : 1; at.setX(i, at.getX(i) * k); at.setZ(i, at.getZ(i) * k); } petals.computeVertexNormals();
  const heads = createInstances(THREE, land, 'Road flowers', petals, lambert(THREE, 0xffffff, { emissive: 0x201818 }), many), hearts = createInstances(THREE, land, 'Road flower hearts', new THREE.IcosahedronGeometry(.13, 1), lambert(THREE, 0xffd24a, { emissive: 0x3a2800 }), many), stems = createInstances(THREE, land, 'Road flower stems', new THREE.CylinderGeometry(.03, .04, 1, 5).translate(0, .5, 0), lambert(THREE, 0x4f9c48), many);
  for (let i = 0; i < many; i++) heads.color(i, [0xff6a8a, 0xffa03a, 0xffffff, 0xb48af0, 0xff5a5a, 0x7ac8f5][i % 6]);
  const all = [heads, hearts, stems];
  return {
    hide() { for (const one of all) one.mesh.visible = false; },
    /** `begun` is where the truck was at the first throw; `n` the seconds since then; `gone` 0..1 lets them fade. */
    show(begun, n, gone) {
      for (const one of all) one.mesh.visible = n > 0 && gone < 1;
      for (let i = 0; i < many; i++) {
        const far = i % 3 === 0, s = begun - 9 + (i / many) * 34 + chance(i) * .8, x = country.xOf(s), u = Math.max(0, Math.min(1, (n - .5 - 3.6 * (i / many) - .3 * chance(i + 50)) / .7)), size = smooth(u) * (1 + arc(u, .25)) * (1 - smooth(gone)) * (.9 + .5 * chance(i + 7)), z = far ? JOURNEY.road.far - 1.2 - 1.4 * chance(i + 20) : JOURNEY.road.near + 1.2 + 1.7 * chance(i + 20), wet = landAt(s) < heightAt(s) - .2, k = wet ? .0001 : Math.max(.0001, size), y = landAt(s) - .1, tall = .55 + .3 * chance(i + 33);
        stems.put(i, [x, y, z], [k, k * tall, k]); heads.put(i, [x, y + k * tall, z], k, [.55, chance(i) * 6, 0]); hearts.put(i, [x, y + k * (tall + .07), z + k * .04], k);
      }
    },
  };
}

/** The bunch of balloons that lifts the whole truck. */
export function createBunch(THREE, parent, kit) {
  const bunch = addGroup(THREE, parent, 'Balloon bunch'), tints = [0xff5a5a, 0xffc23a, 0x5ac88a, 0x4a9ae0, 0xb47af0, 0xff8ab8], balloons = Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = .5 + .42 * Math.sqrt(i), one = addGroup(THREE, bunch, 'Lifting balloon'), skin = kit.matte(tints[i % 6]), at = [Math.sin(a) * r * 1.4, 5.3 + 1.1 * chance(i + 3), -.75 + Math.cos(a) * r * .55]; kit.mesh(kit.round, skin, 0, .52, 0, .5, .6, .5, one); kit.mesh(new THREE.ConeGeometry(.09, .14, 6), skin, 0, -.1, 0, 1, 1, 1, one); return { one, at, i }; });
  const strings = createInstances(THREE, bunch, 'Balloon strings', new THREE.BoxGeometry(.025, 1, .025).translate(0, .5, 0), kit.matte(0xffffff), balloons.length), root = [0, 1.7, -.75];
  return { object: bunch, show(k, time) {
    bunch.visible = k > .005;
    for (const { one, at, i } of balloons) { const u = smooth(Math.max(0, Math.min(1, k * 1.6 - i * .046))), p = at.map((v, m) => root[m] + (v - root[m]) * u + (m === 1 ? 0 : .08 * Math.sin(time * 1.2 + i + m) * u)), d = p.map((v, m) => v - root[m]), long = Math.hypot(...d) || .001; one.position.set(...p); one.scale.setScalar(Math.max(.001, u)); strings.put(i, root, [1, long, 1], [Math.atan2(Math.hypot(d[0], d[2]), d[1]), Math.atan2(d[0], d[2]), 0]); }
  } };
}
