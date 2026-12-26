import { addGroup } from '../../core/geometry.js';
import { siteUrl } from '../../core/site-url.js';
import { createHitBox } from '../../core/story-scene.js';

// Scene 5's Earth, the same one as in "Exploring Different Jobs" scene 10 (user, 2026-12-26; our
// own copy, as stories share only core/): real continents, ice and mountains (earth-day.webp), a
// glittering sea, drifting clouds and city lights (earth-info.webp) and a blue rim of air.
// Both pictures are baked from Natural Earth (public domain).
export const SUN = Object.freeze([.42, .76, .5]);
export const EARTH = Object.freeze({ x: 0, y: -68, z: -24, radius: 60, air: 1.045, facing: -3.53, tilt: -1.3 }); // Indonesia toward the ship

const VERTEX = `varying vec2 vUv; varying vec3 vN; varying vec3 vP;
void main() { vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 world = modelMatrix * vec4(position, 1.); vP = world.xyz; gl_Position = projectionMatrix * viewMatrix * world; }`;
const END = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export const EARTH_SHADERS = Object.freeze({
  globe: [VERTEX, `uniform sampler2D dayMap; uniform sampler2D infoMap; uniform vec3 sun; uniform float ready, drift, glow; varying vec2 vUv; varying vec3 vN; varying vec3 vP;
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vP); float facing = dot(N, sun), light = smoothstep(-.2, .5, facing);
  vec3 day = mix(vec3(.02, .13, .45), texture2D(dayMap, vUv).rgb, ready), info = texture2D(infoMap, vUv).rgb * ready;
  float cloud = smoothstep(.05, .8, texture2D(infoMap, vUv + vec2(drift, 0.)).b) * ready, shade = smoothstep(.05, .8, texture2D(infoMap, vUv + vec2(drift - .004, .003)).b) * ready;
  float shine = pow(max(dot(reflect(-sun, N), V), 0.), 22.) * info.g * step(0., facing) * (1. - cloud);
  vec3 color = day * (1. - .4 * shade) * (.07 + 1.35 * light) + vec3(1., .86, .6) * shine * .7;
  color = mix(color, vec3(1.) * (.06 + 1.3 * light), cloud * .88);
  color += vec3(1., .72, .28) * max(info.r - .06, 0.) * (1. - .7 * cloud) * (2.4 * (1. - light) + 3.2 * glow);
  color += vec3(.22, .55, 1.) * pow(1. - max(dot(N, V), 0.), 3.) * (.12 + 1.1 * light);
  gl_FragColor = vec4(color, 1.);${END}`],
  air: [VERTEX, `uniform vec3 sun; uniform float edge; varying vec2 vUv; varying vec3 vN; varying vec3 vP;
void main() {
  vec3 N = normalize(vN); float deep = clamp(-dot(N, normalize(cameraPosition - vP)) / edge, 0., 1.);
  gl_FragColor = vec4(vec3(.3, .66, 1.), deep * deep * (.15 + .85 * smoothstep(-.35, .45, dot(N, sun))));${END}`],
});

export function createEarth(THREE, scene, { x, y, z, radius, air: rim, facing, tilt } = EARTH) {
  const root = addGroup(THREE, scene, 'Earth', x, y, z), body = addGroup(THREE, root, 'Earth body'), sun = new THREE.Vector3(...SUN).normalize();
  body.rotation.x = tilt;
  const uniforms = { dayMap: { value: null }, infoMap: { value: null }, sun: { value: sun }, ready: { value: 0 }, drift: { value: 0 }, glow: { value: 0 } };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: EARTH_SHADERS.globe[0], fragmentShader: EARTH_SHADERS.globe[1] });
  const globe = new THREE.Mesh(new THREE.SphereGeometry(radius, 96, 64), material); globe.name = 'Globe'; body.add(globe);
  const air = new THREE.Mesh(new THREE.SphereGeometry(radius * rim, 80, 52), new THREE.ShaderMaterial({ uniforms: { sun: { value: sun }, edge: { value: Math.sqrt(1 - rim ** -2) } }, vertexShader: EARTH_SHADERS.air[0], fragmentShader: EARTH_SHADERS.air[1], side: THREE.BackSide, transparent: true, depthWrite: false }));
  air.name = 'Earth air'; root.add(air);

  // A plain blue ball until both pictures are in (and in tests, which have no document).
  let waiting = 2, wanted = 0, time = 0;
  if (typeof document !== 'undefined') for (const [key, file, color] of [['dayMap', 'earth-day.webp', true], ['infoMap', 'earth-info.webp', false]]) {
    // Also kept on the material itself, so the scene loader disposes the picture with the scene.
    const texture = material[key] = new THREE.TextureLoader().load(siteUrl('./stories/armstrong/' + file), () => { waiting -= 1; if (!waiting) wanted = 1; });
    texture.wrapS = THREE.RepeatWrapping; texture.anisotropy = 4; if (color) texture.colorSpace = THREE.SRGBColorSpace;
    uniforms[key].value = texture;
  }
  const turn = () => { body.rotation.y = facing + time * .018; uniforms.drift.value = -time * .0012; };
  turn();
  return {
    root, hit: createHitBox(THREE, root, { y: radius > 20 ? radius - 6 : 0, radius: radius > 20 ? 8 : radius, name: 'Earth hit area' }),
    update(dt) { time += dt; turn(); uniforms.ready.value = Math.min(wanted, uniforms.ready.value + dt * 1.5); },
    reset() { time = 0; turn(); },
  };
}
/** The same Earth, small, in the black sky over the Moon; a tap spins it. */
const SKY = Object.freeze({ x: -6, y: 15, z: -60, radius: 4.6, air: 1.09, facing: -3.6, tilt: -.1 });
export function createSkyEarth(THREE, scene, { sound = () => {} } = {}) {
  const earth = createEarth(THREE, scene, SKY);
  let spin = 0;
  return {
    target: { id: 'earth', object: earth.root, hit: earth.hit, onTap() { sound('sparkle'); spin = 3; } },
    update(dt) { spin = Math.max(0, spin - dt); earth.update(dt * (1 + 40 * Math.min(1, spin / 1.5))); },
    reset() { spin = 0; earth.reset(); },
  };
}
