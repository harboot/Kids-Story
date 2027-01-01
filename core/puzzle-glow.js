// The silhouettes use exact, opaque model coverage at the drawing-buffer resolution.
// No glow, expanded edge or background showing through. All silhouettes share one
// red-channel mask (red is the remaining opacity after correct placement).
// Holding or hovering an item never changes the target's appearance. Solid models in front
// (MODEL_LAYER) cut the mask, so a placed item is never painted over.
export const SILHOUETTE_LAYER = 1, MODEL_LAYER = 2;

export function createPuzzleGlow(THREE) {
  const target = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: true, samples: 0 });
  const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
  const quad = new THREE.PlaneGeometry(2, 2), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), stage = new THREE.Scene();
  const material = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    toneMapped: false, uniforms: { mask: { value: target.texture } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D mask; varying vec2 vUv;
      void main() {
        float coverage = texture2D(mask, vUv).r;
        if (coverage <= 0.) discard;
        gl_FragColor = vec4(.12, .24, .38, coverage);
      }`,
  });
  stage.add(new THREE.Mesh(quad, material));
  const color = new THREE.Color();
  return {
    target,
    // Full-size single-sample mask replaces the half-size multisampled/glowing pass.
    resize(width, height) {
      target.setSize(Math.max(1, width), Math.max(1, height));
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
