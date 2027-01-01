// Draws a film on the canvas. At a cut the old shot fades into the new one (user, 2027-01-01: only a soft change of
// camera, never an empty page or a picture that stands still), so both are drawn, moving, for that half second.
// The old one is copied from the canvas: a render target would need every material a second time.
import * as THREE from '../vendor/three.module.min.js';

const vertexShader = 'varying vec2 at;\nvoid main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const fragmentShader = `
uniform sampler2D before;
uniform float fade, aspect, heart, veil;
uniform vec3 veilColor;
varying vec2 at;
void main() {
  vec3 color = texture2D(before, at).rgb;
  vec2 p = (at - 0.5) * vec2(aspect, 1.0) / heart;
  float outside = length(vec2(p.x, p.y + 0.25 - 0.62 * sqrt(abs(p.x) + 0.0001)));
  float shade = max(veil, smoothstep(0.985, 1.015, outside));
  vec3 cloth = mix(vec3(1.0, 0.72, 0.78), veilColor, max(veil, smoothstep(1.04, 1.07, outside)));
  float all = fade + shade - fade * shade;
  gl_FragColor = vec4((color * fade * (1.0 - shade) + cloth * shade) / max(all, 0.001), all);
}`;

export function createScreen(renderer) {
  const flat = new THREE.Camera(), cover = new THREE.Scene(), size = new THREE.Vector2();
  let kept = new THREE.FramebufferTexture(1, 1);
  const uniforms = { before: { value: kept }, fade: { value: 0 }, aspect: { value: 1 }, heart: { value: 9 }, veil: { value: 0 }, veilColor: { value: new THREE.Vector3() } };
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthTest: false, depthWrite: false }));
  sheet.frustumCulled = false;
  cover.add(sheet);
  return {
    draw(film, t, aspect, options = {}) {
      const { cut, veil, color, heart } = film.passage(t, aspect);
      if (cut) {
        renderer.getDrawingBufferSize(size);
        if (kept.image.width !== size.x || kept.image.height !== size.y) { kept.dispose(); uniforms.before.value = kept = new THREE.FramebufferTexture(size.x, size.y); }
        film.show(t, aspect, { ...options, shot: cut.from });
        renderer.render(film.scene, film.camera);
        renderer.copyFramebufferToTexture(kept);
      }
      film.show(t, aspect, options);
      renderer.render(film.scene, film.camera);
      if (!cut && !veil && heart > 8) return;
      uniforms.fade.value = cut ? 1 - cut.part : 0;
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
