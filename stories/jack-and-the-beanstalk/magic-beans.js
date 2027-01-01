import { createSparkles } from '../../core/effects/sparkles.js';
import { cloth, drape } from '../../core/cloth.js';
import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

export function createMarketBeans({ THREE, scene, kit, sound }, location) {
  const { mesh, matte, box, round, facet } = kit;
  const pouch = addGroup(THREE, scene, 'Trader’s bean pouch', location.x, 0, location.z);
  const stump = new THREE.CylinderGeometry(.4, .5, .65, 9);
  mesh(stump, matte(0x805138), 0, .325, 0, 1, 1, 1, pouch);
  mesh(new THREE.CylinderGeometry(.395, .4, .035, 9), matte(0xd6ac6e), 0, .65, 0, 1, 1, 1, pouch);
  for (let i = 0; i < 9; i++) mesh(box, matte(i % 2 ? 0x6b4230 : 0x94613f), Math.sin(i * .7) * .44, .31, Math.cos(i * .7) * .44, .12, .6, .05, pouch).rotation.y = i * .7;
  for (const r of [.3, .2, .1]) mesh(new THREE.TorusGeometry(r, .008, 4, 18).rotateX(Math.PI / 2), matte(0xb0854c), 0, .67, 0, 1, 1, 1, pouch);
  // A soft bag drawn shut with a cord; its neck opens like a flower, and one bean peeps out.
  const bag = (rows, color, options) => mesh(drape(THREE, rows, { segments: 26, ...options }), cloth(THREE, kit, color), 0, 0, 0, 1, 1, 1, pouch);
  bag([[.668, .2, .18], [.7, .255, .225], [.8, .25, .22], [.9, .17, .15], [.965, .085, .078]], 0xb98a5e, { folds: 7, amp: .045, taper: false });
  bag([[.965, .085, .078], [1.01, .13, .12], [1.05, .175, .16]], 0xcfa272, { folds: 7, amp: .14, taper: false });
  mesh(new THREE.TorusGeometry(.088, .016, 6, 16).rotateX(Math.PI / 2), matte(0xa8433a), 0, .965, 0, 1, 1, 1, pouch);
  for (const side of [-1, 1]) mesh(box, matte(0xa8433a), side * .04, .88, .11, .016, .17, .014, pouch).rotation.set(-.35, 0, side * .3);
  mesh(facet, matte(0x9ccc4e), .02, 1.03, .03, .04, .07, .04, pouch);
  const packet = addGroup(THREE, scene, 'Three magic beans');
  const preview = addGroup(THREE, pouch, 'Bean sparkles preview', 0, 1.1, 0);
  const green = new THREE.MeshLambertMaterial({ color: 0xa7d951, emissive: 0x567b10, emissiveIntensity: .48, flatShading: true });
  const amber = matte(0xffe18a);
  const layOut = group => [-1, 0, 1].map((side, i) => {
    const seed = addGroup(THREE, group, `Magic bean ${i + 1}`, .101 * side, i % 2 * .034, .017 * side);
    mesh(round, green, 0, 0, 0, .045, .084, .043, seed).rotation.z = .36;
    mesh(round, green, .021, -.025, .005, .045, .058, .039, seed);
    mesh(round, amber, -.016, .027, .036, .016, .037, .012, seed).rotation.z = .62;
    return seed;
  });
  const openingSeeds = layOut(packet), previewSeeds = layOut(preview);
  const sparkles = createSparkles(THREE, scene, { count: 28, name: 'Magic bean glints' });
  const point = new THREE.Vector3();
  const reaction = createTapReaction({
    duration: 2.4,
    variations: 2,
    apply(t, variation) {
      const rise = pulse(t) ** 2;
      preview.visible = rise > .002;
      preview.position.y = 1.04 + .53 * rise;
      preview.scale.setScalar(.6 + .9 * rise);
      preview.rotation.y = (variation ? -1 : 1) * t * Math.PI * 1.8;
      previewSeeds.forEach((seed, i) => { seed.rotation.z = Math.sin(t * 5 + i) * .28; });
    },
    rest() { preview.visible = false; },
  });
  const glint = at => sparkles.emit(at, { amount: 11, spread: .32, size: .075, speed: .42, tint: 0xffec97 });
  return {
    id: 'magic-pouch', object: pouch, hit: createHitBox(THREE, pouch, { radius: .46, y: .84 }),
    packet,
    glint,
    onTap() {
      reaction.trigger();
      pouch.getWorldPosition(point);
      point.y += 1.18;
      glint(point);
      sound('beans');
    },
    pose(position, time, amount, turn) {
      packet.visible = amount > .005;
      packet.position.copy(position);
      packet.scale.setScalar(amount);
      packet.rotation.y = turn;
      openingSeeds.forEach((seed, i) => { seed.rotation.z = Math.sin(time * 4 + i) * .3; });
    },
    update(dt) { reaction.update(dt); sparkles.update(dt); },
    reset() { reaction.reset(); sparkles.clear(); packet.visible = false; },
  };
}
