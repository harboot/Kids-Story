import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

/** A prop that answers a tap; `idle(time)` is what it does all day long, called after every step. */
export function reactiveProp(id, object, hit, onSound, apply, rest, idle = null) {
  const reaction = createTapReaction({ duration: 2.2, apply: t => apply(pulse(t) ** 2, t), rest });
  let time = 0;
  idle?.(0);
  return {
    id, object, hit, onTap() { reaction.trigger(); onSound(); },
    update(dt) { reaction.update(dt); time += dt; idle?.(time); },
    reset() { reaction.reset(); time = 0; idle?.(0); },
  };
}

export function createFeeder({ THREE, kit, sound }, yard, chickens) {
  const { mesh, matte, facet } = kit;
  const root = addGroup(THREE, yard, 'Chicken feeder', 1.58, 0, .73);
  const bowl = matte(0x93a5a3);
  mesh(new THREE.CylinderGeometry(.28, .215, .115, 10), bowl, 0, .065, 0, 1, 1, 1, root);
  mesh(new THREE.CylinderGeometry(.25, .25, .02, 10), matte(0x8e6545), 0, .12, 0, 1, 1, 1, root);
  const seed = matte(0xf2c162);
  const grains = Array.from({ length: 10 }, (_, i) => {
    const angle = i * 2.4;
    const mote = addGroup(THREE, root, 'Feed grain', Math.cos(angle) * .17, .139, Math.sin(angle) * .17);
    mesh(facet, seed, 0, 0, 0, .029, .044, .03, mote);
    return mote;
  });
  const reset = () => {
    grains.forEach(grain => { grain.position.y = .139; grain.visible = true; });
    chickens.forEach(chicken => { chicken.hen.position.copy(chicken.home); chicken.hen.rotation.y = chicken.yaw; chicken.fed = 0; });
  };
  return reactiveProp('chicken-feeder', root, createHitBox(THREE, root, { radius: .38, y: .14 }),
    () => sound('feed'), (_lift, t) => {
      const approach = hold(t, [.12, .71], .28);
      const eat = hold(t, [.44, .68], .10);
      const scatter = Math.sin(Math.PI * smooth(span(t, [0, .32])));
      grains.forEach((grain, i) => {
        grain.position.y = .139 + scatter * (.16 + i % 3 * .09);
        grain.visible = t < .55 + i * .015 || t > .97;
      });
      chickens.forEach((chicken, i) => {
        const { hen, head, home, yaw } = chicken;
        chicken.fed = approach;
        hen.position.x = home.x + approach * (i ? .55 : .85);
        hen.position.z = home.z + approach * (i ? .59 : .42);
        hen.rotation.y = yaw + approach * (i ? .21 : 1.56);
        head.rotation.x += eat * .33 * (1 - Math.cos(15 * t + i));
      });
    }, reset);
}

export function createWateringBed({ THREE, scene, kit, sound }, { x, z }) {
  const root = addGroup(THREE, scene, 'Watering station', x, 0, z, -.14);
  const { mesh, matte, box, round, facet } = kit;
  const planter = addGroup(THREE, root, 'Flower bed', .47, 0, 0);
  mesh(box, matte(0x977154), 0, .115, 0, 1.22, .23, .81, planter);
  mesh(box, matte(0x77553d), 0, .232, 0, 1.13, .052, .7, planter);
  const green = matte(0x659352), stalk = new THREE.CylinderGeometry(.016, .025, .35, 6);
  const petals = [0xef9d9c, 0x9f9ad3, 0xf4d170].map(matte);
  const pollen = matte(0xe6a338);
  const flowers = [[-.38, .11], [-.13, -.17], [.22, .17], [.42, -.14]].map(([x, z], i) => {
    const flower = addGroup(THREE, planter, 'Flower stem', x, .252, z);
    mesh(stalk, green, 0, .174, 0, 1, 1, 1, flower);
    mesh(facet, green, -.064, .143, 0, .091, .046, .043, flower).rotation.z = -.42;
    const bloom = addGroup(THREE, flower, 'Opening flower', 0, .354, 0);
    for (let j = 0; j < 5; j++) {
      const a = j * Math.PI * .4;
      mesh(round, petals[i % 3], Math.cos(a) * .084, .018, Math.sin(a) * .084, .067, .043, .063, bloom);
    }
    mesh(round, pollen, 0, .062, 0, .064, .038, .064, bloom);
    return bloom;
  });

  const can = addGroup(THREE, root, 'Watering can tilt', -.52, .04, 0);
  const teal = matte(0x519b91), light = matte(0x8ac2aa);
  mesh(new THREE.CylinderGeometry(.238, .206, .29, 11), teal, 0, .17, 0, 1, 1, 1, can);
  mesh(new THREE.CylinderGeometry(.14, .14, .027, 10), matte(0x457f70), 0, .318, 0, 1, 1, 1, can);
  mesh(new THREE.TorusGeometry(.113, .025, 6, 12), teal, -.23, .23, 0, 1, 1, 1, can);
  mesh(new THREE.CylinderGeometry(.029, .052, .35, 7), teal, .32, .226, 0, 1, 1, 1, can).rotation.z = -1.22;
  mesh(round, light, .49, .285, 0, .062, .078, .071, can);

  const blue = matte(0x8cd5db);
  const drops = Array.from({ length: 10 }, () => {
    const drop = addGroup(THREE, root, 'Water drop');
    mesh(facet, blue, 0, 0, 0, .026, .067, .025, drop);
    return drop;
  });
  const reset = () => {
    can.rotation.z = 0;
    can.position.y = .04;
    drops.forEach(drop => { drop.visible = false; });
    flowers.forEach(bloom => { bloom.scale.setScalar(1); });
  };
  reset();
  return reactiveProp('watering-can', root, createHitBox(THREE, can, { radius: .3, y: .2 }),
    () => sound('waterBed'), (_lift, t) => {
      const lift = hold(t, [.02, .69], .26);
      const bloom = hold(t, [.36, .73], .24);
      can.rotation.z = -.42 * lift;
      can.position.y = .04 + .45 * lift;
      drops.forEach((drop, i) => {
        const time = t - .25 - i * .047;
        drop.visible = time > 0 && time < .24;
        const p = Math.max(0, Math.min(1, time / .24));
        drop.position.set(.035 + p * (.36 + .08 * (i % 4)), .53 - .28 * p * p, p * ((i % 5) - 2) * .09);
      });
      flowers.forEach(flower => { flower.scale.setScalar(1 + .58 * bloom); });
    }, reset);
}

export function createBirdhouse({ THREE, scene, kit, sound }, { x, z }) {
  const root = addGroup(THREE, scene, 'Orchard birdhouse', x, 0, z, -.21);
  const { mesh, matte, box, round, facet } = kit;
  const blue = matte(0x729da9), roof = matte(0x734d46), wood = matte(0xa47a56);
  mesh(box, wood, 0, 1, 0, .115, 2, .115, root);
  mesh(box, blue, 0, 1.77, 0, .45, .42, .37, root);
  for (const side of [-1, 1]) {
    mesh(box, roof, .126 * side, 2.033, 0, .335, .055, .455, root).rotation.z = -.45 * side;
  }
  mesh(round, matte(0x59483d), 0, 1.82, .187, .095, .109, .021, root);
  mesh(box, wood, 0, 1.668, .221, .19, .04, .14, root);
  const bird = addGroup(THREE, root, 'Flying sparrow');
  const plumage = matte(0xb9754d);
  mesh(round, plumage, 0, 0, 0, .107, .08, .145, bird);
  mesh(round, matte(0xe9bd83), 0, -.015, .061, .086, .064, .087, bird);
  mesh(round, plumage, 0, .051, .101, .071, .068, .067, bird);
  mesh(facet, matte(0xe7a742), 0, .046, .178, .04, .033, .042, bird);
  for (const sign of [-1, 1]) mesh(round, roof, sign * .053, .071, .134, .016, .016, .016, bird);
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, bird, 'Sparrow wing', .076 * side, .017, 0);
    mesh(facet, plumage, .097 * side, 0, -.023, .131, .031, .079, wing);
    return wing;
  });
  const reset = () => {
    bird.visible = false;
    bird.position.set(0, 1.8, .18);
    bird.rotation.y = 0;
    wings.forEach(wing => { wing.rotation.z = 0; });
  };
  reset();
  return reactiveProp('birdhouse', root, createHitBox(THREE, root, { radius: .38, y: 1.81 }),
    () => sound('sparrow'), (_lift, t) => {
      const fly = smooth(span(t, [.09, .91]));
      const a = fly * Math.PI * 2;
      bird.visible = t > .045 && t < .97;
      bird.position.set(.52 * Math.sin(a), 1.80 + .66 * Math.sin(Math.PI * fly), .2 + .52 * (1 - Math.cos(a)));
      bird.rotation.y = Math.PI / 2 - a;
      wings.forEach((wing, i) => { wing.rotation.z = (i ? -1 : 1) * .34 * Math.sin(t * 36); });
    }, reset);
}
