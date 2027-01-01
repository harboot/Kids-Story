// Light and magic (user, 2027-01-01): sunbeams with soft edges, fireflies, fairy dust, sparkles for the steps of the
// dance, petals and the heart. Glowing things are points that add light; nothing remembers the frame before.
import * as THREE from '../../vendor/three.module.min.js';
import { seededRandom } from '../../core/random.js';
import { smooth } from '../../core/story-timeline.js';
import { AIR, chorusTime, dusk, floatAt, heartAt, petalTime } from './dance.js';
import { heartGeometry, petalGeometry } from './model.js';
import { toWorld } from './shots.js';
import { CLAPS, beat } from './song.js';

/** A round soft spot, or one with four rays. */
function glowTexture(rays) {
  const n = 64, data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const a = (x + .5) / n * 2 - 1, b = (y + .5) / n * 2 - 1, r = Math.hypot(a, b), edge = Math.max(0, 1 - r);
    const v = rays ? Math.min(1, edge * .06 / (Math.abs(a) * Math.abs(b) * 6 + .03) * .8 + Math.exp(-r * r * 30)) * smooth(edge * 2) : edge ** 2.2 * .55 + Math.exp(-r * r * 40) * .45;
    data.set([255, 255, 255, Math.round(255 * Math.min(1, v))], (y * n + x) * 4);
  }
  const texture = new THREE.DataTexture(data, n, n);
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
function createGlows(scene, name, count, size, rays) {
  const geometry = new THREE.BufferGeometry(), place = new Float32Array(count * 3), light = new Float32Array(count * 3);
  geometry.setAttribute('position', new THREE.BufferAttribute(place, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('color', new THREE.BufferAttribute(light, 3).setUsage(THREE.DynamicDrawUsage));
  const points = new THREE.Points(geometry, new THREE.PointsMaterial({ size, map: glowTexture(rays), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, sizeAttenuation: true }));
  points.name = name;
  points.frustumCulled = false;
  scene.add(points);
  let used = 0;
  return {
    begin() { used = 0; },
    add([x, y, z], [r, g, b], k) { if (used >= count || k <= .003) return; place.set([x, y, z], used * 3); light.set([r * k, g * k, b * k], used * 3); used++; },
    end() { place.fill(0, used * 3); light.fill(0, used * 3); geometry.setDrawRange(0, used); geometry.attributes.position.needsUpdate = geometry.attributes.color.needsUpdate = true; },
  };
}

const GOLD = [1, .82, .42], ROSE = [1, .5, .68], PEARL = [1, .95, .85];
export function createMagic(scene, stage, creatures) {
  const random = seededRandom(77), between = (a, b) => a + (b - a) * random(), spot = new THREE.Object3D(), tint = new THREE.Color();
  // A beam is a sheet of light, black (nothing) at its edges and foot.
  const sheetOfLight = new THREE.PlaneGeometry(1, 1, 6, 5), fade = [], at = sheetOfLight.attributes.position;
  for (let i = 0; i < at.count; i++) { const k = Math.cos(at.getX(i) * Math.PI) ** 1.6 * smooth((at.getY(i) + .5) * 1.6); fade.push(k, k * .9, k * .66); }
  sheetOfLight.setAttribute('color', new THREE.Float32BufferAttribute(fade, 3));
  const shine = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const beams = [[-3.6, -5.5, 1.9], [-1.4, -7.5, 1.2], [.9, -6.5, 2.3], [3.4, -8, 1.5], [5.2, -6, 1.2]].map(([x, z, w], i) => {
    const mesh = new THREE.Mesh(sheetOfLight, shine);
    mesh.name = `sunbeam ${i + 1}`;
    mesh.scale.set(w, 15, 1);
    stage.add(mesh);
    return { mesh, x, z, i };
  });
  const dust = createGlows(scene, 'glows', 260, .34, false), stars = createGlows(scene, 'sparkles', 420, .2, true);
  const flies = Array.from({ length: 90 }, (_, i) => ({ p: [between(-1, 1) * (i < 45 ? 2.6 : 9), between(.25, i < 45 ? 3 : 2.4), i < 45 ? between(-4.5, .2) : between(-9, 9)], a: between(0, 6.3), v: between(.25, .6), near: i < 45 }));
  const air = Array.from({ length: 70 }, () => ({ p: [between(-2.6, 2.6), between(.2, 3.8), between(-4, 2)], a: between(0, 6.3), v: between(.15, .4) }));
  const bits = Array.from({ length: 64 }, () => ({ a: between(0, 6.3), up: between(-.5, 1), out: between(.45, 1), s: between(.6, 1) }));

  const thrown = Array.from({ length: 44 }, () => ({ a: between(0, 6.3), out: between(.5, 1.9), up: between(1.2, 3), turn: between(-4, 4), s: between(.07, .13) }));
  const petals = new THREE.InstancedMesh(petalGeometry(), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, flatShading: true }), thrown.length);
  thrown.forEach((_, i) => petals.setColorAt(i, tint.set([0xffd9e0, 0xf7a9c0, 0xfff3ee][i % 3])));
  petals.name = 'petals';
  petals.frustumCulled = false;
  const hearts = new THREE.InstancedMesh(heartGeometry(), new THREE.MeshLambertMaterial({ color: 0xff8aa6, emissive: 0x7a1c3c, flatShading: true }), 10);
  hearts.name = 'small hearts';
  hearts.frustumCulled = false;
  const heart = new THREE.Mesh(hearts.geometry, new THREE.MeshLambertMaterial({ color: 0xff6f8e, emissive: 0x6e1630, flatShading: true }));
  heart.name = 'heart';
  stage.add(petals, hearts, heart);

  return {
    update(t, { shot, of, pose, calm = false }) {
      const world = (x, y, z) => toWorld(shot.spot, x, y, z), night = dusk(t), up = floatAt(t, of), size = calm ? .3 : 1;
      shine.opacity = .2 * (1 - night * .75);
      for (const { mesh, x, z, i } of beams) { mesh.position.set(x, 5.6, z); mesh.rotation.z = -.42 + .03 * Math.sin(t * .4 + i); }
      dust.begin(); stars.begin();
      // Fireflies blink slowly, more of them as the evening comes.
      flies.forEach(({ p, a, v, near }, i) => {
        const q = [p[0] + Math.sin(t * v + a) * .5, p[1] + Math.sin(t * v * 1.4 + a * 2) * .25, p[2] + Math.cos(t * v + a) * .4];
        dust.add(near ? world(q[0], q[1] + up, q[2]) : q, i % 4 ? [1, .9, .4] : [.7, 1, .5], Math.max(0, Math.sin(t * (.9 + v) + a * 3)) ** 2 * (.5 + .5 * night) * (i % 3 && !night ? .7 : 1));
      });
      air.forEach(({ p, a, v }) => stars.add(world(p[0] + Math.sin(t * v + a) * .5, up + p[1] + Math.sin(t * v * .8 + a * 2) * .3, p[2] + Math.cos(t * v + a) * .4), PEARL, .28 * Math.sin(t * 1.1 + a) ** 2));
      // Each fairy shines and leaves a trail that sinks and goes out.
      creatures.fairies.forEach(({ color }, i) => {
        dust.add(world(...creatures.flight(i, t, of)), color, .8);
        for (let k = 1; k < 22; k++) {
          const then = Math.max(shot.since, t - k * .05), q = creatures.flight(i, then, of), old = t - then;
          if (then === shot.since && k * .05 > t - shot.since + .05) break;
          stars.add(world(q[0] + Math.sin(k * 5.1) * .05 * k * .2, q[1] - old * old * .35 - .1 + Math.sin(k * 3.7) * .05, q[2]), k % 2 ? color : PEARL, (1 - k / 22) * (.5 + .5 * Math.sin(t * 9 + k * 2)));
        }
      });
      const burst = (age, [x, y, z], far, life, color, amount = 24) => {
        if (age <= 0 || age >= life) return;
        const fly = 1 - Math.exp(-age * 5), dim = (1 - age / life) ** 1.3;
        for (let i = 0; i < amount; i++) { const { a, up, out, s } = bits[i]; stars.add(world(x + Math.sin(a) * out * far * fly, y + up * far * fly * .8 - age * age * .5, z + Math.cos(a) * out * far * fly * .5), i % 3 ? color : PEARL, dim * s); }
      };
      const own = chorusTime(t, of);
      if (own !== null) {
        // A ring for "yey".
        burst(own - beat(36), [0, 1.7, .1], 1.7, 1.6, GOLD, 64);
        for (const n of [28, 30, 32]) burst(own - beat(n), [pose.x, .12, .1], .6, .6, GOLD, 14);
        burst(own - beat(40), [.2, 1.1, .8], .9, 1.1, ROSE, 30);
      }
      for (const n of [50, 51, 52, ...CLAPS]) burst(t - beat(n), [0, 1.16, .44], n >= 57 ? .75 : .45, .6, n % 1 ? ROSE : GOLD, 26);
      burst(t - beat(54), [0, 1.3, .1], 1.1, 1, ROSE, 36);
      burst(t - beat(8), [0, 1.4, .1], 1.1, 1.1, GOLD, 36);
      burst(t - beat(1.2), [0, 1.3, .2], .6, 1, GOLD, 24); // the ears appear
      // Light falls from the flower she floats with; it opens and goes in a burst.
      if (pose.parasol > .1) for (let i = 0; i < 46; i++) {
        const { a, out, s } = bits[i], u = ((t * (.25 + .2 * s) + a) % 1 + 1) % 1;
        stars.add(world(pose.x + Math.sin(a * 5) * 1.05 * out, pose.y + 2.85 - u * 2.6, Math.cos(a * 5) * out - .1), i % 3 ? GOLD : ROSE, pose.parasol * Math.sin(Math.PI * u) * .9);
      }
      burst(t - AIR.hide - .35, [0, 1, .5], 1.3, 1.2, ROSE, 64);
      burst(t - AIR.land, [0, .15, .1], .8, .8, GOLD, 24);
      burst(t - AIR.bloom - .4, [.2, 2.6, .1], 1.5, 1.4, ROSE, 64);
      burst(t - AIR.off, [0, .15, .1], .9, .9, GOLD, 30);
      // A ribbon of light winds up round her while she turns.
      const winding = smooth((t - beat(46)) / .6) * (1 - smooth((t - beat(49.3)) / .3));
      if (winding) for (let k = 0; k < 90; k++) {
        const u = k / 90, a = u * 11 - (t - beat(46)) * 6.5;
        stars.add(world(Math.sin(a) * (1.02 - u * .25), .15 + u * 2.7, Math.cos(a) * (1.02 - u * .25)), k % 3 ? GOLD : ROSE, winding * (.45 + .55 * Math.sin(t * 8 + k) ** 2));
      }
      // At the goodbye, lights rise from the grass.
      if (night) for (let i = 0; i < 64; i++) { const { a, out, s } = bits[i], u = ((t * .12 * s + a) % 1 + 1) % 1; dust.add(world(Math.sin(a * 7) * 3 * out, u * 4.2, -1.2 - out * 3 * Math.cos(a) ** 2), i % 2 ? GOLD : [.8, .65, 1], night * Math.sin(Math.PI * u) * .7); }
      dust.end(); stars.end();

      const age = petalTime(t, of);
      petals.visible = own !== null && age > 0 && age < 3.2;
      if (petals.visible) {
        const fly = 1 - Math.exp(-age * 2.6), gone = 1 - smooth((age - 2) / 1.2);
        thrown.forEach(({ a, out, up, turn, s }, i) => {
          spot.position.set(Math.sin(a) * out * fly + Math.sin(age * 2 + a) * .12, Math.max(.05, 1 + up * fly - age * age * .28), Math.cos(a) * out * fly * .8 - .1);
          spot.rotation.set(age * turn + a, a, age * turn * .6);
          spot.scale.setScalar(Math.max(.0001, s * smooth(age / .15) * gone));
          spot.updateMatrix();
          petals.setMatrixAt(i, spot.matrix);
        });
        petals.instanceMatrix.needsUpdate = true;
      }
      const love = heartAt(t, of);
      heart.visible = love.size > .002;
      heart.position.set(pose.x + love.x, love.y, love.z);
      heart.scale.setScalar(Math.max(.001, love.size * 1.5));
      heart.rotation.y = Math.sin(t * 1.6) * .25 * size;
      const rise = own === null ? -1 : own - beat(39);
      hearts.visible = rise > 0;
      if (hearts.visible) {
        for (let i = 0; i < hearts.count; i++) {
          const u = Math.max(0, Math.min(1, (rise - i * .13) / 2.1)), side = i % 2 ? 1 : -1;
          spot.position.set(side * (.62 + .1 * (i % 3) + .1 * Math.sin(rise * 2 + i)), .7 + u * 2, -.15 - .1 * (i % 3));
          spot.rotation.set(0, Math.sin(rise * 2 + i) * .5, side * .15);
          spot.scale.setScalar(Math.max(.0001, .17 * Math.sin(Math.PI * u)));
          spot.updateMatrix();
          hearts.setMatrixAt(i, spot.matrix);
        }
        hearts.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
