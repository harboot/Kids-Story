// Draws a film on the canvas with its camera transitions: a soft band of light crosses the picture and the cut
// happens behind it. Both shots keep moving and every frame draws the scene once: a kept, still picture of the
// old shot looked stuck (user, 2027-01-01).
import * as THREE from '../vendor/three.module.min.js';

const vertexShader = 'varying vec2 at;\nvoid main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const fragmentShader = `
uniform float part, way, calm, aspect, heart, veil;
uniform vec3 veilColor;
varying vec2 at;
void main() {
  vec2 c = at - 0.5;
  vec2 wide = vec2(aspect, 1.0);
  float wave = 0.035 * sin(at.y * 9.0 + part * 3.0) + 0.02 * sin(at.x * 14.0 - part * 2.0);
  float across = way < 0.5 ? at.x * 0.8 + at.y * 0.2 : way < 1.5 ? (1.0 - at.x) * 0.8 + at.y * 0.2 : length(c * wide) / length(wide * 0.5);
  // part runs from -1 (nothing) over 0 (the cut, all covered) to 1 (nothing).
  float ahead = (part < 0.0 ? part + 1.0 : part) * 1.6 - 0.3 - across - wave;
  float covered = smoothstep(-0.24, 0.24, ahead);
  float alpha = calm > 0.5 ? 1.0 - abs(part) : part < 0.0 ? covered : 1.0 - covered;
  vec3 color = mix(vec3(1.0, 0.94, 0.80), vec3(0.98, 0.80, 0.84), clamp(at.y + wave * 3.0, 0.0, 1.0));
  vec2 p = c * wide / heart;
  float outside = length(vec2(p.x, p.y + 0.25 - 0.62 * sqrt(abs(p.x) + 0.0001)));
  float shade = max(veil, smoothstep(0.985, 1.015, outside));
  vec3 cloth = mix(vec3(1.0, 0.72, 0.78), veilColor, max(veil, smoothstep(1.04, 1.07, outside)));
  float all = alpha + shade - alpha * shade;
  gl_FragColor = vec4((color * alpha * (1.0 - shade) + cloth * shade) / max(all, 0.001), all);
}`;

export function createScreen(renderer) {
  const flat = new THREE.Camera(), cover = new THREE.Scene();
  const uniforms = { part: { value: 1 }, way: { value: 0 }, calm: { value: 0 }, aspect: { value: 1 }, heart: { value: 9 }, veil: { value: 0 }, veilColor: { value: new THREE.Vector3() } };
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthTest: false, depthWrite: false }));
  sheet.frustumCulled = false;
  cover.add(sheet);
  return {
    draw(film, t, aspect, options = {}) {
      const { cut, veil, color, heart } = film.passage(t, aspect);
      film.show(t, aspect, options);
      renderer.render(film.scene, film.camera);
      if (!cut && !veil && heart > 8) return;
      uniforms.part.value = cut?.part ?? 1;
      uniforms.way.value = cut?.way ?? 0;
      uniforms.calm.value = options.calm ? 1 : 0;
      uniforms.aspect.value = aspect;
      uniforms.heart.value = heart;
      uniforms.veil.value = veil;
      uniforms.veilColor.value.set(...color);
      renderer.autoClear = false;
      renderer.render(cover, flat);
      renderer.autoClear = true;
    },
  };
}
