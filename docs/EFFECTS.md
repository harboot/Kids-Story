# Effects and shaders standard

Project adaptation of [threejs-shaders](https://github.com/cesartevisual/threejs-skills/blob/main/skills/threejs-shaders/SKILL.md), blob 50db2bb304771c34e2bcd64694817fa967c72045 (r179 WebGL).

## Available shared effects

| Module | Current reusable effect |
| --- | --- |
| core/effects/sparkles.js | pooled instanced glints and firework bursts |
| core/effects/splash.js | pooled water droplets |
| core/effects/bubbles.js | pooled rising bubbles |
| core/shadow-clock.js | demand-managed moving shadows and small-caster filtering |
| core/render-profile.js | direct render exposure profiles, ACES/sRGB, PCF |
| core/terrain.js | procedural terrain and colored ground |
| core/object-animation.js | shared procedural object motion; inspect exports before use |

Water surfaces, caustics, wind-driven plants, fog beams, flames and magical effects may already be story-local; search the story and reuse before generalizing. This list does not imply that every effect exists in CORE or is enabled in every story. Bloom, SSAO, DoF and extra full-screen passes are not enabled.

## New or revised effect

- Start with simple geometry, material, instancing or existing pooled effect. Cap particles, lifetime, overdraw and per-frame allocations. Tie effect to the action or environment; stop and reset with the scene. Avoid obstructing faces or captions.
- For a custom WebGL shader, inspect the installed r179 source and existing shader hooks. Use stable materials/uniforms; no shader recompiles per frame. Test constant output, coordinates, texture, then effect; check world/view/local spaces, nonuniform normals, zero division and precision. If onBeforeCompile changes variants, use correct program cache keys.
- For vertex displacement, preserve bounds, picking and compatible depth/distance shadows or disable casting for nonessential effects. Keep output color/tone mapping consistent with CORE. Provide an optional standard-material fallback.
- Test in intended lighting, camera angles, low-resolution/mobile, transparency overlap and reset. No composer, new full-screen targets, WebGPU migration or new dependency without approval and profiling.
