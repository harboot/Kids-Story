const windowMs = 5_000;
const refreshMs = 1_000;

export function isFpsView(url) {
  return url.searchParams.get('view') === 'fps';
}

// Rows of a name and its value, in groups that style.css separates with a line.
function show(label, groups) {
  const make = (tag, className, children) => {
    const node = label.ownerDocument.createElement(tag);
    node.className = className;
    if (typeof children === 'string') node.textContent = children; else node.append(...children);
    return node;
  };
  label.replaceChildren(...groups.map(rows => make('div', 'fps-group',
    rows.map(([name, value]) => make('div', 'fps-row', [make('span', 'fps-name', name), make('span', 'fps-value', value)])))));
}
const WAITING = [[['FPS', '…']]];

export function createFrameMeter(label) {
  let sceneStats = null;
  let lastScene = null;
  const samples = [];
  let active = false;
  let previous = null;
  let refreshAt = 0;

  function reset() {
    samples.length = 0;
    previous = null;
    sceneStats = null;
    lastScene = null;
    if (active) show(label, WAITING);
  }
  return {
    reset,
    setActive(enabled) {
      if (enabled === active) return;
      active = enabled;
      label.hidden = !active;
      reset();
    },
    sample(stamp, readMetrics, scene, targetFPS, preparation) {
      if (!active) return;
      if (scene !== lastScene) {
        lastScene = scene;
        sceneStats = null;
        samples.length = 0;
        previous = null;
        show(label, WAITING);
      }
      if (previous === null) {
        previous = stamp;
        refreshAt = stamp + refreshMs;
        return;
      }
      if (stamp <= previous) return;
      samples.push({ stamp, duration: stamp - previous });
      previous = stamp;
      if (stamp < refreshAt) return;

      const first = samples.findIndex(sample => sample.stamp > stamp - windowMs);
      samples.splice(0, first);
      const durations = samples.map(sample => sample.duration).sort((a, b) => a - b);
      const p95 = durations[Math.ceil(.95 * durations.length) - 1];
      const average = durations.reduce((sum, duration) => sum + duration, 0) / durations.length;
      const groups = [[
        ['FPS', (1_000 / average).toFixed(1)],
        ['Slowest 5%', `${(1_000 / p95).toFixed(1)} (${p95.toFixed(1)} ms)`],
        ...(Number.isFinite(targetFPS) ? [['Target FPS', String(targetFPS)], ['Frame time', `${average.toFixed(1)} ms`]] : []),
      ]];
      if (readMetrics) {
        const metrics = readMetrics();
        if (!sceneStats && scene) {
          let meshes = 0, triangles = 0;
          scene.traverse(object => {
            if (!object.isMesh) return;
            meshes++;
            const geometry = object.geometry;
            const count = geometry?.index?.count ?? geometry?.attributes?.position?.count ?? 0;
            triangles += Math.floor(count / 3) * (object.isInstancedMesh ? object.count : 1);
          });
          sceneStats = { meshes, triangles };
        }
        const fmt = value => Number.isFinite(value) ? value.toLocaleString('en-US') : '—';
        groups.push([
          ['Drawn triangles', fmt(metrics.triangles)],
          ['Draw calls', fmt(metrics.calls)],
        ], [
          ['Scene triangles', fmt(sceneStats?.triangles)],
          ['Scene meshes', fmt(sceneStats?.meshes)],
        ], [
          ['Geometries', fmt(metrics.geometries)],
          ['Textures', fmt(metrics.textures)],
          ['Camera far', fmt(metrics.far)],
          ['Far batches hidden', `${fmt(metrics.distanceCulled)} / ${fmt(metrics.distanceTotal)}`],
          ...(metrics.graphicsMode ? [
            ['Graphics', metrics.graphicsMode],
            ['Pixel ratio', `${metrics.pixelRatio.toFixed(2)} / ${metrics.maxPixelRatio.toFixed(2)}`],
            ['Quality status', metrics.graphicsStatus],
          ] : []),
        ]);
      }
      if (preparation) groups.push([
        ['Scene build', `${preparation.buildMs.toFixed(1)} ms`],
        ['Shader submit', preparation.shaderMs == null ? '—' : `${preparation.shaderMs.toFixed(1)} ms`],
        ['First render', preparation.firstRenderMs == null ? '—' : `${preparation.firstRenderMs.toFixed(1)} ms`],
      ]);
      show(label, groups);
      refreshAt = stamp + refreshMs;
    },
  };
}
