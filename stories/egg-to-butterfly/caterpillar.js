import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { lambert } from './props.js';

// Mila as a caterpillar. Her body is a row of soft round parts that follows a track (a
// smooth curve), so she creeps like a real one: every part goes where her head went before.
export const MILA = Object.freeze({ parts: 11, length: 2.6, radius: .25, head: .36 });

/**
 * `mila.head` (distance along the track of her head), `long` (how stretched she is, in
 * units), `rear` 0..1 (lifts her front off the leaf toward the child), `chew`, `bulge` (a
 * mouthful travelling down her body, 0 head .. 1 tail, null none), `bounce(i)` (height of
 * part i), and `hang` ({ weight, x, y, z, swing }): she holds a thread at that spot instead.
 * `reach` [x, y, z] stretches her front toward something, `fat` makes her rounder (1 = slim).
 * `onTop`: she walks on a leaf, not under it; `lift` is where `rear` takes her head; `stripes`
 * gives her the yellow and black bands of an older caterpillar.
 * Without them she has just hatched: pale and see-through green with a black head, as in nature.
 */
export function createCaterpillar(THREE, parent, kit, track, { name = 'Mila', grip = () => 0, onTop = false, lift = [-.3, -.95, .42], stripes = false } = {}) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, parent, name), AXIS = new THREE.Vector3(.67, .67, .32).normalize(), upright = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), AXIS), total = track.getLength();
  const skins = [lambert(THREE, 0xe6f2b4, { emissive: 0x3a4418 }), lambert(THREE, 0xd2e894, { emissive: 0x303c10 })], hair = matte(0x7a7a58), foot = matte(0x5a5a44);
  const parts = Array.from({ length: MILA.parts }, (_, i) => {
    const part = addGroup(THREE, object, 'Mila part'), u = i / (MILA.parts - 1), r = MILA.radius * (.72 + .5 * Math.sin(Math.PI * (.12 + .8 * u))); // 0 is her tail
    mesh(round, skins[i % 2], 0, 0, 0, r, r, r * .86, part);
    for (let n = 0; n < 5; n++) { const a = n / 5 * Math.PI * 2 + i; mesh(round, hair, Math.sin(a) * r * .97, Math.cos(a) * r * .97, 0, .017, .017, .017, part); }
    if (stripes) for (const [z, tint, thick] of [[-.34, 0x2c2830, .045], [.02, 0xffd83a, .05], [.36, 0x2c2830, .035]]) mesh(new THREE.TorusGeometry(r * Math.sqrt(1 - (z / .86) ** 2), thick, 5, 18), matte(tint), 0, 0, z * r, 1, 1, .8, part);
    const feet = addGroup(THREE, object, 'Mila feet'); for (const s of [-1, 1]) mesh(round, foot, 0, r * (onTop ? -.92 : .92), s * r * .45, .05, .07, .05, feet);
    return { part, feet, u, r, at: new THREE.Vector3() };
  });
  const head = addGroup(THREE, object, 'Mila head'), eyes = addGroup(THREE, head, 'Mila eyes', 0, .05, .27), mouth = addGroup(THREE, head, 'Mila mouth', 0, -.14, .315), dark = matte(0x2c2830);
  mesh(round, dark, 0, 0, 0, .37, .35, .33, head);
  for (const s of [-1, 1]) {
    mesh(round, matte(0xffffff), s * .15, 0, .01, .13, .155, .075, eyes); mesh(round, matte(0x5a3a1c), s * .14, -.01, .065, .085, .105, .038, eyes); mesh(round, matte(0x140e14), s * .138, -.01, .09, .05, .066, .02, eyes); mesh(round, matte(0xffffff), s * .115, .035, .105, .026, .03, .012, eyes);
    mesh(round, matte(0xff9a9a), s * .25, -.1, .23, .05, .034, .025, head);
    const feeler = addGroup(THREE, head, 'Mila feeler', s * .13, .3, .06); feeler.rotation.z = -s * .4; mesh(new THREE.CylinderGeometry(.018, .026, .17, 6).translate(0, .08, 0), dark, 0, 0, 0, 1, 1, 1, feeler); mesh(round, matte(0xd2e894), 0, .18, 0, .036, .036, .036, feeler);
  }
  mesh(round, matte(0xff8a8a), 0, 0, 0, .075, .045, .03, mouth);
  const hit = createHitBox(THREE, head, { radius: 1.05, y: .1, name: 'Mila hit area' }), way = new THREE.Vector3(), aim = new THREE.Quaternion(), spot = new THREE.Vector3(), hung = new THREE.Vector3();
  let time = 0, bite = 0;
  const mila = {
    object, hit, headGroup: head, head: total, long: MILA.length, rear: 0, chew: 0, bulge: null, bounce: null, look: 0, reach: null, fat: 1, hang: { weight: 0, x: 0, y: 0, z: 0, swing: 0 },
    update(dt) {
      time += dt; bite += dt * 9;
      const { hang } = mila, held = smooth(hang.weight);
      const place = (u, target) => { // the middle of her body at u (0 tail .. 1 head)
        track.getPointAt(Math.max(0, Math.min(1, (mila.head - (1 - u) * mila.long) / total)), target);
        const k = smooth((u - .5) / .5) * mila.rear * (1 - held), wave = .03 * Math.sin(time * 1.5 - u * 5);
        target.x += lift[0] * k + .07 * k * Math.sin(time * 1.1); target.y += lift[1] * k - wave * (1 - k); target.z += lift[2] * k;
        if (mila.reach) { const far = smooth((u - .35) / .65); target.x += mila.reach[0] * far; target.y += mila.reach[1] * far; target.z += mila.reach[2] * far; }
        if (held > 0) { const down = (1 - u) * MILA.length * .82; hung.set(hang.x + hang.swing * (.9 + down * .5) + .2 * Math.sin(down * 2 + time * 2), hang.y - down, hang.z + .16 * Math.sin(down * 1.7)); target.lerp(hung, held); }
        return target;
      };
      for (const { part, feet, u, at } of parts) {
        place(u * .93, at); place(Math.min(1, u * .93 + .07), way).sub(place(Math.max(0, u * .93 - .07), spot));
        part.position.copy(at); if (way.lengthSq() > 1e-8) { aim.setFromUnitVectors(AXIS, way.normalize()).multiply(upright); if (dt > 0) part.quaternion.rotateTowards(aim, dt * 5.5); else part.quaternion.copy(aim); } // parts turn calmly, never flip
        const swell = mila.bulge === null ? 0 : Math.exp(-((((1 - u) - mila.bulge) * 7) ** 2)), breath = 1 + .03 * Math.sin(time * 1.8 - u * 4) + .3 * swell;
        part.scale.setScalar(breath * (1 + (mila.fat - 1) * (.55 + .45 * Math.sin(Math.PI * u)))); if (mila.bounce) part.position.y -= mila.bounce(1 - u);
        const cling = onTop ? 1 - held : smooth(1 - (grip(at.x, at.z) - at.y - .3) / .15) * (1 - held); feet.position.copy(part.position); feet.scale.setScalar(Math.max(.001, cling)); feet.visible = cling > .01;
      }
      place(1, head.position); if (mila.bounce) head.position.y -= mila.bounce(0);
      head.rotation.set(.05 * Math.sin(time * 1.3) + .1 * mila.chew * Math.sin(bite), mila.look + .1 * Math.sin(time * .7), .06 * Math.sin(time * .9));
      mouth.scale.set(1 + .1 * mila.chew, .6 + .15 * Math.sin(time * 1.2) + .9 * mila.chew * (.5 + .5 * Math.sin(bite)), 1);
      eyes.scale.y = 1 - .9 * smooth(1 - Math.abs((time % 3.3) - 3.1) / .12);
    },
    reset() { time = bite = 0; Object.assign(mila, { head: total, long: MILA.length, rear: 0, chew: 0, bulge: null, bounce: null, look: 0, reach: null, fat: 1 }); Object.assign(mila.hang, { weight: 0, swing: 0 }); mila.update(0); },
  };
  mila.reset();
  return mila;
}
