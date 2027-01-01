// Draws a film on the canvas with its camera transitions. A cut keeps the last picture of the old shot and takes
// it away behind a soft edge of light; the picture still follows from the second alone, also after a seek.
import * as THREE from '../vendor/three.module.min.js';

const vertexShader = 'varying vec2 at;\nvoid main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const fragmentShader = `
uniform sampler2D before;
uniform float turn, part, way, calm, aspect, heart, veil;
uniform vec3 veilColor;
varying vec2 at;
void main() {
  vec2 c = at - 0.5;
  vec2 wide = vec2(aspect, 1.0);
  gl_FragColor = vec4(texture2D(before, 0.5 + c / (1.0 + 0.09 * part)).rgb, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  float wave = 0.035 * sin(at.y * 9.0 + part * 5.0) + 0.02 * sin(at.x * 14.0 - part * 4.0);
  float across = way < 0.5 ? at.x * 0.8 + at.y * 0.2 : way < 1.5 ? (1.0 - at.x) * 0.8 + at.y * 0.2 : length(c * wide) / length(wide * 0.5);
  float ahead = part * 1.5 - 0.25 - across - wave;
  float gone = calm > 0.5 ? part : smoothstep(-0.18, 0.18, ahead);
  float glint = calm > 0.5 ? 0.0 : exp(-ahead * ahead * 50.0) * sin(3.14159 * part) * 0.7 * turn;
  float alpha = max((1.0 - gone) * turn, glint);
  vec3 color = mix(gl_FragColor.rgb, vec3(1.0, 0.93, 0.74), turn > 0.5 ? glint / max(alpha, 0.001) : 1.0);
  vec2 p = c * wide / heart;
  float outside = length(vec2(p.x, p.y + 0.25 - 0.62 * sqrt(abs(p.x) + 0.0001)));
  float shade = max(veil, smoothstep(0.985, 1.015, outside));
  vec3 cloth = mix(vec3(1.0, 0.72, 0.78), veilColor, max(veil, smoothstep(1.04, 1.07, outside)));
  float all = alpha + shade - alpha * shade;
  gl_FragColor = vec4((color * alpha * (1.0 - shade) + cloth * shade) / max(all, 0.001), all);
}`;

export function createScreen(renderer) {
  const kept = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 }), size = new THREE.Vector2(), flat = new THREE.Camera(), cover = new THREE.Scene();
  const uniforms = { before: { value: kept.texture }, turn: { value: 0 }, part: { value: 0 }, way: { value: 0 }, calm: { value: 0 }, aspect: { value: 1 }, heart: { value: 9 }, veil: { value: 0 }, veilColor: { value: new THREE.Vector3() } };
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthTest: false, depthWrite: false }));
  sheet.frustumCulled = false;
  cover.add(sheet);
  let held = '';
  return {
    /** Forget the kept picture, for example after the graphics were lost. */
    reset() { held = ''; },
    draw(film, t, aspect, options = {}) {
      const { cut, veil, color, heart } = film.passage(t, aspect);
      if (cut) {
        renderer.getDrawingBufferSize(size);
        const key = [cut.at, size.x, size.y, options.calm].join();
        if (key !== held) {
          if (kept.width !== size.x || kept.height !== size.y) kept.setSize(size.x, size.y);
          film.show(cut.at - .001, aspect, options);
          renderer.setRenderTarget(kept);
          renderer.render(film.scene, film.camera);
          renderer.setRenderTarget(null);
          held = key;
        }
      } else held = '';
      film.show(t, aspect, options);
      renderer.render(film.scene, film.camera);
      if (!cut && !veil && heart > 8) return;
      uniforms.turn.value = cut ? 1 : 0;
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
