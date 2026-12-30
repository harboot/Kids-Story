import { disposeObjectTree } from './scene-loader.js';

// The story supplies objects; this controller owns their puzzle-only copies and UI.
export function openPuzzle({ THREE, root, config, onClose }) {
  const overlay = document.createElement('section');
  overlay.setAttribute('aria-label', 'Puzzle');
  Object.assign(overlay.style, { position:'fixed', inset:'0', zIndex:'10000', background:'#69c9d7', touchAction:'none' });
  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, { width:'100%', height:'100%', display:'block', touchAction:'none' });
  const back = document.createElement('button');
  back.textContent = '←'; back.setAttribute('aria-label','Back');
  Object.assign(back.style,{ position:'absolute', top:'12px', left:'12px', fontSize:'28px', borderRadius:'50%', background:'white', border:'0', width:'52px', height:'52px' });
  const tray = document.createElement('button');
  tray.setAttribute('aria-label','Drag the next item');
  Object.assign(tray.style, { position:'absolute', bottom:'16px', left:'16px', width:'100px', height:'100px', background:'white', border:'3px solid #fff', borderRadius:'18px', boxShadow:'0 3px 12px #0005', fontSize:'50px', touchAction:'none' });
  const progress = document.createElement('div');
  Object.assign(progress.style, { position:'absolute', bottom:'120px', left:'25px', background:'white', borderRadius:'15px', padding:'4px 12px', font:'bold 18px sans-serif' });
  const replay = document.createElement('button');
  replay.textContent='Main Lagi';
  Object.assign(replay.style,{ position:'absolute', bottom:'22px', left:'50%', transform:'translateX(-50%)', font:'bold 20px sans-serif', border:'0', borderRadius:'18px', padding:'12px 22px', background:'white' });
  replay.hidden = true;
  overlay.append(canvas,back,tray,progress,replay); root.append(overlay);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene(); scene.background = new THREE.Color(config.background ?? 0x68cbd5);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x477a82, 2));
  const light = new THREE.DirectionalLight(0xffffff, 2); light.position.set(3,8,10); scene.add(light);
  const camera = new THREE.OrthographicCamera(-5,5,4,-4,.1,100); camera.position.set(0,0,20); camera.lookAt(0,0,0);
  const resize = () => {
    const w=overlay.clientWidth,h=overlay.clientHeight,aspect=w/Math.max(h,1);
    const halfHeight=Math.max(4, 5.8/aspect), halfWidth=halfHeight*aspect;
    camera.left=-halfWidth; camera.right=halfWidth; camera.top=halfHeight; camera.bottom=-halfHeight;
    camera.updateProjectionMatrix(); renderer.setSize(w,h,false);
  };
  const observer = new ResizeObserver(resize); observer.observe(overlay); resize();
  // A quiet seabed and sea plants frame the Little Mermaid objects.
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(40, 3), new THREE.MeshLambertMaterial({color:0xd7bc83}));
  sand.position.set(0,-4,-3); scene.add(sand);
  for (let i=0;i<9;i++) {
    const plant=new THREE.Mesh(new THREE.ConeGeometry(.13,.9,6),new THREE.MeshLambertMaterial({color:i%2?0x368d80:0x4ca88c}));
    plant.position.set((i-4)*1.55,-2.9,-2); scene.add(plant);
  }
  const bubbles = new THREE.Group(); scene.add(bubbles); bubbles.visible=false;
  for (let i=0;i<22;i++) {
    const bubble=new THREE.Mesh(new THREE.SphereGeometry(.07+(i%3)*.035,8,6),
      new THREE.MeshBasicMaterial({color:0xe5ffff,transparent:true,opacity:.7}));
    bubble.userData.phase=i*.31; bubbles.add(bubble);
  }
  const items = config.pieces.map((piece,i) => {
    if (!piece.object) throw new Error('Missing puzzle object '+piece.id);
    const model = piece.object.clone(true);
    model.visible=true;
    const wrapper = new THREE.Group(); wrapper.add(model);
    model.position.set(0,0,0);
    model.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(model), size=new THREE.Vector3(), center=new THREE.Vector3();
    box.getSize(size); box.getCenter(center);
    const scale=1.45/Math.max(size.x,size.y,size.z,0.01);
    model.position.sub(center); wrapper.scale.setScalar(scale);
    const holder = new THREE.Group(); holder.add(wrapper);
    holder.position.set((i%5-2)*2.05, i<5?1.35:-1.35, 0); scene.add(holder);
    const outline = wrapper.clone(true);
    outline.traverse(node => { if(node.isMesh) { node.material=new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.8,depthTest:false}); node.renderOrder=20; } });
    holder.add(outline); wrapper.visible=false;
    return { ...piece, holder, model:wrapper, outline, startScale:wrapper.scale.x };
  });
  let index=0, drag=null, finishedAt=null, frame=0, closed=false;
  function reset() {
    index=0; drag=null; finishedAt=null; replay.hidden=true; tray.hidden=false; bubbles.visible=false;
    for(const item of items) { item.model.visible=false; item.outline.visible=true; item.model.position.set(0,0,0); item.model.scale.setScalar(item.startScale); }
    label();
  }
  function label() { tray.textContent=items[index]?.icon ?? ''; progress.textContent=index+' / '+items.length; }
  function screen(point) { const p=point.clone().project(camera); const r=canvas.getBoundingClientRect(); return {x:r.left+(p.x+1)*r.width/2,y:r.top+(1-p.y)*r.height/2}; }
  function dragTo(e) {
    if (!drag || e.pointerId!==drag.id) return;
    const item=items[index], r=canvas.getBoundingClientRect();
    const p=new THREE.Vector3((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2,0).unproject(camera);
    const target=item.holder.position, s=screen(target);
    drag.near=Math.hypot(e.clientX-s.x,e.clientY-s.y)<Math.max(65,Math.min(r.width,r.height)*.13);
    item.model.position.set(drag.near?0:p.x-target.x,drag.near?0:p.y-target.y,1);
    item.outline.traverse(n=>{if(n.material)n.material.color?.setHex(drag.near?0xffe561:0xffffff);});
  }
  tray.addEventListener('pointerdown',e=>{
    if(index>=items.length || drag) return;
    e.preventDefault(); tray.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,near:false}; items[index].model.visible=true; dragTo(e);
  });
  tray.addEventListener('pointermove',dragTo);
  function finish(e, accept) {
    if(!drag || drag.id!==e.pointerId) return;
    const item=items[index], placed=accept && drag.near;
    drag=null; item.model.position.set(0,0,0);
    if(placed) { item.outline.visible=false; index++; if(index===items.length){tray.hidden=true;finishedAt=performance.now();} }
    else item.model.visible=false;
    item.outline.traverse(n=>{if(n.material)n.material.color?.setHex(0xffffff);});
    label();
  }
  tray.addEventListener('pointerup',e=>finish(e,true));
  tray.addEventListener('pointercancel',e=>finish(e,false));
  tray.addEventListener('lostpointercapture',e=>finish(e,false));
  replay.addEventListener('click',reset);
  function close() {
    if(closed)return; closed=true; cancelAnimationFrame(frame); observer.disconnect();
    disposeObjectTree(scene); config.dispose?.(); disposeObjectTree(config.source); renderer.dispose(); overlay.remove(); onClose?.();
  }
  back.addEventListener('click',close);
  function animate(now) {
    if(closed)return;
    if(finishedAt!==null) {
      const t=(now-finishedAt)/1000;
      bubbles.visible=t<2;
      bubbles.children.forEach((bubble,i)=>{ bubble.position.set(Math.sin(i*7.3)*5, -3+((t*2+i*.37)%7), 3); });
      for(let i=0;i<items.length;i++) {
        const item=items[i], pulse=t<2 ? 1+.16*Math.sin(Math.max(0,t-i*.12)*Math.PI)*Math.max(0,1-Math.abs(t-i*.12-0.5)) : 1+.10*Math.sin(t*4);
        item.model.scale.setScalar(item.startScale*pulse);
      }
      replay.hidden=t<2;
      progress.textContent=t<2?'✨':'Hebat! 🎉';
    }
    renderer.render(scene,camera); frame=requestAnimationFrame(animate);
  }
  reset(); frame=requestAnimationFrame(animate);
  return { close };
}
