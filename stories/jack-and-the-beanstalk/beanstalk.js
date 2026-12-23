import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth, span } from '../../core/story-timeline.js';

export const STALK_HEIGHT = 13.7;
export const BEAN_PATCH = Object.freeze({ x: 2.25, z: -1.8 });

export function beanstalkPoint(THREE, y, offset = 0) {
  return new THREE.Vector3(
    .48 * Math.sin(y * .51) + Math.sin(y * 1.8 + offset) * .22,
    y,
    .36 * Math.sin(y * .57) + Math.cos(y * 1.8 + offset) * .22,
  );
}

export function createStalkCloudBank(THREE, scene, kit) {
  const clouds = addGroup(THREE, scene, 'Cloud bank over the beanstalk', BEAN_PATCH.x, STALK_HEIGHT - .36, BEAN_PATCH.z);
  const white = kit.matte(0xfff3e7), shade = kit.matte(0xe5dedf);
  for (const [x, y, z, sx, sy, sz] of [
    [0, .1, 0, 2.5, 1.37, 2.02], [-1.85, -.16, .14, 1.8, .86, 1.35],
    [1.88, -.11, -.15, 1.71, .95, 1.47], [-.67, .61, -.48, 1.41, 1.17, 1.31],
    [1.01, .26, .7, 1.46, .97, 1.29], [-3.03, -.19, .23, 1.27, .61, 1.09],
    [3.01, -.29, .08, 1.13, .55, 1.11], [.31, -.32, -1.07, 1.65, .74, 1.14],
  ]) kit.mesh(kit.round, y < -.2 ? shade : white, x, y, z, sx, sy, sz, clouds);
  return clouds;
}

/** `height`, `leafCount` and `leafGap` give a shorter stalk (in AR); the story uses the defaults. */
export function createBeanstalk(THREE, scene, kit, x, z, { height: stalkHeight = STALK_HEIGHT, leafCount = 11, leafGap = 1.24 } = {}) {
  const object = addGroup(THREE, scene, 'Beanstalk roots', x, 0, z);
  const { mesh, matte, round, box } = kit;
  const stalk = addGroup(THREE, object, 'Growing beanstalk');
  const stem = matte(0x59883c), vine = matte(0x94b655), rib = matte(0xc3d278);
  const soil = mesh(round, matte(0x906343), 0, .008, 0, .87, .12, .66, object);
  soil.name = 'Bean patch';
  const point = (y, offset) => beanstalkPoint(THREE, y, offset);
  for (const [offset, thickness, material] of [[0, .32, stem], [Math.PI, .135, vine]]) {
    const path = new THREE.CatmullRomCurve3(Array.from({ length: 42 }, (_, i) => point(stalkHeight * i / 41, offset)));
    mesh(new THREE.TubeGeometry(path, 72, thickness, 8, false), material, 0, 0, 0, 1, 1, 1, stalk);
  }

  const blade = new THREE.Shape().moveTo(0, 0).quadraticCurveTo(.42, -.46, 1.06, -.35)
    .quadraticCurveTo(1.5, -.27, 1.89, 0).quadraticCurveTo(1.49, .33, 1.01, .43)
    .quadraticCurveTo(.37, .58, 0, 0);
  const leafGeometry = new THREE.ShapeGeometry(blade, 9).rotateX(-Math.PI / 2);
  const greens = [0x77a846, 0x8eb746, 0x679c50, 0xa4bf53].map(color =>
    new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, flatShading: true }));
  const leaves = Array.from({ length: leafCount }, (_, i) => {
    const height = .62 + i * leafGap;
    const p = point(height);
    const anchor = addGroup(THREE, stalk, 'Beanstalk leaf anchor', p.x, p.y, p.z, .45 + i * 2.4);
    const leaf = addGroup(THREE, anchor, 'Beanstalk leaf');
    mesh(leafGeometry, greens[i % greens.length], 0, 0, 0, 1, 1, 1.28, leaf);
    mesh(box, rib, .82, .018, 0, 1.6, .026, .028, leaf);
    for (let j = 1; j < 4; j++) {
      for (const side of [-1, 1]) mesh(box, rib, j * .31 + .12, .017, .117 * side, .31, .019, .019, leaf).rotation.y = -.58 * side;
    }
    if (i % 3 === 1) {
      const tendril = new THREE.CatmullRomCurve3(Array.from({ length: 19 }, (_, j) => {
        const a = j * .31, r = .31 - j * .012;
        return new THREE.Vector3(.68 + r * Math.sin(a), -.07 - r * (1 - Math.cos(a)), .26);
      }));
      mesh(new THREE.TubeGeometry(tendril, 22, .031, 5, false), vine, 0, 0, 0, 1, 1, 1, leaf);
    }
    return { leaf, height, size: 1.05 - i * .025 };
  });

  const cracks = addGroup(THREE, object, 'Cracks in the earth', 0, .146, 0);
  const fissure = matte(0x583a34);
  for (let i = 0; i < 5; i++) {
    const line = addGroup(THREE, cracks, 'Soil fissure', 0, 0, 0, i * 1.28);
    mesh(box, fissure, .28, 0, 0, .56, .018, .034, line);
    mesh(box, fissure, .58, 0, .055, .22, .018, .023, line).rotation.y = -.44;
  }
  const hit = createHitBox(THREE, object, { radius: .82, y: .72 });
  return {
    id: 'beanstalk', object, hit, stalk,
    pose(growth, time, wave = 0) {
      cracks.visible = growth > 0;
      cracks.scale.setScalar(.22 + .78 * smooth(growth * 6));
      stalk.visible = growth > .001;
      stalk.scale.set(.32 + .68 * growth, Math.max(.001, growth), .32 + .68 * growth);
      leaves.forEach(({ leaf, height, size }, i) => {
        const unfold = smooth(span(growth, [height / stalkHeight * .78 - .04, height / stalkHeight * .78 + .14]));
        leaf.visible = unfold > .01;
        leaf.scale.setScalar(Math.max(.001, unfold * size));
        leaf.rotation.x = i % 2 ? -.36 : .39;
        leaf.rotation.z = .32 + Math.sin(time * 2.1 + i * .64) * (.06 + wave * .19);
      });
    },
  };
}

/** What is left of the beanstalk after Mother chops it (scenes 9 and 10). `top` is the fresh cut. */
export function createBeanStump(THREE, parent, { mesh, matte }) {
  const stump = addGroup(THREE, parent, 'Cut beanstalk stump', 0, 0, .19);
  const cut = mesh(new THREE.CylinderGeometry(.33, .415, .53, 10), matte(0x62853e), 0, .265, 0, 1, 1, 1, stump);
  cut.name = 'Stump base';
  const top = addGroup(THREE, stump, 'Fresh cut', 0, .532, 0);
  const grain = new THREE.CircleGeometry(.26, 10).rotateX(-Math.PI / 2);
  mesh(grain, matte(0xe7c785), 0, 0, 0, 1, 1, 1, top);
  for (const r of [.088, .175]) {
    mesh(new THREE.RingGeometry(r, r + .014, 10).rotateX(-Math.PI / 2),
      matte(0xc09965), .012, .002, 0, 1, 1, 1, top);
  }
  return { stump, top };
}
