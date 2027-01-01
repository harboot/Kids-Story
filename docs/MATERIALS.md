# Materials standard

Project adaptation of [threejs-materials](https://github.com/cesartevisual/threejs-skills/blob/main/skills/threejs-materials/SKILL.md), blob 299fb4f3b48356a8d02aa0fa41eab9ab966fa89e (r179).

- Establish an original, cohesive story palette; maintain skin, hair, clothing and landmark continuity across scenes and activity models. Keep faces readable and make metal, wood, cloth and stone visually distinct through restrained roughness, hue and shape.
- Prefer the shared scene-local Lambert matte kit for simple scenery. Use MeshStandardMaterial when roughness/metalness meaningfully affects an important object. Reserve physical layers/transmission for measured need; do not convert all existing materials.
- Compare under neutral and final lighting; adjust lighting first if everything looks dark. Use emissive sparingly for self-lit objects; it does not cast light. Keep global sRGB/ACES conversion once, use existing render profiles rather than per-material gamma workarounds.
- Use opaque by default, alphaTest for coverage when suitable, blended transparency only where truly needed. Test overlapping translucent surfaces, depthWrite, back faces and shadows. Render-order overrides do not fix arbitrary intersections.
- Share immutable material/texture resources with scene-scoped ownership; clone only independently animated/recolored materials. Mutate values rather than constantly rebuilding shader variants; changing material features may require needsUpdate. Dispose via the owning scene and keep coloring/AR materials independent.
- Use [texture rules](TEXTURES.md) for maps. Verify neutral light, sunlight/interior/underwater look, phone-sized faces, transparent overlap and activity compatibility.
