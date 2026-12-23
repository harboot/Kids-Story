// Nezha in AR, opened from the last scene (The Complete Story): the reborn hero on his
// burning Wind Fire Wheels, just above the real floor, with his friend Ao Bing as a small
// dragon who circles him all the time (low in front, high behind, so Nezha stays in view).
// Nezha waves, twirls the Fire-Tipped Spear, lets the Universe Ring turn above his hand,
// spins up into the air and bows. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { smooth, span } from '../../core/story-timeline.js';
import { glide } from './ao-bing.js';
import { createCharacter } from './characters.js';
import { createDragon, createDragonTrack } from './dragon.js';
import { createUniverseRing } from './magic.js';

export const AR_NEZHA_HEIGHT = 1; // meters, from under the wheels to the top of his hair
export const AR_NEZHA_CYCLE = 32; // seconds until the program starts again
// The program: from-to in seconds. `twirl` and `thrust` lie inside `spear`.
export const AR_NEZHA_STEPS = Object.freeze({
  wave: [1, 4.4], spear: [5.4, 10.6], twirl: [6.1, 9], thrust: [9, 10.2], ring: [11.6, 17.8], fly: [19, 27], bow: [28.2, 30.8],
});
const S = AR_NEZHA_STEPS;

const TAU = Math.PI * 2;
// Eases in after a and is back at 0 by b, so one step never runs into the next.
const during = (t, [a, b], edge) => smooth((t - a) / edge) * smooth((b - t) / edge);
// Story units (one is about 33 cm).
const HOVER = .2; // his wheels above the floor
const RISE = 1.1; // how much higher he flies
const TURNS = 2;
const LOOP = 2.35; // how far Ao Bing keeps from him: clear of the spear
const DRAGON_SCALE = .5;
const FIRE = [0xff6a2a, 0xffa02e, 0xffdf66];

export function createNezhaAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Nezha';
  const kit = createSceneKit(THREE, object, { flatShading: true });
  const hero = createCharacter(THREE, object, kit, 'nezha-hero');
  // The invisible story tap target must not affect the AR size.
  hero.hit.removeFromParent();
  hero.hit.geometry.dispose();
  hero.hit.material.dispose();

  // Ao Bing's tilted round: at Nezha's feet in front of him, over his shoulders behind him.
  const round = addGroup(THREE, object, 'AR Ao Bing', 0, 0, 0);
  round.scale.setScalar(DRAGON_SCALE);
  const loop = Array.from({ length: 12 }, (_, i) => {
    const a = i / 12 * TAU;
    return [Math.sin(a) * LOOP, 1.5 - .75 * Math.cos(a) + .12 * Math.sin(a * 3), Math.cos(a) * LOOP].map(n => n / DRAGON_SCALE);
  });
  const track = createDragonTrack(THREE, loop, { closed: true }), dragon = createDragon(THREE, round, kit, { kind: 'ao-bing', track });

  // The ring that leaves his wrist: it starts and ends exactly as the one he wears.
  const worn = hero.ring.object, ring = createUniverseRing(THREE, kit, object).object;
  ring.name = 'AR flying ring';
  const sparkles = createSparkles(THREE, object, { count: 70, name: 'AR fire sparks', fog: false });

  const from = new THREE.Vector3(), above = new THREE.Vector3(), size = new THREE.Vector3(), point = new THREE.Vector3();
  const worldTurn = new THREE.Quaternion(), wornTurn = new THREE.Quaternion(), freeTurn = new THREE.Quaternion(), axis = new THREE.Vector3(0, 1, 0);
  let clock = 0, time = 0, distance = track.distanceOf(1), sparks = 0, tint = 0;

  function spark(at, options) {
    tint = (tint + 1) % FIRE.length;
    sparkles.emit(at, { spread: .35, speed: .3, size: .1, life: .8, tint: FIRE[tint], ...options });
  }

  function update(dt) {
    clock = (clock + dt) % AR_NEZHA_CYCLE;
    time += dt;
    const calm = reducedMotion(), flying = during(clock, S.fly, 2), up = calm ? .25 * flying : flying;
    // He spins on a small circle while he is up; the turns begin and end at rest.
    const turned = calm ? 0 : glide(Math.max(0, Math.min(1, span(clock, S.fly))), .3) * TURNS * TAU, wide = .3 * (calm ? 0 : flying);
    const twirl = span(clock, S.twirl), twirling = twirl > 0 && twirl < 1 && !calm;
    Object.assign(hero.travel, {
      weight: 1, ride: 1, rush: calm ? 0 : flying, yaw: turned, x: Math.sin(turned) * wide, z: (Math.cos(turned) - 1) * wide,
      wave: Math.max(.9 * during(clock, S.wave, .8), .8 * during(clock, S.ring, .9)), throw: during(clock, S.spear, .6), bow: during(clock, S.bow, .8),
    });
    hero.spear.pose(twirling ? TURNS * TAU * glide(twirl, .25) : 0, during(clock, S.thrust, .4));
    hero.update(dt);
    const height = HOVER + RISE * up + .05 * Math.sin(time * 1.7);
    hero.object.position.y = height;
    object.updateWorldMatrix(true, true);

    // The Universe Ring grows out of his wrist and turns above his raised hand.
    const out = during(clock, [S.ring[0] + .7, S.ring[1] - .3], 1.2);
    worn.visible = out <= 0;
    ring.visible = out > 0;
    if (ring.visible) {
      object.getWorldQuaternion(worldTurn).invert();
      wornTurn.copy(worldTurn).multiply(worn.getWorldQuaternion(freeTurn));
      freeTurn.setFromAxisAngle(axis, (clock - S.ring[0]) * (calm ? .8 : 2.6));
      object.worldToLocal(worn.getWorldPosition(from));
      above.set(1.12, 3.5 + .06 * Math.sin(time * 2), .2);
      ring.position.lerpVectors(from, above, out);
      ring.quaternion.slerpQuaternions(wornTurn, freeTurn, out);
      const small = worn.getWorldScale(size).x / object.scale.x;
      ring.scale.setScalar(small + (1.35 - small) * out);
    }

    // Ao Bing swims round him in the air, faster while they fly together.
    distance = (distance + dt * (calm ? .7 : 1.5 + 2.6 * flying)) % track.length;
    dragon.distance = distance;
    Object.assign(dragon.motion, {
      swim: calm ? .2 : .45 + .55 * flying, roll: turned / TURNS, mouth: .7 * Math.max(during(clock, S.wave, .8), during(clock, [S.fly[0] + 1.5, S.fly[1] - 1.5], .8)),
      nod: .3 * during(clock, S.bow, .8), look: 0,
    });
    dragon.update(dt);

    // Fire from the wheels, and from the tip of the spear while it twirls.
    sparks += dt * (calm ? 2 : 5 + 22 * Math.max(flying, twirling ? 1 : 0));
    while (sparks >= 1) {
      sparks -= 1;
      if (twirling && tint) object.worldToLocal(hero.spear.tip.getWorldPosition(point));
      else point.set(hero.object.position.x, height + .35, hero.object.position.z);
      spark(point, { amount: 1 });
    }
    sparkles.update(dt);
    shade?.();
  }

  let shade = null;
  update(0);
  mergeRigidParts(THREE, object);

  // One meter tall: Nezha himself on his wheels, without the spear he holds up.
  hero.spear.pivot.visible = false;
  object.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  hero.object.traverseVisible(node => { if (node.isMesh) bounds.expandByObject(node, true); });
  hero.spear.pivot.visible = true;
  const scale = AR_NEZHA_HEIGHT / (bounds.max.y - bounds.min.y);
  object.scale.setScalar(scale);

  // A soft shadow under Nezha, and five small ones that follow Ao Bing's long body.
  const y = .004 / scale, under = createSoftShadow(THREE, object, { radius: 1, opacity: .55, y });
  const trail = [2, 20, 38, 55, 70].map((spine, i) => ({
    spine, shadow: createSoftShadow(THREE, object, { radius: i === 0 ? .62 : .55 - .05 * i, opacity: .4, y, name: 'AR Ao Bing shadow' }),
  }));
  shade = () => {
    under.mesh.position.set(hero.object.position.x, y, hero.object.position.z);
    under.setHeight((hero.object.position.y - HOVER) / RISE);
    for (const { spine, shadow } of trail) {
      const at = dragon.spine[spine];
      shadow.mesh.position.set(at.x * DRAGON_SCALE, y, at.z * DRAGON_SCALE);
      shadow.setHeight(at.y * DRAGON_SCALE / 3.5);
    }
  };
  shade();
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: Math.PI / 12, update };
}
