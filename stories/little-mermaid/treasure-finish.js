// Scene 2's optional, scene-owned materials and rounded spoon geometry.
// No environment map, live mirror reflection, or new render pass.
export function createTreasureFinish(THREE) {
  const size = 128, bytes = new Uint8Array(size * size * 4), TAU = Math.PI * 2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size * TAU, v = y / size * TAU;
    const grain = .5 + .5 * Math.sin(8 * v + .52 * Math.sin(u * 3) + .25 * Math.sin(u * 7));
    const fine = .5 + .5 * Math.sin(19 * v + .6 * Math.cos(u * 5));
    const value = Math.round(194 + 32 * grain + 20 * fine);
    const i = (y * size + x) * 4;
    bytes.set([value, value, value, 255], i);
  }
  const map = new THREE.DataTexture(bytes, size, size, THREE.RGBAFormat);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  const woods = new Map(), metals = new Map();
  return {
    wood(color) {
      if (!woods.has(color)) woods.set(color, new THREE.MeshStandardMaterial({ color, map, roughness: .88 }));
      return woods.get(color);
    },
    metal(color, roughness = .48) {
      const key = color + ':' + roughness;
      if (!metals.has(key)) metals.set(key, new THREE.MeshStandardMaterial({ color, roughness, metalness: .24 }));
      return metals.get(key);
    },
  };
}

// A closed lathed bowl with a recessed inner surface, rolled rim and underside.
// Elliptical scaling is applied by the caller. Center and rim retain the old spoon proportions.
export function createSpoonBowl(THREE) {
  const profile = [[0,.034],[.22,.034],[.48,.048],[.72,.075],[.9,.113],[1,.143],[.995,.155],[.95,.155],
    [.89,.139],[.69,.093],[.43,.065],[.2,.055],[0,.055]];
  return new THREE.LatheGeometry(profile.map(([r,y]) => new THREE.Vector2(r,y)), 28);
}
