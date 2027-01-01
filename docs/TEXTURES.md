# Texture standard

Kids-Story-specific adaptation of the texture section of [threejs-materials](https://github.com/cesartevisual/threejs-skills/blob/main/skills/threejs-materials/SKILL.md). The upstream collection has no separate threejs-textures skill.

- Prefer geometry and restrained vertex/material colors where they read clearly. Use procedural textures for larger surfaces or meaningful detail, not tiny decoration visible only at extreme zoom.
- Reuse `paintCanvasTexture` in core/geometry.js for color canvases (sRGB, null when a DOM/canvas is unavailable). Provide a material-color fallback in Node/unsupported browsers; no DOM-only critical scene logic.
- Base-color and emissive maps carry color (sRGB); normal, roughness, metalness and AO are data (NoColorSpace). Check UV mapping, seams, scale, wrapping and orientation at intended camera distance. Do not apply a second color conversion.
- Start with 128–512 px procedural maps, only increase when before/after close-ups justify it. Share immutable maps; estimate GPU bytes (RGBA8 width × height × 4, approximately 4/3 overhead with full mip chain); compressed download size is not GPU memory.
- Use appropriate mipmaps/filtering for distant surfaces. Avoid per-frame canvas redraws, new textures and unbounded caches; animate existing UV offsets/uniforms only when needed. Check portrait/landscape, oblique angles, repeated tiles and offline resources.
