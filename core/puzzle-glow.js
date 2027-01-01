// The silhouettes of a puzzle: one flat, soft shape each, with an identical, steady
// outline and nothing inside showing through. All silhouettes share one red-channel
// mask (red is the remaining opacity), then a single pass fills and outlines them.
// Holding or hovering an item never changes the target's appearance. Solid models in front
// (MODEL_LAYER) cut the mask, so a placed item is never painted over.
export const SILHOUETTE_LAYER = 1, MODEL_LAYER = 2;

export function createPuzzleGlow(THREE) {
  const target = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: true, samples: 4 });
  const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
  const quad = new THREE.PlaneGeometry(2, 2), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), stage = new THREE.Scene();
  const material = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { mask: { value: target.texture }, px: { value: new THREE.Vector2(1, 1) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D mask; uniform vec2 px; varying vec2 vUv;
      float ring(float radius) {
        float sum = 0.;
        for (int i = 0; i < 8; i++) {
          float a = float(i) * .7853982;
          sum += texture2D(mask, vUv + vec2(cos(a), sin(a)) * radius * px).r;
        }
        return sum / 8.;
      }
      void main() {
        float center = texture2D(mask, vUv).r, near = ring(2.);
        if (center + near < .004) discard;
        float edge = clamp(4. * near * (1. - near), 0., 1.) * max(center, near);
        vec3 fill = vec3(.15, .27, .52), outline = vec3(.72, .96, 1.);
        gl_FragColor = vec4(mix(fill, outline, edge), clamp(max(center * .84, edge), 0., 1.));
      }`,
  });
  stage.add(new THREE.Mesh(quad, material));
  const color = new THREE.Color();
  return {
    target,
    /** `scale`: drawing-buffer pixels per CSS pixel, so the outline is equally wide on every screen. */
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
    draw(renderer) { renderer.render(stage, flat); },
    dispose() { target.dispose(); depthOnly.dispose(); quad.dispose(); material.dispose(); },
  };
}
