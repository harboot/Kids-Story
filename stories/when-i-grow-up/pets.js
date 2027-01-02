import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// The little cat from the tree and the fire station's spotted dog. Same skeleton (body,
// head, four legs, a tail in links), each its own shape. +Z is forward; the paws stand on y = 0.
const PETS = Object.freeze({
  cat: { name: 'Cat', coat: 0xf0a04a, light: 0xfff0dc, mark: 0xd07a2a, legs: .26, body: [.2, .19, .36], tailLinks: 6, link: .19, tailUp: .75, sounds: ['meow', 'purr'] },
  dog: { name: 'Station dog', coat: 0xf8f6f0, light: 0xffffff, mark: 0x33323a, legs: .46, body: [.24, .25, .46], tailLinks: 4, link: .17, tailUp: .5, sounds: ['bark', 'bark'] },
  sheepdog: { name: 'Sheepdog', coat: 0x3a3844, light: 0xffffff, mark: 0xffffff, legs: .46, body: [.27, .27, .48], tailLinks: 4, link: .17, tailUp: .5, sounds: ['bark', 'bark'] },
});

const BARK = 1.35; // seconds from one pair of woofs to the next

export function createPet(THREE, scene, kit, kind, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const P = PETS[kind], { mesh, round, box, matte } = kit, cat = kind === 'cat';
  const coat = matte(P.coat), light = matte(P.light), mark = matte(P.mark), black = matte(0x22222a), pink = matte(0xf28a92);
  const object = addGroup(THREE, scene, P.name, x, 0, z, yaw);
  const body = addGroup(THREE, object, `${P.name} body`, 0, P.legs, 0), [bw, bh, bl] = P.body;
  mesh(round, coat, 0, bh * .7, 0, bw, bh, bl, body);
  mesh(round, light, 0, bh * .62, bl * .55, bw * .82, bh * .85, bl * .5, body);
  if (cat) for (const at of [-.22, -.06, .1]) mesh(box, mark, 0, bh * 1.62, at, bw * 1.1, .03, .055, body);
  else for (const [sx, sy, sz, s] of [[.2, .22, .1, .09], [-.2, .26, -.15, .1], [.17, .1, -.28, .08], [-.19, .08, .16, .07], [.04, .41, -.08, .1], [-.08, .4, .2, .07]]) mesh(round, mark, sx, sy, sz, s, s, s, body);
  const legs = [-1, 1].flatMap(s => [-1, 1].map(f => {
    const leg = addGroup(THREE, body, `${P.name} leg`, s * bw * .62, .04, f * bl * .62);
    mesh(new THREE.CylinderGeometry(.062, .052, P.legs, 6), coat, 0, -P.legs / 2, 0, 1, 1, 1, leg);
    mesh(round, light, 0, -P.legs + .035, .03, .068, .045, .09, leg);
    return { leg, f };
  }));
  const head = addGroup(THREE, body, `${P.name} head`, 0, bh * 1.45, bl * .95);
  const r = cat ? .22 : .21;
  mesh(round, coat, 0, .06, .04, r * 1.08, r, r * .95, head);
  if (cat) {
    mesh(round, light, 0, 0, .19, .1, .075, .08, head); mesh(round, pink, 0, .04, .265, .025, .02, .02, head);
    for (const s of [-1, 1]) {
      mesh(new THREE.ConeGeometry(.085, .17, 4), coat, s * .14, .28, .02, 1, 1, .6, head).rotation.z = -s * .22;
      mesh(new THREE.ConeGeometry(.05, .11, 4), pink, s * .14, .27, .045, 1, 1, .5, head).rotation.z = -s * .22;
      for (const y of [-.02, .02]) mesh(box, light, s * .17, .0 + y, .22, .16, .008, .008, head).rotation.z = s * y * 6;
    }
    mesh(box, mark, 0, .245, .1, .035, .03, .14, head);
  } else {
    mesh(round, light, 0, -.03, .25, .11, .095, .16, head); mesh(round, black, 0, .03, .4, .045, .035, .035, head);
    mesh(round, mark, .1, .13, .16, .08, .08, .07, head);
    for (const s of [-1, 1]) mesh(round, mark, s * .21, .04, 0, .05, .16, .1, head).rotation.z = s * .2;
    mesh(round, pink, 0, -.13, .3, .045, .02, .08, head);
    mesh(new THREE.TorusGeometry(.17, .03, 5, 14).rotateX(1.2), matte(0xd8362c), 0, -.12, -.06, 1, 1, 1, head);
    mesh(new THREE.CylinderGeometry(.045, .045, .02, 8).rotateX(Math.PI / 2), matte(0xffd23a), 0, -.25, .08, 1, 1, 1, head);
  }
  for (const s of [-1, 1]) { mesh(round, black, s * .085, .085, cat ? .205 : .2, .035, .045, .025, head); mesh(round, light, s * .08, .103, cat ? .226 : .222, .012, .014, .01, head); }
  // The dog's lower jaw opens when he barks.
  const jaw = addGroup(THREE, head, `${P.name} jaw`, 0, -.07, .14);
  if (!cat) { mesh(round, light, 0, -.03, .12, .085, .035, .13, jaw); mesh(round, pink, 0, -.005, .14, .05, .015, .1, jaw); }
  const tail = [];
  for (let i = 0, parent = body; i < P.tailLinks; i++) {
    const link = addGroup(THREE, parent, `${P.name} tail`, 0, i ? 0 : bh, i ? -P.link : -bl * .9);
    mesh(new THREE.CylinderGeometry(.036, .042, P.link * 1.15, 6).rotateX(Math.PI / 2), i === P.tailLinks - 1 && !cat ? mark : i % 2 && cat ? mark : coat, 0, 0, -P.link / 2, 1, 1, 1, link);
    tail.push(link); parent = link;
  }
  const hit = createHitBox(THREE, object, { radius: .75, y: .5, name: `${P.name} hit area` });
  let time = x, wag = 0, amount = 0, wanted = 0, hop = 0, barking = 0;
  const tap = createTapReaction({ duration: 2.2, variations: 2, apply(t) { wanted = hold(t * 2.2, [.05, 1.4], .5); }, rest() { wanted = 0; } });
  const pet = {
    id: kind, object, body, hit,
    /** Scene-driven: `cuddle` 0..1 tucks the legs (in somebody's arms), `leap` 0..1 stretches them, `happy` wags, `bark` 0..1 (the dog) barks: two woofs and a breath. */
    cuddle: 0, leap: 0, happy: 0, bark: 0,
    get busy() { return tap.active || amount > .03; },
    onTap() { sound(P.sounds[tap.trigger()]); },
    update(dt) {
      time += dt; tap.update(dt);
      amount += Math.max(-dt * 2.2, Math.min(dt * 2.2, wanted - amount));
      const glad = Math.max(amount, pet.happy);
      wag += dt * (cat ? 1.8 + 2 * glad : 4 + 5 * glad); hop += dt * 6 * amount;
      body.position.y = P.legs * (1 - .6 * pet.cuddle) - .03 + .1 * amount * Math.sin(hop) ** 2 + .008 * Math.sin(time * 2.4);
      // Woof, woof: the jaw opens, the chest lifts and the front legs give a little hop.
      const before = barking; barking = pet.bark > .3 ? barking + dt : 0;
      if (barking > 0 && Math.floor(barking / BARK) > Math.floor(before / BARK) || (barking > 0 && before === 0)) sound('bark');
      const u = barking % BARK, woof = pet.bark * [.08, .4].reduce((sum, start) => sum + (u > start && u < start + .3 ? Math.sin((u - start) / .3 * Math.PI) ** 2 : 0), 0);
      jaw.rotation.x = .5 * woof; body.position.y += .05 * woof;
      body.rotation.x = -.14 * amount - .12 * woof;
      head.rotation.set(-.2 * woof - .12 * glad + .05 * Math.sin(time * 1.1), .22 * Math.sin(time * .6) * (1 - pet.bark), (.22 * amount) * Math.sin(time * .9));
      legs.forEach(({ leg, f }) => { leg.rotation.x = -f * (.9 * pet.leap - 1.3 * pet.cuddle) + .14 * amount * f; });
      tail.forEach((link, i) => { link.rotation.set(i ? (cat ? .2 : .12) : P.tailUp, (cat ? .12 : .26) * Math.sin(wag - i * .5), 0); });
    },
    reset() {
      tap.reset(); time = x; wag = amount = wanted = hop = barking = 0; Object.assign(pet, { cuddle: 0, leap: 0, happy: 0, bark: 0 });
      object.position.set(x, 0, z); object.rotation.set(0, yaw, 0); pet.update(0);
    },
  };
  pet.update(0);
  return pet;
}
