import { addGroup } from '../../core/geometry.js';
import { seededRandom } from '../../core/random.js';
import { createHitBox } from '../../core/story-scene.js';
import { reactiveProp } from './farm-activities.js';

export const BRIDGE_HEIGHT = 3.2;
export const CLOUD_GATE_Z = -5.77;
export const SKY_VINE = { x: -2.35, z: 2.58 };

export function createSkyBird(THREE, parent, { mesh, matte, round, facet }, name) {
  const feather = matte(0xf8f1df), tips = matte(0xa6adba), beak = matte(0xd39850);
  const bird = addGroup(THREE, parent, name);
  mesh(round, feather, 0, 0, 0, .156, .118, .287, bird);
  mesh(round, feather, 0, .067, .229, .108, .108, .115, bird);
  mesh(facet, beak, 0, .045, .344, .056, .044, .077, bird);
  mesh(facet, tips, 0, -.014, -.27, .124, .049, .17, bird);
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, bird, 'Flying bird wing', .116 * side, .019, 0);
    mesh(facet, feather, .161 * side, 0, -.023, .214, .038, .145, wing);
    mesh(facet, tips, .316 * side, -.014, -.085, .142, .031, .091, wing);
    return wing;
  });
  return { bird, wings };
}

export function createCloudCastle(THREE, scene, kit, sound) {
  const { mesh, matte, box, round, facet } = kit;
  const set = addGroup(THREE, scene, 'Above the clouds scenery');
  const random = seededRandom(184);
  const clouds = [0xf7f4e6, 0xe7edf0, 0xd4e3eb].map(matte);
  const rock = [0xb2afb6, 0xc7bec0, 0xd6cdd0].map(matte);
  const mortar = matte(0x938c9b), grass = matte(0x9eb477);
  const gold = matte(0xe7b45a), roof = matte(0x6e7fa9), roofShade = matte(0x586f93);
  for (let i = 0; i < 62; i++) {
    const x = (random() - .5) * 66, z = (random() - .5) * 72;
    mesh(round, clouds[i % 3], x, -.92 + random() * 1.25, z,
      2.2 + random() * 3.7, .6 + random() * .55, 1.7 + random() * 3.3, set);
  }
  for (const [x, y, z] of [[-9, 5, -17], [12, 6.1, -16], [16, 4.7, 3], [-16, 4, 8], [6, 6.5, -23]]) {
    for (let i = -1; i <= 1; i++) mesh(round, clouds[i + 1], x + i * 1.92, y + .39 * (1 - Math.abs(i)), z, 2.1, .68, 1.21, set);
  }

  const rainbow = addGroup(THREE, set, 'Great rainbow', 0, 4.8, -13.3);
  const bands = [0xe87176, 0xf0a76c, 0xf4d77c, 0x98c588, 0x80b9e1, 0x8f94cf, 0xb7a2cb];
  bands.forEach((color, i) => {
    const outer = 10.65 - i * .34;
    const geometry = new THREE.RingGeometry(outer - .35, outer, 64, 1, 0, Math.PI);
    rainbow.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })));
  });

  const flock = [];
  for (let i = 0; i < 8; i++) {
    const { bird, wings } = createSkyBird(THREE, scene, kit, 'Flying castle bird');
    bird.scale.setScalar(.82 + i % 3 * .13);
    flock.push({ bird, wings });
  }

  const base = addGroup(THREE, set, 'Floating castle island', 0, 0, -8.04);
  base.scale.x = 1.32;
  mesh(facet, mortar, 0, 1.27, 0, 5.11, 2.05, 3.49, base);
  mesh(round, rock[0], 0, 2.36, 0, 5.08, .88, 3.57, base);
  mesh(round, grass, 0, 2.99, 0, 4.9, .31, 3.42, base);
  for (const [x, z, scale] of [[-4, .8, .9], [3.94, .6, .94], [-2.3, -2.1, .85], [2.7, -2.36, .8]]) {
    mesh(facet, rock[0], x, 2.64, z, scale, .59, scale * .75, base);
  }

  const bridge = addGroup(THREE, set, 'Stone bridge', -.18, BRIDGE_HEIGHT, -1.61);
  mesh(box, mortar, 0, -.27, 0, 2.6, .41, 8.43, bridge);
  for (let j = 0; j < 14; j++) {
    const z = (j - 6.5) * .59;
    for (const side of [-1, 1]) {
      mesh(box, rock[(j + (side + 1)) % 3], side * .59, -.08, z, 1.16, .16, .574, bridge);
      mesh(box, rock[(j + 1) % 3], side * 1.19, .22, z, .25, .44, .58, bridge);
      if (j % 3 === 0) mesh(box, rock[2], side * 1.19, .47, z, .33, .29, .29, bridge);
    }
  }
  for (const z of [-3.1, -.55, 2.1]) {
    mesh(box, rock[0], 0, -1.01, z, 1.82, 1.27, .51, bridge);
    mesh(box, rock[1], 0, -.74, z, 2.19, .29, .69, bridge);
  }

  const castle = addGroup(THREE, set, 'Giant’s castle', 0, BRIDGE_HEIGHT, -7.85);
  castle.scale.set(1.4, 1.28, 1);
  mesh(box, rock[1], 0, 1.66, 0, 6.42, 3.32, 4.02, castle);
  mesh(box, rock[0], 0, 3.45, 0, 6.57, .21, 4.18, castle);
  mesh(box, rock[2], 0, 3.22, 0, 6.54, .17, 4.14, castle);
  for (let i = -4; i <= 4; i++) {
    for (const side of [-1, 1]) mesh(box, rock[2], i * .66, 3.72, side * 1.96, .35, .41, .35, castle);
  }
  const tower = new THREE.CylinderGeometry(.68, .82, 1, 10);
  const cone = new THREE.ConeGeometry(.93, 1, 10);
  for (const [x, z, h] of [[-3.04, 1.64, 4.03], [3.04, 1.64, 4.11], [-2.81, -1.56, 4.54], [2.81, -1.56, 4.54], [0, -.82, 5.67]]) {
    const turret = addGroup(THREE, castle, 'Castle turret', x, 0, z);
    mesh(tower, rock[1], 0, h * .5, 0, 1, h, 1, turret);
    mesh(new THREE.CylinderGeometry(.81, .78, .19, 10), rock[2], 0, h - .14, 0, 1, 1, 1, turret);
    mesh(cone, roof, 0, h + .67, 0, 1, 1.46, 1, turret);
    mesh(new THREE.CylinderGeometry(.88, .96, .105, 10), roofShade, 0, h + .02, 0, 1, 1, 1, turret);
    mesh(box, matte(0x556079), 0, h - .91, .716, .167, .51, .037, turret);
    mesh(box, gold, 0, h + 1.41, 0, .033, .38, .039, turret);
    mesh(facet, matte(0xc17f76), .17, h + 1.55, 0, .205, .147, .038, turret).rotation.z = -.18;
  }

  const door = addGroup(THREE, scene, 'Enormous door', 0, BRIDGE_HEIGHT, CLOUD_GATE_Z);
  door.scale.set(1.28, 1.24, 1);
  const arch = new THREE.Shape().moveTo(-1.14, 0).lineTo(1.14, 0).lineTo(1.14, 1.88)
    .quadraticCurveTo(1.14, 3, 0, 3.08).quadraticCurveTo(-1.14, 3, -1.14, 1.88).closePath();
  const plank = new THREE.ShapeGeometry(arch, 12);
  mesh(plank, mortar, 0, .02, -.025, 1.2, 1.05, 1, door);
  mesh(plank, matte(0x765849), 0, .035, .005, 1, 1, 1, door);
  for (let i = -3; i <= 3; i++) {
    mesh(box, matte(i % 2 ? 0x977052 : 0x896247), i * .294, 1.13, .019, .277, 2.19, .035, door);
  }
  for (const y of [.48, 1.87]) mesh(box, roofShade, 0, y, .043, 2.27, .104, .06, door);
  mesh(box, mortar, 0, 1.17, .06, .041, 2.33, .066, door);
  const ring = addGroup(THREE, door, 'Giant door knocker', .39, 1.51, .104);
  mesh(new THREE.TorusGeometry(.181, .052, 7, 14), gold, 0, -.14, 0, 1, 1, 1, ring);
  mesh(round, gold, 0, .015, 0, .116, .102, .068, ring);
  const doorTap = reactiveProp('giant-door', door,
    createHitBox(THREE, door, { radius: 1.09, y: 1.48 }), () => sound('skyKnock'),
    (weight, t) => { ring.rotation.x = -.62 * weight * Math.sin(14 * t); }, () => { ring.rotation.x = 0; });

  const banners = [];
  for (const side of [-1, 1]) {
    const flag = addGroup(THREE, castle, 'Hanging castle banner', side * 1.91, 2.95, 2.055);
    mesh(box, matte(side < 0 ? 0xa36b87 : 0xad7872), 0, -.43, .015, .51, .86, .027, flag);
    mesh(facet, gold, 0, -.39, .035, .126, .16, .019, flag);
    mesh(box, gold, 0, .025, .015, .62, .046, .049, flag);
    banners.push(flag);
  }
  return {
    doorTap, rainbow,
    update(time) {
      banners.forEach((flag, i) => { flag.rotation.x = .08 * Math.sin(time * 1.7 + i); });
      flock.forEach(({ bird, wings }, i) => {
        const pair = Math.floor(i / 2);
        const a = time * (.29 + pair * .019) + pair * 1.55 + i % 2 * .21 + .4;
        const radius = 6.9 + pair * .63, depth = 6.2 + pair * .19;
        bird.position.set(Math.cos(a) * radius, 8.45 + pair * .75 + .23 * Math.sin(time * 1.55 + i), -7.55 + Math.sin(a) * depth);
        bird.rotation.y = Math.atan2(-Math.sin(a) * radius, Math.cos(a) * depth);
        const flap = .56 * Math.sin(time * 10.6 + i * .62);
        wings[0].rotation.z = flap;
        wings[1].rotation.z = -flap;
      });
    },
  };
}
