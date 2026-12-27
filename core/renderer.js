import { onLanguageChange, t } from './i18n.js';
import { withDistanceCulling } from './object-distance.js';
import { createSceneCamera } from './scene-camera.js';
import { createGraphicsQuality } from './graphics-quality.js';
import { prepareSceneShaders } from './scene-preparation.js';

// The renderer copies a centered square from its landscape drawing buffer.
// Fit the visible silhouette to 80% of that square, not the full viewport.
export const OBJECT_PREVIEW_FILL = .80;
export function createObjectPreviewCamera(THREE, model, aspect) {
  const camera = new THREE.OrthographicCamera();
  camera.position.set(.8,.45,2.5);camera.lookAt(0,0,0);
  const inverseRotation=camera.quaternion.clone().invert();
  const bounds=new THREE.Box3(),corner=new THREE.Vector3(),matrix=new THREE.Matrix4();
  const instance=new THREE.Matrix4();
  model.updateWorldMatrix(true,true);
  function include(node,world){
    const positions=node.geometry.attributes.position;
    if(!positions)return;
    // One pass over actual vertices avoids overestimating rotated or rounded
    // geometry (such as the basket's large torus handle).
    for(let i=0;i<positions.count;i++){
      node.getVertexPosition(i,corner).applyMatrix4(world).applyQuaternion(inverseRotation);
      bounds.expandByPoint(corner);
    }
  }
  model.traverseVisible(node=>{
    if(!node.isMesh||!node.geometry)return;
    if(node.isInstancedMesh){
      for(let i=0;i<node.count;i++){
        node.getMatrixAt(i,instance);
        matrix.multiplyMatrices(node.matrixWorld,instance);
        include(node,matrix);
      }
    }else include(node,node.matrixWorld);
  });
  if(bounds.isEmpty())return null;
  const center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
  const half=Math.max(size.x,size.y,.001)/(2*OBJECT_PREVIEW_FILL);
  const distance=Math.max(half,size.z,.1);
  const width=half*Math.max(1,aspect),height=half*Math.max(1,1/aspect);
  camera.left=-width;camera.right=width;camera.top=height;camera.bottom=-height;
  camera.near=.01;camera.far=distance*2+size.z+1;
  camera.position.set(center.x,center.y,bounds.max.z+distance).applyQuaternion(camera.quaternion);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  return camera;
}

export function createView(THREE, { game, canvas, fullscreen, touchDevice, contextLost, contextRestored, onInvalidate = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !touchDevice, powerPreference: 'high-performance' });
  const camera = new THREE.PerspectiveCamera(62, 1, 0.07, 115);
  const distanceStats = {total:0, culled:0};
  const graphics = createGraphicsQuality({ touch: touchDevice, nativeRatio: window.devicePixelRatio || 1 });
  let appliedRatio = null;
  const viewer = new THREE.Vector3();
  let renderPending = true;
  let lost = false;
  let disposed = false;
  let previewRequest = null;
  const sceneCamera=createSceneCamera(camera,{
    size:()=>({width:canvas.clientWidth,height:canvas.clientHeight}),
    onZoomChange(active){if(active)game.dataset.sceneZoom='true';else delete game.dataset.sceneZoom;},
    invalidate,
  });
  const listeners = new AbortController();
  const { signal } = listeners;

  renderer.setClearAlpha(1); // Preserve the opaque Story Mode drawing buffer.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;

  function invalidate() {
    if (lost || disposed) return;
    renderPending = true;
    onInvalidate();
  }

  function renderObjectPreview(){
    const request=previewRequest;previewRequest=null;
    if(!request||!canvas.width||!canvas.height)return;
    const {object,target}=request,ctx=target.getContext('2d');
    if(!ctx)return;
    const preview=new THREE.Scene();preview.background=new THREE.Color(0xf7f2e6);
    const model=object.clone(true);model.position.set(0,0,0);model.visible=true;preview.add(model);
    try {
      const camera=createObjectPreviewCamera(THREE,model,canvas.width/canvas.height);
      if(!camera)return;
      preview.add(new THREE.HemisphereLight(0xfff7e3,0x8da56b,2.3));
      const light=new THREE.DirectionalLight(0xffefcc,2);light.position.set(-3,5,5);preview.add(light);
      renderer.render(preview,camera);
      const side=Math.min(canvas.width,canvas.height);
      target.width=192;target.height=192;
      ctx.drawImage(canvas,(canvas.width-side)/2,(canvas.height-side)/2,side,side,0,0,192,192);
    } finally {
      // Cloned instanced meshes own their instance buffers, not shared geometry/materials.
      model.traverse(node=>{if(node.isInstancedMesh)node.dispose();});
      renderer.renderLists.dispose();
    }
  }

  function resize() {
    if (lost || disposed || renderer.xr.isPresenting) return;
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    graphics.setDevicePixelRatio(window.devicePixelRatio || 1);
    if (appliedRatio !== graphics.pixelRatio) {
      appliedRatio = graphics.pixelRatio;
      renderer.setPixelRatio(appliedRatio);
    }
    renderer.setSize(width, height, false);
    sceneCamera.resize(width,height);
    invalidate();
  }

  const enterFullscreen = game.requestFullscreen || game.webkitRequestFullscreen;
  if (enterFullscreen && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
    const buttons = [fullscreen].flat(); // the story's own, and the coloring page's
    const full = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    const toggle = async () => {
      try {
        if (full()) {
          const exit = document.exitFullscreen || document.webkitExitFullscreen;
          await exit.call(document);
        } else {
          await enterFullscreen.call(game);
        }
      } catch (error) {
        console.warn('Fullscreen is unavailable.', error);
      }
    };
    for (const button of buttons) {
      button.hidden = false;
      button.addEventListener('click', toggle, { signal });
    }
    function syncFullscreen() {
      const label = t(full() ? 'fullscreen.exit' : 'fullscreen.enter');
      for (const button of buttons) {
        button.setAttribute('aria-label', label);
        button.setAttribute('aria-pressed', String(full()));
        button.title = label;
      }
      resize();
    }
    syncFullscreen();
    const unwatch = onLanguageChange(syncFullscreen);
    signal.addEventListener('abort', unwatch, { once: true });
    document.addEventListener('fullscreenchange', syncFullscreen, { signal });
    document.addEventListener('webkitfullscreenchange', syncFullscreen, { signal });
  }

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    if (lost || disposed) return;
    lost = true;
    graphics.resetSamples();
    contextLost?.();
  }, { signal });
  // Three.js listens first and has rebuilt its state here; it uploads geometry, textures
  // and programs again as they are drawn, but forgets the clear alpha.
  canvas.addEventListener('webglcontextrestored', () => {
    if (!lost || disposed) return;
    lost = false;
    appliedRatio = null;
    renderer.setClearAlpha(1);
    renderer.shadowMap.needsUpdate = true;
    resize();
    invalidate();
    contextRestored?.();
  }, { signal });
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  window.addEventListener('resize', resize, { signal });
  resize();

  return {
    camera,
    renderer, resize, // Shared WebXR renderer; the story loop pauses during AR.
    resetGraphicsSamples: graphics.resetSamples,
    prepareScene(scene, topCamera = null) {
      if (lost || disposed) return false;
      return prepareSceneShaders(renderer, scene, topCamera ?? camera);
    },
    sampleGraphics(stamp, eligible) {
      if (lost || disposed || renderer.xr.isPresenting) { graphics.resetSamples(); return; }
      if (graphics.sample(stamp, eligible)) resize();
    },
    requestObjectPreview(object,target){previewRequest={object,target};invalidate();},
    cancelObjectPreview(){previewRequest=null;},
    setSceneFrame: sceneCamera.setFrame,
    get sceneZoomed() { return sceneCamera.zoomed; },
    toggleSceneZoom: sceneCamera.toggleZoom,
    setSceneZoomState: sceneCamera.setZoomState,
    getSceneZoomState: sceneCamera.getZoomState,
    panSceneZoom: sceneCamera.pan,
    resetSceneZoom: sceneCamera.resetZoom,
    capture(scene, target) {
      if (lost || disposed || !scene) return false;
      const ctx=target.getContext('2d');if(!ctx)return false;
      // Copy immediately after rendering, before WebGL discards its drawing buffer.
      renderer.render(scene,camera);
      target.width=canvas.width;target.height=canvas.height;
      ctx.drawImage(canvas,0,0);return true;
    },
    readMetrics() {
      const { render, memory } = renderer.info;
      return { triangles: render.triangles, calls: render.calls, graphicsMode: 'Adaptive', pixelRatio: graphics.pixelRatio, maxPixelRatio: graphics.maxPixelRatio, graphicsStatus: graphics.status,
        geometries: memory.geometries, textures: memory.textures, far: camera.far,
        distanceTotal: distanceStats.total, distanceCulled: distanceStats.culled };
    },
    invalidate,
    sceneChanged() {
      graphics.resetSamples();
      if (lost || disposed) return;
      renderer.renderLists.dispose();
      renderer.shadowMap.needsUpdate = true;
      invalidate();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      previewRequest=null;
      listeners.abort();
      observer.disconnect?.();
      renderer.dispose?.();
    },
    render(scene, playing, topCamera = null) {
      if (lost || disposed || !scene || !(playing || renderPending)) return false;
      renderPending = false;
      renderObjectPreview();
      if (topCamera) {
        const fog = scene.fog;
        scene.fog = null;
        try { renderer.render(scene, topCamera); }
        finally { scene.fog = fog; }
        return true;
      }
      camera.getWorldPosition(viewer);
      if (scene.userData.liveShadows) renderer.shadowMap.needsUpdate = true; // a scene with moving shadow casters
      withDistanceCulling(scene, viewer, () => renderer.render(scene, camera), distanceStats);
      return true;
    },
  };
}

