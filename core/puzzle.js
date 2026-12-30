import { disposeObjectTree } from './scene-loader.js';

// A puzzle owns a scene supplied by the story and uses the story renderer.
export function openPuzzle({ THREE, root, view, config, onClose }) {
  const canvas = view.renderer.domElement;
  const originalParent = canvas.parentNode, originalNext = canvas.nextSibling;
  const oldStyle = canvas.getAttribute('style');
  const overlay = document.createElement('section');
  overlay.setAttribute('aria-label','Puzzle');
  Object.assign(overlay.style,{position:'fixed',inset:'0',zIndex:'10000',touchAction:'none',background:'#123'});
  const panSurface=document.createElement('div');
  panSurface.setAttribute('aria-label','Putar pandangan ke kiri dan kanan');
  Object.assign(panSurface.style,{position:'absolute',inset:'0',touchAction:'none'});
  const panHint=document.createElement('div');
  panHint.textContent='↔'; panHint.hidden=!config.camera.yawLimit;
  Object.assign(panHint.style,{position:'absolute',top:'15px',left:'50%',transform:'translateX(-50%)',background:'#ffffffcc',color:'#174a55',borderRadius:'14px',padding:'2px 16px',font:'bold 24px sans-serif',pointerEvents:'none'});
  const tray = document.createElement('button');
  tray.setAttribute('aria-label','Drag the next object');
  Object.assign(tray.style,{position:'absolute',bottom:'16px',left:'16px',width:'100px',height:'100px',background:'white',border:'3px solid white',borderRadius:'18px',boxShadow:'0 3px 12px #0005',touchAction:'none'});
  const thumbnail=document.createElement('canvas');
  Object.assign(thumbnail.style,{width:'100%',height:'100%',pointerEvents:'none'});
  tray.append(thumbnail);
  const back=document.createElement('button');
  back.textContent='←'; back.setAttribute('aria-label','Back');
  Object.assign(back.style,{position:'absolute',top:'12px',left:'12px',width:'52px',height:'52px',fontSize:'28px',borderRadius:'50%',background:'white',border:'0'});
  const progress=document.createElement('div');
  Object.assign(progress.style,{position:'absolute',bottom:'120px',left:'25px',background:'white',borderRadius:'15px',padding:'4px 12px',font:'bold 18px sans-serif'});
  const replay=document.createElement('button'); replay.textContent='Main Lagi';
  Object.assign(replay.style,{position:'absolute',bottom:'22px',left:'50%',transform:'translateX(-50%)',font:'bold 20px sans-serif',border:'0',borderRadius:'18px',padding:'12px 22px',background:'white'});
  replay.hidden=true;
  let frame=0, observer=null, closed=false, mounted=false, celebration=null;
  let inertStates=[];
  const onPageHide=()=>cleanup(true);
  const scene=config.scene;
  const ownedClones=[];
  let index=0, drag=null, finishedAt=null, items=[], pan=0, panGesture=null;
  let camera;
  function disposeClones() {
    // Clones share geometry and materials with the source scene; only instance buffers are theirs.
    const attached=new Set(); scene?.traverse(n=>{if(n.isInstancedMesh)attached.add(n);});
    for (const clone of ownedClones) clone.traverse(n=>{if(n.isInstancedMesh && !attached.has(n)){attached.add(n);n.dispose();}});
  }
  function cleanup(notify) {
    if(closed)return; closed=true;
    cancelAnimationFrame(frame); observer?.disconnect(); view.cancelObjectPreview(); window.removeEventListener('pagehide',onPageHide);
    celebration?.dispose?.();
    disposeClones();
    try { config.dispose?.(); } finally {
      if(scene) disposeObjectTree(scene);
      if(mounted) {
        originalParent.insertBefore(canvas,originalNext);
        if(oldStyle===null) canvas.removeAttribute('style'); else canvas.setAttribute('style',oldStyle);
        overlay.remove();
        for(const [node,wasInert] of inertStates) node.inert=wasInert;
        view.resize(); view.sceneChanged();
      }
      if(notify) onClose?.();
    }
  }
  try {
    if (!scene?.isScene || !Array.isArray(config.pieces) || !config.pieces.length) throw new TypeError('Invalid puzzle configuration');
    for(const piece of config.pieces) if(!piece.object?.isObject3D || !Array.isArray(piece.position) || !Number.isFinite(piece.size) || piece.size<=0) throw new TypeError('Invalid puzzle piece '+piece.id);
    camera=new THREE.PerspectiveCamera(config.camera.fov ?? 45,1,.1,100);
    camera.position.fromArray(config.camera.position); camera.lookAt(...config.camera.target);
    items=config.pieces.map(piece=>{
      const clone=piece.object.clone(true); ownedClones.push(clone); clone.visible=true;
      // Hit areas and hidden effects are not part of the visible object.
      const hidden=[];
      clone.traverse(node=>{
        const materials=[node.material].flat().filter(Boolean);
        if(node!==clone && (!node.visible || (node.isMesh && materials.length && materials.every(m=>m.visible===false)))) hidden.push(node);
      });
      for(const node of hidden) node.removeFromParent();
      clone.position.set(0,0,0); clone.rotation.set(0,0,0); clone.updateMatrixWorld(true);
      const box=new THREE.Box3().setFromObject(clone), size=new THREE.Vector3(),center=new THREE.Vector3();
      box.getSize(size); box.getCenter(center);
      const extent=Math.max(size.x,size.y,size.z);
      if(!Number.isFinite(extent) || extent<=0) throw new Error('Empty puzzle object '+piece.id);
      clone.position.sub(center);
      const model=new THREE.Group(); model.add(clone); model.scale.setScalar(piece.size/extent);
      const outline=model.clone(true); ownedClones.push(outline);
      // Keep a translucent silhouette and outline only the three largest visible parts.
      outline.updateMatrixWorld(true);
      const parts=[];
      outline.traverse(n=>{
        if(!n.isMesh)return;
        const dimensions=new THREE.Box3().setFromObject(n).getSize(new THREE.Vector3()).toArray().sort((a,b)=>b-a);
        parts.push({mesh:n,area:dimensions[0]*dimensions[1]});
      });
      parts.sort((a,b)=>b.area-a.area);
      const outlined=new Set(parts.filter(({mesh})=>!mesh.isInstancedMesh).slice(0,3).map(({mesh})=>mesh));
      for(const {mesh:n} of parts) {
        if(outlined.has(n)) {
          const edges=new THREE.EdgesGeometry(n.geometry,75);
          const line=new THREE.LineSegments(edges,new THREE.LineBasicMaterial({color:config.outlineColor ?? 0xffffff,transparent:true,opacity:.9,depthTest:false}));
          line.renderOrder=20; n.add(line);
        }
        n.material=new THREE.MeshBasicMaterial({color:config.outlineColor ?? 0x135767,transparent:true,opacity:.22,depthTest:false,depthWrite:false});
        n.renderOrder=19;
      }
      const holder=new THREE.Group(); holder.position.fromArray(piece.position); holder.rotation.y=piece.yaw ?? 0;
      holder.add(model,outline); scene.add(holder);
      model.visible=false;
      return {piece,holder,model,outline,baseScale:model.scale.x};
    });
    // The originals are present only to supply the geometry; the background stays intact.
    for(const object of config.hide ?? config.pieces.map(p=>p.object)) object.visible=false;
    Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',visibility:'visible',pointerEvents:'none'});
    mounted=true; overlay.append(canvas,panSurface,panHint,back,tray,progress,replay); root.append(overlay);
    inertStates=Array.from(root.children).filter(node=>node!==overlay).map(node=>[node,node.inert]);
    for(const [node] of inertStates) node.inert=true;
    window.addEventListener('pagehide',onPageHide);
    const resize=()=>{
      const w=overlay.clientWidth,h=overlay.clientHeight,aspect=w/Math.max(h,1);
      camera.aspect=aspect;
      const base=config.camera.fov ?? 45, reference=config.camera.referenceAspect ?? 1.3;
      camera.fov=config.camera.yawLimit ? base : aspect<reference ? THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(base)/2)*reference/aspect)) : base;
      camera.updateProjectionMatrix(); view.renderer.setSize(w,h,false);
    };
    observer=new ResizeObserver(resize); observer.observe(overlay); resize();
    function label() {
      progress.textContent=index+' / '+items.length;
      if(index<items.length) view.requestObjectPreview(items[index].model,thumbnail);
    }
    function reset() {
      index=0; drag=null; finishedAt=null; replay.hidden=true; tray.hidden=false;
      celebration?.dispose?.(); celebration=null;
      for(const item of items) {item.model.visible=false;item.outline.visible=true;item.model.position.set(0,0,0);item.model.scale.setScalar(item.baseScale);}
      label();
    }
    const p3=new THREE.Vector3(), normal=new THREE.Vector3(), plane=new THREE.Plane(), ray=new THREE.Raycaster(), ndc=new THREE.Vector2();
    function dragTo(e) {
      if(!drag || drag.id!==e.pointerId)return;
      const item=items[index],r=canvas.getBoundingClientRect();
      item.holder.getWorldPosition(p3);
      const target=p3.clone().project(camera);
      const x=r.left+(target.x+1)*r.width/2,y=r.top+(1-target.y)*r.height/2;
      drag.near=Math.hypot(e.clientX-x,e.clientY-y)<(item.piece.snapPixels ?? config.snapPixels ?? 75);
      ndc.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
      ray.setFromCamera(ndc,camera); camera.getWorldDirection(normal); plane.setFromNormalAndCoplanarPoint(normal,p3);
      const point=ray.ray.intersectPlane(plane,new THREE.Vector3());
      if(point) item.model.position.copy(drag.near ? new THREE.Vector3() : item.holder.worldToLocal(point));
      item.outline.traverse(n=>{if(n.isLineSegments)n.material.color.setHex(drag.near?0xffdf42:(config.outlineColor ?? 0xffffff));});
    }
    function applyPan() {
      const position=new THREE.Vector3(...config.camera.position);
      const direction=new THREE.Vector3(...config.camera.target).sub(position);
      direction.applyAxisAngle(new THREE.Vector3(0,1,0),pan);
      camera.position.copy(position);
      camera.lookAt(position.add(direction));
      camera.updateMatrixWorld();
    }
    panSurface.addEventListener('pointerdown',e=>{
      if(!config.camera.yawLimit || drag || panGesture) return;
      e.preventDefault(); panSurface.setPointerCapture(e.pointerId);
      panGesture={id:e.pointerId,x:e.clientX,start:pan};
    });
    panSurface.addEventListener('pointermove',e=>{
      if(!panGesture || panGesture.id!==e.pointerId) return;
      const width=Math.max(canvas.clientWidth,1), limit=config.camera.yawLimit;
      pan=Math.max(-limit,Math.min(limit,panGesture.start-(e.clientX-panGesture.x)*1.6/width));
      applyPan();
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture']) panSurface.addEventListener(type,e=>{if(panGesture?.id===e.pointerId)panGesture=null;});
    tray.addEventListener('pointerdown',e=>{if(index>=items.length||drag)return;e.preventDefault();tray.setPointerCapture(e.pointerId);drag={id:e.pointerId,near:false};items[index].model.visible=true;dragTo(e);});
    tray.addEventListener('pointermove',dragTo);
    function finish(e,accept) {
      if(!drag||drag.id!==e.pointerId)return;
      const item=items[index],placed=accept&&drag.near; drag=null; item.model.position.set(0,0,0);
      item.outline.traverse(n=>{if(n.isLineSegments)n.material.color.setHex(config.outlineColor ?? 0xffffff);});
      if(placed) {item.outline.visible=false;index++;if(index===items.length){tray.hidden=true;finishedAt=performance.now();celebration=config.celebrate?.(scene) ?? null;}}
      else item.model.visible=false;
      label();
    }
    tray.addEventListener('pointerup',e=>finish(e,true));
    tray.addEventListener('pointercancel',e=>finish(e,false));
    tray.addEventListener('lostpointercapture',e=>finish(e,false));
    replay.addEventListener('click',reset); back.addEventListener('click',()=>cleanup(true));
    function animate(now) {
      if(closed)return;
      if(finishedAt!==null) {
        const t=(now-finishedAt)/1000;
        celebration?.update?.(t);
        for(let i=0;i<items.length;i++) {
          const item=items[i],pulse=t<2 ? 1+.13*Math.sin(Math.max(0,t-i*.1)*Math.PI) : 1+.1*Math.sin(t*4);
          item.model.scale.setScalar(item.baseScale*pulse);
        }
        replay.hidden=t<2; progress.textContent=t<2?'✨':'Hebat! 🎉';
      }
      view.render(scene,true,camera); frame=requestAnimationFrame(animate);
    }
    reset();frame=requestAnimationFrame(animate);
    return {close:()=>cleanup(true)};
  } catch(error) {
    cleanup(false);
    throw error;
  }
}
