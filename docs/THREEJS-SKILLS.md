# Three.js skills for Kids-Story

Phase 5 (2027-01-01): the project adopts selected workflows from [cesartevisual/threejs-skills](https://github.com/cesartevisual/threejs-skills), adapted to Kids-Story's existing r179 WebGL architecture, procedural low/medium-poly art and Android-first requirements. This is a project-level standard, not an account-wide skill installation. Do not copy upstream examples or upgrade packages just because a newer API is documented.

| Task | Upstream skill | Required project reference |
| --- | --- | --- |
| Model or optimize geometry | threejs-geometry | [MODELING.md](MODELING.md) |
| Materials and surface appearance | threejs-materials | [MATERIALS.md](MATERIALS.md) |
| Texture mapping and procedural textures | threejs-materials (texture section; no separate upstream threejs-textures) | [TEXTURES.md](TEXTURES.md) |
| Character/object animation and cinematic | threejs-animation | [ANIMATION.md](ANIMATION.md), [WATCH.md](WATCH.md) |
| Lighting and shadow | threejs-lighting | [LIGHTING.md](LIGHTING.md) |
| Shader/material effects | threejs-shaders | [EFFECTS.md](EFFECTS.md) |

Always read [PERFORMANCE.md](PERFORMANCE.md), the story's SCENES.md, and relevant modules before editing. The source blobs are pinned in each adopted document. CORE-only audio, interaction, performance and rendering improvements from Phases 1–4 are recorded in [core/SOURCE.md](../core/SOURCE.md); keep their contracts. Prefer reuse over new engines; no scope expansion into game, testing, debugging or XR skills. Existing story tests and existing XR features still must remain compatible.

For a new story or improvement: inspect existing helpers, identify the smallest applicable standards, establish baseline, implement one scene, verify visual quality and targeted tests, then apply proven patterns elsewhere. Recorded Watch timelines are locked. Phase 5 does not change scene assets or runtime behavior; standards are provisional until the first Little Mermaid pilot is reviewed.
