import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lerp } from './props.js';

// The tummy: a round, warm room with soft folds, filled with a pool of stomach juice. The
// wall is whole, so nothing shows through. The way in (the food pipe) is at +z, the way out
// (to the small intestine) at -z.
export const ROOM = Object.freeze({ radius: 12.5, pool: 12.6 });

const TUMMY = Object.freeze({ name: 'Tummy', liquid: 'Juice', wall: [0xec8274, 0xf29080, 0xf7a08c], deep: 0xf2a642, light: 0xffd070, foam: 0xffe6a8, floor: 0xc87838, fizz: 0xfff6cc });
/** `look` recolours the room and its pool, so that the heart (scene 7) can be built the same way. */
export function createStomach(THREE, scene, kit, look = TUMMY) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, look.name), color = new THREE.Color();

  // The wall, with folds that run from the pool up to the top.
  const dome = new THREE.SphereGeometry(ROOM.radius, 64, 20, 0, TAU, 0, Math.PI * .56).toNonIndexed(), at = dome.attributes.position, colors = [];
  const tints = look.wall.map(hex => new THREE.Color(hex));
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i), z = at.getZ(i), a = Math.atan2(x, z), fold = Math.sin(a * 16 + Math.sin(y * .7) * 1.6), s = 1 - .045 * Math.max(0, fold);
    at.setXYZ(i, x * s, y, z * s); color.copy(tints[fold > .3 ? 2 : fold > -.5 ? 1 : 0]); colors.push(color.r, color.g, color.b);
  }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); dome.computeVertexNormals();
  mesh(dome, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, object).name = `${look.name} wall`;
  mesh(new THREE.CircleGeometry(ROOM.pool, 48).rotateX(-Math.PI / 2), matte(look.floor), 0, -2.6, 0, 1, 1, 1, object).name = `${look.name} floor`;

  // The juice: one living mesh. It sloshes, and `whirl` turns a hollow round the middle.
  const AROUND = 56, OUT = 16, spots = [], paint = [], light = new THREE.Color(look.light), deep = new THREE.Color(look.deep), foam = new THREE.Color(look.foam);
  const spot = (i, j) => { const a = i / AROUND * TAU, r = ROOM.pool * (j / OUT) ** 1.25; return [Math.sin(a) * r, Math.cos(a) * r]; };
  for (let i = 0; i < AROUND; i++) for (let j = 0; j < OUT; j++) for (const face of [[[i, j], [i, j + 1], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i + 1, j]]]) {
    color.copy(deep).lerp(light, chance(i * 31 + j)).lerp(foam, .5 * chance(i * 7 + j * 13) ** 4);
    for (const [a, b] of face) { spots.push(spot(a, b)); paint.push(color.r, color.g, color.b); }
  }
  const flesh = new THREE.BufferGeometry(), places = new THREE.Float32BufferAttribute(new Float32Array(spots.length * 3), 3);
  flesh.setAttribute('position', places); flesh.setAttribute('color', new THREE.Float32BufferAttribute(paint, 3));
  flesh.setAttribute('normal', new THREE.Float32BufferAttribute(spots.flatMap(() => [0, 1, 0]), 3));
  const juice = mesh(flesh, new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, specular: 0x9a8860, shininess: 60 }), 0, 0, 0, 1, 1, 1, object); juice.name = look.liquid; juice.frustumCulled = false;
  const fizz = createInstances(THREE, object, 'Fizz', new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhongMaterial({ color: look.fizz, specular: 0xffffff, shininess: 90 }), 60);
  let time = 0, turn = 0;
  const stomach = {
    /** 0 calm, 1 churning hard. */ churn: 0,
    /** The height of the juice at (x, z), now. */
    at(x, z) {
      const r = Math.hypot(x, z), a = Math.atan2(x, z), rough = .07 + .22 * stomach.churn;
      return rough * Math.sin(x * .8 + time * 1.5) * Math.cos(z * .7 - time * 1.2) * Math.min(1, r / 2.5) + .22 * stomach.churn * Math.sin(a * 3 + r * .9 - turn * 3) * Math.min(1, r / 3);
    },
    update(dt) {
      time += dt; turn += dt * stomach.churn;
      spots.forEach(([x, z], i) => places.setXYZ(i, x, stomach.at(x, z), z)); places.needsUpdate = true;
      for (let i = 0; i < 60; i++) {
        const u = (time * (.25 + .2 * chance(i + 5)) + chance(i)) % 1, r = 1.6 + 8.4 * chance(i + 40), a = i * 2.39996 + turn * (1.6 - r / 12), x = Math.sin(a) * r, z = Math.cos(a) * r;
        fizz.put(i, [x, stomach.at(x, z) + .02 + .1 * u, z], Math.max(.0001, lerp(.05, .2, chance(i + 9)) * (.4 + .6 * stomach.churn) * Math.sin(Math.PI * u)));
      }
    },
    reset() { time = turn = 0; stomach.churn = 0; },
  };
  stomach.update(0);
  return stomach;
}
