import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// The fire truck: +Z is forward. An open cab with two seats (the left door opens), hose
// lockers, turning beacons, and a ladder on a turntable: two sliding sections with a
// rescue basket that always hangs level. Original design.
export const TRUCK = Object.freeze({ pivot: Object.freeze([0, 2.35, .3]), section: 3.2, reach: Object.freeze([3.3, 6]),
  seat: Object.freeze([.46, .42, 1.5]), driver: Object.freeze([-.46, .5, 1.5]), door: Object.freeze([1.75, 0, 1.75]), wheel: .52, basketDrop: .55 });
/** The ladder folded back over the lockers. */
export const STOWED = Object.freeze({ yaw: Math.PI, pitch: 0, length: 3.3 });

/** The ladder pose that brings the basket's floor to (x, y, z) in the truck's own space. */
export function aimLadder([x, y, z]) {
  const [px, py, pz] = TRUCK.pivot, dx = x - px, dy = y + TRUCK.basketDrop - py, dz = z - pz, length = Math.hypot(dx, dy, dz);
  let yaw = Math.atan2(dx, dz);
  return { yaw, pitch: Math.asin(dy / length), length };
}

export function createFireTruck(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, matte } = kit;
  const object = addGroup(THREE, scene, 'Fire truck');
  const red = matte(0xd8362c), deep = matte(0xa82620), white = matte(0xf4f2ec), silver = matte(0xc4ccd4), dark = matte(0x2a2e38), yellow = matte(0xffd23a), seat = matte(0x4a5060), brass = matte(0xd8a840);
  const block = (material, x, y, z, w, h, d, parent = object) => mesh(box, material, x, y, z, w, h, d, parent);
  // Chassis, lockers with roller shutters, a white stripe.
  block(dark, 0, .66, 0, 1.8, .26, 5.1);
  block(red, 0, 1.2, -1.02, 1.96, .92, 3.3);
  block(white, 0, 1.5, -1.02, 2, .1, 3.32); block(yellow, 0, .82, -1.02, 2, .08, 3.32);
  for (const s of [-1, 1]) for (const z of [-2.2, -.05]) {
    block(silver, s * .985, 1.16, z, .03, .5, .82);
    for (let i = 0; i < 4; i++) block(dark, s * 1.004, .98 + i * .12, z, .012, .015, .8);
  }
  for (const s of [-1, 1]) { block(deep, s * .9, 1.74, -1.02, .06, .14, 3.2); block(silver, s * .985, 1.16, -1.12, .03, .36, .5); }
  mesh(new THREE.TorusGeometry(.17, .055, 6, 14).rotateY(Math.PI / 2), yellow, 1.02, 1.16, -1.12, 1, 1, 1, object); // the hose reel
  // Cab: floor, nose, back wall, roof on posts; open windows.
  block(red, 0, 1.2, 2.52, 1.96, .78, .22); block(red, 0, 1.6, .72, 1.96, 1.75, .14); block(dark, 0, .84, 1.6, 1.9, .1, 1.8);
  block(red, -.94, 1.2, 1.62, .1, .78, 1.7); block(red, .94, 1.2, 1.0, .1, .78, .45); block(red, .94, 1.2, 2.35, .1, .78, .2);
  block(red, 0, 2.6, 1.62, 2.06, .13, 2.0); block(white, 0, 2.5, 1.62, 2, .07, 1.94);
  for (const s of [-1, 1]) block(red, s * .93, 2.02, 2.5, .1, .92, .1);
  for (const x of [TRUCK.seat[0], TRUCK.driver[0]]) { block(seat, x, 1.12, 1.35, .62, .2, .6); block(seat, x, 1.55, 1.0, .62, .8, .14); }
  mesh(new THREE.TorusGeometry(.2, .03, 5, 14).rotateX(-.5), dark, TRUCK.driver[0], 1.68, 2.16, 1, 1, 1, object);
  // Grille, lamps, bumper.
  block(dark, 0, 1.12, 2.645, .9, .34, .03); for (let i = 0; i < 3; i++) block(silver, 0, 1.02 + i * .1, 2.665, .86, .025, .02);
  block(silver, 0, .66, 2.68, 2.06, .24, .2); block(yellow, 0, 1.48, 2.64, 1.9, .07, .03);
  const lamp = new THREE.MeshLambertMaterial({ color: 0xfff4c8, emissive: 0xffe9a0, emissiveIntensity: .3 });
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.13, .13, .06, 10).rotateX(Math.PI / 2), lamp, s * .7, 1.14, 2.66, 1, 1, 1, object).name = 'Headlight';
  for (const s of [-1, 1]) block(matte(0xff6a5a), s * .8, 1.0, -2.69, .18, .26, .04);
  const door = addGroup(THREE, object, 'Cab door', .95, 0, 2.24);
  block(red, 0, 1.2, -.5, .1, .78, .98, door); block(white, .055, 1.36, -.5, .01, .1, .98, door); block(silver, .07, 1.42, -.85, .03, .05, .16, door);
  const wheels = [];
  for (const s of [-1, 1]) for (const z of [-1.7, 1.68]) {
    const wheel = addGroup(THREE, object, 'Wheel', s * .93, TRUCK.wheel, z);
    mesh(new THREE.CylinderGeometry(TRUCK.wheel, TRUCK.wheel, .32, 14).rotateZ(Math.PI / 2), dark, 0, 0, 0, 1, 1, 1, wheel);
    mesh(new THREE.CylinderGeometry(.26, .26, .34, 8).rotateZ(Math.PI / 2), silver, 0, 0, 0, 1, 1, 1, wheel);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; block(dark, s * .175, Math.cos(a) * .15, Math.sin(a) * .15, .02, .06, .06, wheel); }
    wheels.push(wheel);
  }
  // Beacons on the cab roof: a lamp with a turning mirror in each.
  const beaconMaterial = new THREE.MeshLambertMaterial({ color: 0x4a9af0, emissive: 0x2a7af0, emissiveIntensity: .2 });
  const mirrors = [-.6, .6].map(x => {
    mesh(new THREE.CylinderGeometry(.17, .2, .06, 10), dark, x, 2.69, 1.6, 1, 1, 1, object);
    mesh(new THREE.CylinderGeometry(.13, .16, .22, 10), beaconMaterial, x, 2.82, 1.6, 1, 1, 1, object).name = 'Beacon';
    const mirror = addGroup(THREE, object, 'Beacon mirror', x, 2.82, 1.6);
    block(white, 0, 0, .15, .16, .12, .04, mirror);
    return mirror;
  });
  // Turntable and ladder.
  mesh(new THREE.CylinderGeometry(.5, .6, .14, 14), silver, 0, 1.72, .15, 1, 1, .85, object);
  const table = addGroup(THREE, object, 'Ladder turntable', ...TRUCK.pivot);
  mesh(new THREE.CylinderGeometry(.24, .34, .6, 10), deep, 0, -.36, 0, 1, 1, 1, table);
  const boom = addGroup(THREE, table, 'Ladder', 0, 0, 0);
  const ladder = (parent, width, length, material, from) => {
    for (const s of [-1, 1]) block(material, s * width / 2, 0, from + length / 2, .07, .13, length, parent);
    for (let z = from + .18; z < from + length; z += .34) block(material, 0, 0, z, width, .05, .06, parent);
  };
  ladder(boom, .66, TRUCK.section, silver, 0);
  const slider = addGroup(THREE, boom, 'Upper ladder', 0, .1, 0);
  ladder(slider, .48, TRUCK.section, white, 0);
  const level = addGroup(THREE, slider, 'Basket mount', 0, -.1, TRUCK.section);
  const basket = addGroup(THREE, level, 'Rescue basket', 0, -TRUCK.basketDrop, 0);
  block(dark, 0, .02, 0, 1.05, .05, 1.05, basket);
  for (const y of [.5, .92]) for (const s of [-1, 1]) { block(yellow, s * .5, y, 0, .05, .06, 1.05, basket); block(yellow, 0, y, s * .5, 1.05, .06, .05, basket); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(yellow, sx * .5, .47, sz * .5, .06, .94, .06, basket);
  for (const s of [-1, 1]) { block(red, s * .515, .28, 0, .03, .36, .98, basket); block(red, 0, .28, s * .515, .98, .36, .03, basket); }

  const hit = createHitBox(THREE, object, { radius: 1.5, y: 1.3, name: 'Fire truck hit area' });
  const ladderHit = createHitBox(THREE, level, { radius: .8, y: -.1, name: 'Ladder hit area' });
  let glow = 0, mirror = 0, blink = 0, roll = 0, flash = 0;
  const tap = createTapReaction({ duration: 2.4, apply(t) { flash = hold(t * 2.4, [.05, 1.9], .35); }, rest() { flash = 0; } });
  const truck = {
    id: 'fire-truck', object, hit, basket, ladderHit, boom: table,
    ladder: { ...STOWED },
    /** Scene-driven: `alarm` 0..1 runs the beacons, `door` 0..1 opens the cab door, `speed` in m/s rolls the wheels. */
    alarm: 0, door: 0, speed: 0,
    onTap() { tap.trigger(); sound('siren'); },
    /** World position of a point in the truck's own space. */
    toWorld([x, y, z], out = new THREE.Vector3()) { object.updateMatrix(); return out.set(x, y, z).applyMatrix4(object.matrix); },
    toLocal([x, y, z]) { const yaw = object.rotation.y, dx = x - object.position.x, dz = z - object.position.z;
      return [dx * Math.cos(yaw) - dz * Math.sin(yaw), y - object.position.y, dx * Math.sin(yaw) + dz * Math.cos(yaw)]; },
    /** Where somebody in the basket stands. */
    basketFloor(out) { object.updateWorldMatrix(false, true); return basket.getWorldPosition(out).setY(basket.getWorldPosition(out).y + .05); },
    update(dt) {
      tap.update(dt);
      const alarm = Math.max(truck.alarm, flash);
      glow += (alarm - glow) * Math.min(1, dt * 6);
      mirror += dt * 4.5 * glow; blink += dt * 6;
      for (const m of mirrors) m.rotation.y = mirror;
      beaconMaterial.emissiveIntensity = .2 + glow * (.55 + .35 * Math.sin(blink));
      lamp.emissiveIntensity = .3 + .7 * glow;
      roll += dt * truck.speed / TRUCK.wheel;
      for (const wheel of wheels) wheel.rotation.x = roll;
      door.rotation.y = -1.25 * truck.door;
      const l = truck.ladder;
      table.rotation.y = l.yaw; boom.rotation.x = -l.pitch;
      slider.position.z = Math.max(0, l.length - TRUCK.section);
      level.rotation.x = l.pitch;
    },
    reset() {
      tap.reset(); glow = mirror = blink = roll = 0;
      Object.assign(truck, { alarm: 0, door: 0, speed: 0 }); Object.assign(truck.ladder, STOWED);
      truck.update(0);
    },
  };
  truck.reset();
  return truck;
}
