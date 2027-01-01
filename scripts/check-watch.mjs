// Checks a story's Watch mode shots as a phone held upright sees them (docs/WATCH.md),
// without a browser: node scripts/check-watch.mjs <story-id> "Name,Name,…" [aspect] [scene-id]
// For each shot and named object: where it lies in the frame (x and y run -1 to 1;
// beyond that it is cut off; the subtitles cover about y -0.9 to -0.5) and how much of
// it something else hides.
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import { shotPose, shotIndex } from '../core/story-watch.js';
import { adaptStoryFraming } from '../core/story-framing.js';

const [id, list, aspect = '.61', only] = process.argv.slice(2);
if (!id || !list) { console.error('usage: node scripts/check-watch.mjs <story-id> "Name,Name" [aspect] [scene-id]'); process.exit(1); }
const names = list.split(list.includes(';') ? ';' : ','), A = +aspect; // ';' for names with a comma
const story = (await import(`../stories/${id}/index.js`)).default;
const f = story.load().sceneFactories;
const shown=n=>{for(;n;n=n.parent) if(!n.visible) return false; return true};
const under=(n,a)=>{for(;n;n=n.parent) if(n===a) return true; return false};
for (let i = 0; i < f.length; i++) { if (story.scenes[i].kind === 'reading' || (only && story.scenes[i].id !== only)) continue; const s=createSceneLoader(THREE,{services:{audio:{playCue:()=>true}}}).load(f[i],i);
 if (!s.watch) continue;
 s.reset(); s.watch.start(); const {shots,duration}=s.watch; const {framing,distanceScale}=adaptStoryFraming(s.config.framing,A);
 const cam=new THREE.PerspectiveCamera(framing.verticalFov,A,.1,300); const acc={};
 const rc=new THREE.Raycaster();
 for(let fr=1;fr<duration*60;fr++){const t=fr/60; s.watch.update(1/60); s.update(1/60); if(fr%90) continue;
  const k=shotIndex(shots,t); if(t-shots[k].at<3.5) continue;
  const pose=shotPose(shots,t,duration,distanceScale); cam.position.set(...pose.position); cam.lookAt(...pose.target); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); s.scene.updateMatrixWorld(true);
  for(const name of names){
   const obj = s.scene.getObjectByName(name);
   if (!obj || !shown(obj)) continue;
   const pts=[]; obj.traverse(n=>{ if(!n.isMesh||!shown(n)||n.material.visible===false||n.isInstancedMesh) return; const p=n.geometry.attributes.position; for(let v=0;v<p.count;v+=Math.max(1,Math.floor(p.count/12))) pts.push(new THREE.Vector3().fromBufferAttribute(p,v).applyMatrix4(n.matrixWorld)) });
   const e=acc[k+' '+name]??={x0:9,x1:-9,y0:9,y1:-9,hid:0,n:0,by:{}};
   for(const p of pts){if(p.clone().applyMatrix4(cam.matrixWorldInverse).z>-.1) continue; /* behind the camera */ const q=p.clone().project(cam); e.x0=Math.min(e.x0,q.x);e.x1=Math.max(e.x1,q.x);e.y0=Math.min(e.y0,q.y);e.y1=Math.max(e.y1,q.y)}
   for(let v=0;v<pts.length;v+=Math.max(1,Math.floor(pts.length/40))){const p=pts[v]; rc.set(cam.position,p.clone().sub(cam.position).normalize()); rc.far=cam.position.distanceTo(p)-.25;
    const hit=rc.intersectObject(s.scene,true).find(h=>!h.object.isLine&&!h.object.isPoints&&shown(h.object)&&h.object.material.visible!==false&&!under(h.object,obj)&&!(h.object.material.transparent&&h.object.material.opacity<.5));
    e.n++; if(hit){e.hid++; let n=hit.object; const nm=[]; for(;n&&n!==s.scene;n=n.parent) nm.push(n.name); const key=nm.filter(Boolean).pop()||hit.object.name; e.by[key]=(e.by[key]??0)+1}}
  }
 }
 console.log('== scene',i+1,story.scenes[i].id,'fov',framing.verticalFov.toFixed(0));
 for(const [k,e] of Object.entries(acc).filter(([,e])=>e.x1>-9)) console.log(('shot '+k).padEnd(30),'x',e.x0.toFixed(2),e.x1.toFixed(2),'y',e.y0.toFixed(2),e.y1.toFixed(2),'hidden',Math.round(100*e.hid/e.n)+'%',Object.entries(e.by).sort((a,b)=>b[1]-a[1]).slice(0,2).join(' '));
}
