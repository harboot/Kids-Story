import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// The food pipe (oesophagus) as a long, soft slide. Pipo goes towards -z: the way in from the
// mouth is the wall at +z, the gate to the tummy the wall at -z. Both walls are whole (their
// doorways are painted on them), so nothing ever shows through.
export const TUBE = Object.freeze({ radius: 10.5, centre: 3, back: 17, front: -19 });
export const RINGS = Object.freeze({ count: 8, step: 4.5, from: -18 });
const SPAN = RINGS.count * RINGS.step;
const wrap = v => ((v % SPAN) + SPAN) % SPAN;

export function createSlide(THREE, scene, kit) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Food pipe'), color = new THREE.Color();
  const length = TUBE.back - TUBE.front, mid = (TUBE.back + TUBE.front) / 2;
  // The wall all round, in soft bands.
  const wall = new THREE.CylinderGeometry(TUBE.radius, TUBE.radius, length, 40, 18, true).rotateX(Math.PI / 2).toNonIndexed(), at = wall.attributes.position, colors = [];
  const tints = [0xf08a90, 0xe87c88, 0xf59a98].map(hex => new THREE.Color(hex));
  for (let i = 0; i < at.count; i += 3) { color.copy(tints[Math.floor(chance(i) * 3)]); for (let k = 0; k < 3; k++) colors.push(color.r, color.g, color.b); }
  wall.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(wall, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.BackSide }), 0, TUBE.centre, mid, 1, 1, 1, object).name = 'Pipe wall';
  // The floor is flat and wet: the slide.
  mesh(new THREE.PlaneGeometry(21, length).rotateX(-Math.PI / 2), matte(0xe2707e), 0, -.04, mid, 1, 1, 1, object).name = 'Pipe floor';
  mesh(new THREE.PlaneGeometry(6.4, length).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0xf8949e, specular: 0xffffff, shininess: 60 }), 0, -.02, mid, 1, 1, 1, object).name = 'Slide';
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.35, .35, length, 10).rotateX(Math.PI / 2), matte(0xffb4bc), s * 3.3, 0, mid, 1, 1, 1, object);
  // The two end walls.
  const end = (z, tint, turn, name) => { mesh(new THREE.CircleGeometry(TUBE.radius + .1, 48).rotateY(turn), matte(tint), 0, TUBE.centre, z, 1, 1, 1, object).name = name; };
  end(TUBE.back, 0xd8687a, Math.PI, 'Mouth end'); end(TUBE.front, 0xc85a68, 0, 'Tummy end');
  const arch = (x, y, z, r, tint, rim, turn) => {
    mesh(new THREE.CircleGeometry(r, 30).rotateY(turn), matte(tint), x, y, z, 1, 1, 1, object);
    mesh(new THREE.TorusGeometry(r, .5, 8, 36), matte(rim), x, y, z, 1, 1, 1, object);
  };
  arch(0, 1.9, TUBE.back - .1, 3.4, 0x6a2438, 0xf59a98, Math.PI); // the way from the mouth
  arch(-6.4, 3, TUBE.back - .1, 1.9, 0x4a2a48, 0xb8d8f0, Math.PI); // the windpipe, for air only

  // Soft muscle rings, which slide past and squeeze.
  const rings = createInstances(THREE, object, 'Muscle rings', new THREE.TorusGeometry(TUBE.radius - .25, .55, 8, 44), lambert(THREE, 0xffffff), RINGS.count);
  for (let i = 0; i < RINGS.count; i++) rings.color(i, i % 2 ? 0xd9607a : 0xe66e86);
  // Glints and bubbles on the slide, so that one sees it run.
  const glints = createInstances(THREE, object, 'Slide glints', new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhongMaterial({ color: 0xdff4ff, specular: 0xffffff, shininess: 90, transparent: true, opacity: .85 }), 46);
  const slide = {
    /** How far the pipe has slid by, and where the squeezing wave is (null: none). */
    run: 0, wave: null,
    /** How hard the wave squeezes at z, 0..1. */
    squeezeAt(z) { return slide.wave === null ? 0 : Math.exp(-(((z - slide.wave) / 2.6) ** 2)); },
    update() {
      for (let i = 0; i < RINGS.count; i++) {
        const z = RINGS.from + wrap(i * RINGS.step + slide.run), s = 1 - .13 * slide.squeezeAt(z), fade = Math.min(1, (z - RINGS.from + .2) / 1.5, (RINGS.from + SPAN - z + .2) / 1.5);
        rings.put(i, [0, TUBE.centre, z], [s, s, Math.max(.05, fade)]);
      }
      for (let i = 0; i < 46; i++) {
        const z = RINGS.from + wrap(chance(i) * SPAN + slide.run * 1.15), x = (chance(i + 60) - .5) * 5.8, fade = Math.min(1, (z - RINGS.from) / 2, (RINGS.from + SPAN - z) / 2);
        glints.put(i, [x, .02, z], [.07 + .05 * chance(i + 20), .03, (.25 + .55 * chance(i + 90)) * Math.max(.01, fade)]);
      }
    },
    reset() { slide.run = 0; slide.wave = null; slide.update(); },
  };
  slide.update();
  return slide;
}

/** A wave of saliva under and behind Pipo: `show(amount, time, [x, y, z])`. */
export function createSplash(THREE, scene, { count = 46, name = 'Saliva wave', tint = 0xaee0ff } = {}) {
  const drops = createInstances(THREE, scene, name, new THREE.SphereGeometry(1, 10, 8), new THREE.MeshPhongMaterial({ color: tint, specular: 0xffffff, shininess: 90, transparent: true, opacity: .82 }), count);
  return {
    hide() { drops.mesh.visible = false; },
    show(amount, time, [x, y, z]) {
      drops.mesh.visible = amount > .01;
      for (let i = 0; i < count; i++) {
        const u = (time * .7 + chance(i)) % 1, a = i * 2.39996, r = .4 + 1.5 * Math.sqrt(chance(i + 70));
        drops.put(i, [x + Math.sin(a) * r, Math.max(.05, y * (1 - .5 * r / 1.9) - .2 + .25 * Math.sin(TAU * u)), z + Math.cos(a) * r * .7 + 1.6 * u * chance(i + 5)], Math.max(.0001, amount * (.18 + .3 * chance(i + 30)) * Math.min(1, u * 6, (1 - u) * 6)));
      }
    },
  };
}
