import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';

/** Swallows that wheel round `center` [x, y, z]; a tap makes them swoop low and wide. One draw call. */
export function createSwallows(THREE, scene, sound, { center, count = 7, radius = 3.4, id = 'swallows' }) {
  const shape = new THREE.BufferGeometry(), b = [], c = [], tri = (pts, tone) => { const t = new THREE.Color(tone); for (const p of pts) { b.push(...p); c.push(t.r, t.g, t.b); } };
  const blue = 0x33507c, pale = 0xfdf1e2, rust = 0xc9644a;
  for (const s of [-1, 1]) { tri([[0, .05, .2], [s * .07, 0, .02], [0, .05, -.18]], blue); tri([[0, -.05, .1], [s * .07, 0, .02], [0, -.02, -.2]], pale); tri([[0, .05, .2], [0, -.05, .12], [s * .06, 0, .05]], rust); tri([[0, .03, .1], [s * .5, .08, -.14], [0, .03, -.08]], blue); tri([[0, .02, -.14], [s * .11, .02, -.44], [s * .02, .02, -.2]], blue); }
  shape.setAttribute('position', new THREE.Float32BufferAttribute(b, 3)); shape.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); shape.computeVertexNormals();
  const flock = new THREE.InstancedMesh(shape, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true }), count), dummy = new THREE.Object3D(); flock.name = 'Swallows'; flock.frustumCulled = false; scene.add(flock);
  let time = 0, age = 9, turn = 0;
  const birds = { low: 0, target: { id, object: flock, hit: createHitBox(THREE, scene, { radius: 1.1, y: 0, name: 'Swallow hit area' }), onTap() { age = 0; sound('bird'); } },
    update(dt) {
      time += dt; age += dt; const k = Math.max(birds.low, hold(age, [0, 2.6], 1)); turn += dt * (.75 + .5 * k);
      for (let i = 0; i < count; i++) { const a = turn + i * 6.283 / count + .3 * Math.sin(i * 5), r = radius * (.8 + .35 * Math.sin(i * 2.3)) * (1 + .15 * k), flap = Math.sin(time * 11 + i * 2) * (.5 + .5 * Math.sin(time * 1.3 + i)); dummy.position.set(center[0] + Math.sin(a) * r, center[1] + .5 * Math.sin(a * 2 + i) - 1.5 * k * (.5 + .5 * Math.sin(a)), center[2] + Math.cos(a) * r * .75); dummy.rotation.set(-.1 * Math.cos(a * 2), a + Math.PI / 2, -.45, 'YXZ'); dummy.scale.set(.85, .85 * (1 + 2.2 * flap), .85); dummy.updateMatrix(); flock.setMatrixAt(i, dummy.matrix); }
      flock.instanceMatrix.needsUpdate = true;
    },
    reset() { time = turn = 0; age = 9; birds.low = 0; } };
  birds.target.hit.position.set(...center);
  return birds;
}
