// Small CPU-only LRU of reusable immutable geometry templates. A template is
// never added to a scene or uploaded to WebGL: every caller gets its own clone,
// so scene disposal, edits and merged meshes cannot corrupt other scenes.
export function createGeometryTemplateCache({ maxEntries = 96, maxBytes = 2 * 1024 * 1024 } = {}) {
  const entries = new Map();
  let bytes = 0;
  const size = geometry => {
    const arrays = new Set(Object.values(geometry.attributes).map(attribute => attribute.array));
    if (geometry.index) arrays.add(geometry.index.array);
    return [...arrays].reduce((total, array) => total + (array?.byteLength ?? 0), 0);
  };
  function get(key, build) {
    const cached = entries.get(key);
    if (cached) {
      entries.delete(key); entries.set(key, cached);
      return cached.geometry.clone();
    }
    const geometry = build();
    const weight = size(geometry);
    if (maxEntries <= 0 || weight > maxBytes || weight <= 0) return geometry;
    while (entries.size >= maxEntries || bytes + weight > maxBytes) {
      const oldest = entries.keys().next().value;
      const entry = entries.get(oldest);
      entries.delete(oldest);
      bytes -= entry.bytes;
    }
    // Retain a separate CPU copy on misses; the fresh geometry belongs to the caller.
    entries.set(key, { geometry: geometry.clone(), bytes: weight });
    bytes += weight;
    return geometry;
  }
  return { get, get entries() { return entries.size; }, get bytes() { return bytes; } };
}
