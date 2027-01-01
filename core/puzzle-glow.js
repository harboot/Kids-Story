// The silhouettes of a puzzle: one flat, soft shape each, with a glowing edge and nothing
// of the inside showing through. All silhouettes are drawn into one small mask (red: how
// much of it is left, green: the child holds its item), then a single pass over the
// picture fills the shapes and lights their edges. Solid models that stand in front
// (MODEL_LAYER) cut the mask, so a placed item is never painted over.
export const SILHOUETTE_LAYER = 1, MODEL_LAYER = 2;

export function createPuzzleGlow(THREE) {
  const target = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: true, samples: 4 });
  const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
  const quad = new THREE.PlaneGeometry(2, 2), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), stage = new THREE.Scene();
  const material = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { mask: { value: target.texture }, px: { value: new THREE.Vector2(1, 1) }, pulse: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D mask; uniform vec2 px; uniform float pulse; varying vec2 vUv;
      vec2 ring(float radius, float turn) {
        vec2 sum = vec2(0.);
        for (int i = 0; i < 8; i++) {
          float a = (float(i) + turn) * .7853982;
          sum += texture2D(mask, vUv + vec2(cos(a), sin(a)) * radius * px).rg;
        }
        return sum / 8.;
      }
      void main() {
        vec2 center = texture2D(mask, vUv).rg, near = ring(2.5, 0.), wide = ring(8., .5);
        float any = center.r + near.r + wide.r;
        if (any < .004) discard;
        float held = clamp((center.g + near.g + wide.g) / any, 0., 1.);
        float line = clamp(4. * near.r * (1. - near.r), 0., 1.) * max(center.r, near.r);
        float halo = wide.r * (1. - center.r);
        vec3 fill = mix(vec3(.15, .27, .52), vec3(.36, .46, .66), held * pulse);
        vec3 light = mix(vec3(.72, .96, 1.), vec3(1., .88, .45), held);
        float strength = mix(.8, .55 + .6 * pulse, held);
        float glow = clamp(line * strength + halo * strength * .8, 0., 1.);
        gl_FragColor = vec4(mix(fill, light, glow), clamp(max(center.r * .84, glow), 0., 1.));
      }`,
  });
  stage.add(new THREE.Mesh(quad, material));
  const color = new THREE.Color();
  return {
    target,
    /** `scale`: drawing-buffer pixels per CSS pixel, so the glow is equally wide on every screen. */
    resize(width, height, scale = 1) {
      target.setSize(Math.max(1, Math.ceil(width / 2)), Math.max(1, Math.ceil(height / 2)));
      material.uniforms.px.value.set(scale / Math.max(1, width), scale / Math.max(1, height));
    },
    mask(renderer, scene, camera) {
      const before = { target: renderer.getRenderTarget(), alpha: renderer.getClearAlpha(), auto: renderer.autoClear, background: scene.background, layers: camera.layers.mask };
      renderer.getClearColor(color);
      try {
        scene.background = null;
        renderer.setRenderTarget(target); renderer.setClearColor(0x000000, 0); renderer.autoClear = false;
        renderer.clear(true, true, true);
        scene.overrideMaterial = depthOnly; camera.layers.set(MODEL_LAYER); renderer.render(scene, camera);
        scene.overrideMaterial = null; camera.layers.set(SILHOUETTE_LAYER); renderer.render(scene, camera);
      } finally {
        scene.overrideMaterial = null; scene.background = before.background; camera.layers.mask = before.layers;
        renderer.setRenderTarget(before.target); renderer.setClearColor(color, before.alpha); renderer.autoClear = before.auto;
      }
    },
    draw(renderer, pulse) { material.uniforms.pulse.value = pulse; renderer.render(stage, flat); },
    dispose() { target.dispose(); depthOnly.dispose(); quad.dispose(); material.dispose(); },
  };
}
