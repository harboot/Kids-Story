// Capture only on an explicit shutter tap. The XR compositor's default canvas
// omits camera passthrough, so use its frame-aligned raw camera texture instead.
export function createARPhotoCapture({ THREE, renderer, scene, onResult, onError,
  doc = globalThis.document, maxSize = 1280 }) {
  let pending = false, generation = 0;
  const photoCamera = new THREE.PerspectiveCamera();
  photoCamera.matrixAutoUpdate = false;
  const quadCamera = new THREE.Camera();
  function request() { if (pending) return false; pending = true; return true; }
  function reset() { pending = false; generation++; }
  function capture(frame, referenceSpace) {
    if (!pending) return;
    pending = false;
    const token = generation;
    let target, geometry, material;
    const original = {
      enabled: renderer.xr.enabled, target: renderer.getRenderTarget(),
      autoClear: renderer.autoClear, alpha: renderer.getClearAlpha(),
      color: renderer.getClearColor(new THREE.Color()).clone(),
    };
    try {
      const view = frame?.getViewerPose(referenceSpace)?.views?.[0];
      const camera = view?.camera;
      const texture = camera && renderer.xr.getCameraTexture?.(camera);
      if (!texture || (texture.isExternalTexture && !texture.sourceTexture) || !camera.width || !camera.height) throw new Error('Raw camera access unavailable');
      const ratio = Math.min(1, maxSize / Math.max(camera.width, camera.height));
      const width = Math.max(1, Math.round(camera.width * ratio));
      const height = Math.max(1, Math.round(camera.height * ratio));

      target = new THREE.WebGLRenderTarget(width, height, { depthBuffer: true });
      target.texture.colorSpace = THREE.SRGBColorSpace;
      // The opaque raw camera texture is sampled, not read as an attachment.
      // A full-screen quad writes camera RGB directly; scene rendering then
      // composites the virtual character using the matching XR view projection.
      geometry = new THREE.PlaneGeometry(2, 2);
      material = new THREE.ShaderMaterial({
        uniforms: { image: { value: texture } },
        vertexShader: 'varying vec2 vUV; void main(){ vUV=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
        fragmentShader: 'uniform sampler2D image; varying vec2 vUV; void main(){ gl_FragColor=vec4(texture2D(image,vUV).rgb,1.0); }',
        depthTest: false, depthWrite: false, toneMapped: false,
      });
      const background = new THREE.Scene();
      const quad = new THREE.Mesh(geometry, material);
      quad.frustumCulled = false;
      background.add(quad);
      photoCamera.matrix.fromArray(view.transform.matrix);
      photoCamera.matrixWorldNeedsUpdate = true;
      photoCamera.projectionMatrix.fromArray(view.projectionMatrix);
      photoCamera.projectionMatrixInverse.copy(photoCamera.projectionMatrix).invert();

      renderer.xr.enabled = false;
      renderer.setRenderTarget(target);
      renderer.autoClear = true;
      renderer.setClearAlpha(1);
      renderer.render(background, quadCamera);
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(scene, photoCamera);

      const pixels = new Uint8Array(width * height * 4);
      renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels);
      if (!pixels.some((value, index) => index % 4 === 3 && value > 0)) throw new Error('Camera readback failed');
      // WebGL readbacks are bottom-up, Canvas ImageData is top-down.
      const canvas = doc.createElement('canvas');
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Photo canvas unavailable');
      const image = ctx.createImageData(width, height);
      for (let y = 0; y < height; y++) {
        const start = (height - y - 1) * width * 4;
        image.data.set(pixels.subarray(start, start + width * 4), y * width * 4);
      }
      ctx.putImageData(image, 0, 0);
      canvas.toBlob(blob => {
        if (token !== generation) return;
        if (blob) onResult(blob);
        else onError('Photo encoding failed');
      }, 'image/jpeg', .92);
    } catch (error) {
      if (token === generation) onError(error.message || 'Photo capture unavailable');
    } finally {
      renderer.xr.enabled = original.enabled;
      renderer.setRenderTarget(original.target);
      renderer.autoClear = original.autoClear;
      renderer.setClearColor(original.color, original.alpha);
      target?.dispose(); geometry?.dispose(); material?.dispose();
    }
  }
  return { request, capture, reset };
}
