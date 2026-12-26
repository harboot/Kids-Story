// Turns things into holograms: see-through, glowing blue copies of their materials. The shared
// materials of the kit are never changed, as other things wear them too.
export function createHologram(THREE, { glow = [.7, 1.5, 2.1], opacity = .6 } = {}) {
  const made = new Map(), light = new THREE.Color().setRGB(...glow), white = new THREE.Color(1, 1, 1);
  const copy = (material, mix) => {
    const key = `${material.uuid}:${mix}`;
    if (!made.has(key)) {
      // Multiplied, so that a part looks the same whether its colour is in the material or in the merged corners.
      const color = white.clone().lerp(light, mix).multiply(material.color);
      made.set(key, new THREE.MeshBasicMaterial({ color, vertexColors: material.vertexColors, side: material.side, transparent: true, opacity }));
    }
    return made.get(key);
  };
  let time = 0;
  return {
    /** `mix` 0..1: how far the colours go toward the glow. */
    apply(object, mix = .6) {
      object.traverse(node => {
        if (!node.isMesh || /hit area/.test(node.name) || node.material.visible === false) return;
        node.material = Array.isArray(node.material) ? node.material.map(one => copy(one, mix)) : copy(node.material, mix);
        node.castShadow = false;
      });
    },
    update(dt) { time += dt; const shimmer = opacity + .06 * Math.sin(time * 7) * Math.sin(time * 2.3); for (const material of made.values()) material.opacity = shimmer; },
    reset() { time = 0; for (const material of made.values()) material.opacity = opacity; },
  };
}
