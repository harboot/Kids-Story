import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createInstances, createReaction } from './ambient.js';
import { SUN } from './earth.js';

// The far sky of scene 10, on every side because the camera turns freely: a dome with the
// Milky Way and coloured clouds of gas, stars (some twinkle), the glowing sun, the Moon,
// Mars, Jupiter, Saturn with its rings, Neptune, a comet and drifting rocks.
export const SKY = Object.freeze({ dome: 290, stars: 240, view: 330 }); // `view`: how far the scene's camera sees
/** Each planet: direction from the station, distance, radius, seconds per turn. */
export const PLANETS = Object.freeze({
  moon: Object.freeze({ way: [.32, .2, -.925], far: 130, radius: 9, turn: 190 }),
  saturn: Object.freeze({ way: [-.4, .21, -.89], far: 175, radius: 9, turn: 60 }),
  jupiter: Object.freeze({ way: [.92, .16, .36], far: 190, radius: 19, turn: 70 }),
  mars: Object.freeze({ way: [.28, .34, .9], far: 150, radius: 8, turn: 80 }),
  neptune: Object.freeze({ way: [-.66, -.3, .69], far: 180, radius: 11, turn: 75 }),
});
const VERTEX = `attribute vec3 tint; varying vec3 vTint; varying vec3 vN;
void main() { vTint = tint; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const END = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export const SKY_SHADERS = Object.freeze({
  planet: [VERTEX, `uniform vec3 sun; uniform float glow; varying vec3 vTint; varying vec3 vN;
void main() { gl_FragColor = vec4(vTint * (.1 + .35 * glow + 1.35 * smoothstep(-.25, .6, dot(normalize(vN), sun))), 1.);${END}`],
  // Always turned toward the camera: a white-hot disc, a soft glow and long slow rays.
  sun: [`varying vec2 vAt; void main() { vAt = position.xy * 2.; vec4 middle = modelViewMatrix * vec4(0., 0., 0., 1.); middle.xy += position.xy * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * middle; }`, `uniform float time, glow; varying vec2 vAt;
void main() {
  float r = length(vAt), a = atan(vAt.y, vAt.x), fade = 1. - smoothstep(.55, 1., r), disc = 1. - smoothstep(.15, .175, r);
  float rays = pow(.5 + .5 * sin(a * 9. + time * .15), 4.) + .6 * pow(.5 + .5 * sin(a * 14. - time * .11), 6.);
  float halo = fade * (.055 / (r * r + .06) + rays * (.16 + .3 * glow) * exp(-r * 3.2));
  gl_FragColor = vec4(mix(vec3(1., .62, .22) * halo * (1. + .6 * glow), vec3(2.6, 2.2, 1.5), disc), 1.);${END}`],
});
const bump = (x, y, z) => Math.sin(x * 5.1 + 1.7 * Math.sin(z * 4.3)) + Math.sin(y * 6.3 + 1.4 * Math.sin(x * 5.7)) + Math.sin(z * 5.9 + 1.5 * Math.sin(y * 4.9)) + .5 * Math.sin(x * 13 + z * 11) + .4 * Math.sin(y * 17 - x * 9);
const unit = (i, n) => { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
const near = (x, y, z, [a, b, c]) => { const l = Math.hypot(a, b, c); return (x * a + y * b + z * c) / l; };
const step = (from, to, x) => { const k = Math.max(0, Math.min(1, (x - from) / (to - from))); return k * k * (3 - 2 * k); };

/** The colour of a planet at a unit direction, written into `c`. */
const CRATERS = [[.2, .5, .9, .2], [-.6, .1, .8, .26], [.7, -.3, .6, .17], [-.2, -.6, .75, .22], [.9, .4, -.1, .24], [-.9, .4, -.2, .2], [.1, -.4, -.9, .28], [-.4, .6, -.7, .22], [.5, .85, -.1, .16], [-.75, -.6, .3, .18]];
const paint = {
  moon(c, d, x, y, z) { c.set(0xd9d8dc).lerp(d.set(0x9a9aa8), step(.4, 1.7, bump(x * .6, y * .6, z * .6))); for (const [a, b, e, r] of CRATERS) { const q = Math.acos(Math.min(1, near(x, y, z, [a, b, e]))) / r; if (q < 1.25) c.lerp(d.set(q > .85 ? 0xf6f5f2 : 0x8c8c9c), .6 * (1 - step(1, 1.25, q))); } },
  mars(c, d, x, y, z) { c.set(0xd9683c).lerp(d.set(0x9a4430), step(.2, 1.6, bump(x, y, z))).lerp(d.set(0xf0a060), step(-.4, -1.8, bump(z, x, y)) * .8).lerp(d.set(0xfff4ea), step(.9, .95, Math.abs(y) + .02 * Math.sin(Math.atan2(x, z) * 6))); },
  jupiter(c, d, x, y, z) {
    const a = Math.atan2(x, z), v = y + .018 * Math.sin(a * 7 + y * 30) + .01 * Math.sin(a * 15 - y * 40); c.set(0xf2dcb8).lerp(d.set(0xb8713f), step(.1, .8, Math.sin(v * 17 + .6))).lerp(d.set(0xfff6e6), step(.55, 1, Math.sin(v * 31)) * .5).lerp(d.set(0x9a8a86), step(.72, .95, Math.abs(y)) * .7);
    const spot = Math.hypot((a - .5) / .34, (y + .36) / .13); c.lerp(d.set(0xffead0), .8 * (1 - step(1, 1.35, spot))).lerp(d.set(0xd24a2c), 1 - step(.75, 1.05, spot));
  },
  saturn(c, d, x, y) { c.set(0xf4dca4).lerp(d.set(0xd0a868), step(-.1, .9, Math.sin(y * 15))).lerp(d.set(0xfff2cc), step(.5, 1, Math.sin(y * 26 + 1)) * .6).lerp(d.set(0xb89a70), step(.75, .98, Math.abs(y)) * .6); },
  neptune(c, d, x, y, z) { const a = Math.atan2(x, z); c.set(0x3f74e8).lerp(d.set(0x2a4cc0), step(0, .9, Math.sin(y * 9 + .2 * Math.sin(a * 3)))).lerp(d.set(0xd8ecff), step(.93, 1, Math.sin(y * 16 + .5 * Math.sin(a * 2))) * step(-.2, .6, Math.sin(a * 3 + y * 5)) * .8).lerp(d.set(0x1d3390), 1 - step(.7, 1.1, Math.hypot((a + .4) / .3, (y - .3) / .13))); },
};

export function createSolarSystem(THREE, scene, { sound = () => {} } = {}) {
  const sky = addGroup(THREE, scene, 'Sky'), c = new THREE.Color(), d = new THREE.Color(), matrix = new THREE.Matrix4(), sunWay = new THREE.Vector3(...SUN).normalize();
  const basic = options => new THREE.MeshBasicMaterial({ fog: false, ...options }), add = (geometry, material, name, parent) => { const mesh = new THREE.Mesh(geometry, material); mesh.name = name; parent.add(mesh); return mesh; };
  const colored = (geometry, name, color) => { const at = geometry.attributes.position, out = new Float32Array(at.count * 3); for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), z = at.getZ(i), l = Math.hypot(x, y, z); color(x / l, y / l, z / l, l); c.toArray(out, i * 3); } geometry.setAttribute(name, new THREE.BufferAttribute(out, 3)); return geometry; };

  // The dome: night blue, violet and green gas, and the pale band of the Milky Way.
  const band = [.35, .8, .49], dome = add(colored(new THREE.SphereGeometry(SKY.dome, 72, 48), 'color', (x, y, z) => {
    const off = near(x, y, z, band), n = bump(x * .5, y * .5, z * .5), m = bump(z * 1.1, x * 1.1, y * 1.1);
    c.set(0x0a1138).lerp(d.set(0x4a2470), .75 * step(.3, 2.2, n) * step(.9, .1, Math.abs(off))).lerp(d.set(0x145a78), .6 * step(.5, 2.3, bump(y * .6, z * .6, x * .6))).lerp(d.set(0x8a88c0), .62 * Math.exp(-((off / .15) ** 2)) * (.65 + .2 * m)).lerp(d.set(0x120c30), .5 * Math.exp(-(((off - .02) / .04) ** 2)) * step(-.3, 1, m));
  }), basic({ vertexColors: true, side: THREE.BackSide, depthWrite: false }), 'Sky dome', sky); dome.renderOrder = -2; dome.raycast = () => {};

  // Stars all round, more of them along the Milky Way; sixteen bright ones twinkle.
  const COUNT = 1100, stars = createInstances(THREE, sky, 'Stars', new THREE.OctahedronGeometry(1, 0), basic({ color: 0xffffff }), COUNT), tints = [0xffffff, 0xffe9b0, 0xbfe0ff, 0xffd0dc], l = Math.hypot(...band), [bx, by, bz] = band.map(n => n / l);
  for (let i = 0; i < COUNT; i++) {
    let [x, y, z] = unit(i, i < 600 ? 600 : COUNT); if (i >= 600) { const off = near(x, y, z, band), keep = off * .14 * (1 + Math.sin(i * 4.7)) - off; x += bx * keep; y += by * keep; z += bz * keep; const r = Math.hypot(x, y, z); x /= r; y /= r; z /= r; }
    const s = i < 600 ? .3 + .65 * (Math.sin(i * 7.3) * .5 + .5) ** 3 : .18 + .16 * (i % 3); stars.setMatrixAt(i, matrix.makeScale(s, s, s).setPosition(x * SKY.stars, y * SKY.stars, z * SKY.stars)); stars.setColorAt(i, c.set(tints[i * 7 % 4]));
  }
  const TWINKLE = 16, twinkles = createInstances(THREE, sky, 'Twinkling stars', new THREE.OctahedronGeometry(1, 0), basic({ color: 0xffffff }), TWINKLE * 3);
  for (let i = 0; i < TWINKLE * 3; i++) twinkles.setColorAt(i, c.set(tints[(i / 3 | 0) % 4]));
  const twinkle = time => { for (let i = 0; i < TWINKLE; i++) { const [x, y, z] = unit(i, TWINKLE), k = 1 + .45 * Math.sin(time * (.9 + i % 5 * .23) + i * 2.1), thin = .28; [[3.4, thin, thin], [thin, 3.4, thin], [thin, thin, 3.4]].forEach((size, j) => twinkles.setMatrixAt(i * 3 + j, matrix.makeScale(...size.map(n => n * k)).setPosition(x * 232, y * 232, z * 232))); } twinkles.instanceMatrix.needsUpdate = true; };

  // The sun: one glowing picture that always faces the camera; the Earth and the planets are lit from it.
  const sun = addGroup(THREE, sky, 'Sun', ...sunWay.clone().multiplyScalar(225).toArray()), shine = { time: { value: 0 }, glow: { value: 0 } };
  const flare = add(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: shine, vertexShader: SKY_SHADERS.sun[0], fragmentShader: SKY_SHADERS.sun[1], transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 'Sun glow', sun); flare.scale.setScalar(150); flare.frustumCulled = false; flare.raycast = () => {};

  const taps = { sun: createReaction(() => sound('rainbow')) }, bodies = {};
  for (const [id, { way, far, radius }] of Object.entries(PLANETS)) {
    const w = Math.hypot(...way), planet = addGroup(THREE, sky, `Planet ${id}`, ...way.map(n => n / w * far)), ball = addGroup(THREE, planet, `Turning ${id}`), light = { sun: { value: sunWay }, glow: { value: 0 } };
    add(colored(new THREE.SphereGeometry(radius, 72, 48), 'tint', (x, y, z) => paint[id](c, d, x, y, z)), new THREE.ShaderMaterial({ uniforms: light, vertexShader: SKY_SHADERS.planet[0], fragmentShader: SKY_SHADERS.planet[1] }), `Ball ${id}`, ball);
    planet.rotation.set(.35, 0, id === 'saturn' ? -.42 : -.12); bodies[id] = { planet, ball, light, spin: 0 }; taps[id] = createReaction(() => sound('chime'));
  }
  const rings = add(colored(new THREE.RingGeometry(11.5, 20, 96, 24), 'color', (x, y, z, r) => { c.set(0xe8cc94).lerp(d.set(0x8a7050), step(-.2, .9, Math.sin(r * 4.1))).lerp(d.set(0xfff0cc), step(.4, 1, Math.sin(r * 9.3)) * .6).lerp(d.set(0x14142e), step(.42, .25, Math.abs(r - 17.1))); }).rotateX(-Math.PI / 2), basic({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: .88, depthWrite: false }), 'Saturn rings', bodies.saturn.planet); rings.renderOrder = 1;

  // A comet: its tail always points away from the sun. And big slow rocks, far in front of the station.
  const comet = addGroup(THREE, sky, 'Comet', -58, 92, 96), away = new THREE.Vector3(0, 1, 0); comet.quaternion.setFromUnitVectors(away, sunWay.clone().negate()); add(new THREE.IcosahedronGeometry(1.5, 1), basic({ color: 0xeafcff }), 'Comet head', comet);
  for (const [r, h, opacity, tilt] of [[1.9, 34, .34, 0], [3.6, 46, .14, .06]]) { const tail = add(new THREE.ConeGeometry(r, h, 14, 1, true).rotateX(Math.PI).translate(0, h / 2, 0), basic({ color: 0x9adcff, transparent: true, opacity, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }), 'Comet tail', comet); tail.rotation.z = tilt; }
  const ROCKS = 54, belt = addGroup(THREE, sky, 'Rock belt'), rocks = createInstances(THREE, belt, 'Rocks', new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xa89a94, flatShading: true, fog: false }), ROCKS), turnOf = new THREE.Quaternion(), place = new THREE.Vector3(), size = new THREE.Vector3(), axis = new THREE.Vector3(.4, .8, .45).normalize();
  const tumble = time => { for (let i = 0; i < ROCKS; i++) { const a = -1.5 + 3 * (i + .5) / ROCKS, r = 66 + 9 * Math.sin(i * 5.3), s = .5 + 1.3 * (Math.sin(i * 3.1) * .5 + .5) ** 2; rocks.setMatrixAt(i, matrix.compose(place.set(Math.sin(a) * r, 26 + 10 * a + 6 * Math.sin(i * 8.7), Math.cos(a) * r), turnOf.setFromAxisAngle(axis, i + time * (.1 + i % 4 * .05)), size.set(s * 1.3, s, s * .9))); } rocks.instanceMatrix.needsUpdate = true; };

  const target = (id, object, radius) => ({ id, object, hit: createHitBox(THREE, object, { radius, name: `${object.name} hit area` }), onTap: taps[id].onTap });
  let time = 0;
  const system = {
    targets: [target('sun', sun, 16), ...Object.entries(bodies).map(([id, { planet }]) => target(id, planet, Math.max(12, PLANETS[id].radius * 1.2)))],
    update(dt) {
      time += dt; shine.time.value = time; shine.glow.value = taps.sun.step(dt); twinkle(time); tumble(time); belt.rotation.y = .12 * Math.sin(time * .03);
      for (const [id, one] of Object.entries(bodies)) { const k = taps[id].step(dt); one.spin += dt * (Math.PI * 2 / PLANETS[id].turn + 1.6 * k); one.ball.rotation.y = one.spin; one.light.glow.value = k; one.planet.scale.setScalar(1 + .16 * k); }
    },
    reset() { for (const tap of Object.values(taps)) tap.reset(); time = 0; for (const one of Object.values(bodies)) one.spin = 0; system.update(0); },
  };
  return system;
}
