// Direct WebGL rendering (Three.js r179). One output conversion, no composer,
// extra full-screen targets or shader passes. Scenes may opt into a named look.
import { graphicsLimits } from './graphics-quality.js';

export const RENDER_PROFILES = Object.freeze({
  storybook: Object.freeze({ exposure: 1.04, shadowRadius: 1.5 }),
  daylight: Object.freeze({ exposure: 1.0, shadowRadius: 1.5 }),
  interior: Object.freeze({ exposure: 1.10, shadowRadius: 1.5 }),
  night: Object.freeze({ exposure: .94, shadowRadius: 1.5 }),
  legacy: Object.freeze({ exposure: 1.04, shadowRadius: 1 }),
});

export function renderProfile(scene) {
  const key = scene?.userData?.renderProfile;
  return typeof key === 'string' && Object.hasOwn(RENDER_PROFILES, key) ? RENDER_PROFILES[key] : RENDER_PROFILES.storybook;
}

// MSAA is decided at context creation and cannot be toggled by adaptive DPR.
// Retain desktop AA; touch is opt-in only for explicitly high headroom and
// bounded initial drawing-buffer area. Missing device hints default to off.
export function nativeAntialias({ touch = false, nativeRatio = 1, width = 0, height = 0, memory, cores } = {}) {
  if (!touch) return true;
  const ratio = graphicsLimits(true, nativeRatio).max;
  return Number.isFinite(memory) && memory >= 8 && Number.isFinite(cores) && cores >= 8 &&
    Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0 &&
    Math.floor(width * ratio) * Math.floor(height * ratio) <= 1_000_000;
}

export function configureStoryRenderer(THREE, renderer) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = RENDER_PROFILES.storybook.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
}

// Only new scene-owned real-time directional shadows with the default radius.
// Do not change map resolution, caster count, bias, normalBias or authored
// radii. PCF keeps its fixed sampling loop; a slightly wider radius smooths edges.
export function applySceneShadowProfile(scene) {
  const { shadowRadius } = renderProfile(scene);
  scene.traverse(node => {
    if (node.isDirectionalLight && node.castShadow && node.shadow?.radius === 1)
      node.shadow.radius = shadowRadius;
  });
}

// Puzzle / AR share the renderer but not a story's look. Scope exposure to the
// actual render; it is a uniform, not a different tone-mapping shader program.
export function withSceneExposure(renderer, scene, render) {
  const previous = renderer.toneMappingExposure;
  const exposure = renderProfile(scene).exposure;
  if (previous !== exposure) renderer.toneMappingExposure = exposure;
  try { return render(); }
  finally { if (previous !== exposure) renderer.toneMappingExposure = previous; }
}
