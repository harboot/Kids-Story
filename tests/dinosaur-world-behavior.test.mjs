import assert from 'node:assert/strict';
import {test} from 'node:test';
import story from '../stories/dinosaur-world/index.js';
import {buildScene} from './helpers/story-checks.mjs';
import {meadowHeight,jurassicHeight,riverCenter,jurassicRiverCenter} from '../stories/dinosaur-world/environment.js';
import {HERD,EXPLORER} from '../stories/dinosaur-world/triceratops-scene.js';
import {STEGO_HERD,STEGO_EXPLORER} from '../stories/dinosaur-world/stegosaurus-scene.js';

for(const [index,herd,ground,course,explorer] of [[0,HERD,meadowHeight,riverCenter,EXPLORER],[1,STEGO_HERD,jurassicHeight,jurassicRiverCenter,STEGO_EXPLORER]]){
  test(story.scenes[index].id+': autonomous routes, grazing, drinking, standing rest and safe interruption',()=>{
    const {loader,scene}=buildScene(story.load().sceneFactories,index);
    try{
      const b=scene.behavior,home=b.states,visited=home.map(()=>({distance:0,walk:0,eat:0,drink:0,rest:0}));
      const roots=scene.tapTargets.filter(t=>t.id!=='explorer').map(t=>t.object);
      let prev=home,shadowFrames=0,interrupted=false,resumed=false,interruptionPos=null,targetId=home[2].id,pauseFrame=-1;
      const initial=roots.map(r=>[...r.position.toArray(),r.rotation.y]);
      for(let frame=0;frame<60*90;frame++){
        scene.update(1/60);const states=b.states;
        if(scene.scene.userData.liveShadows)shadowFrames++;
        if(!interrupted&&states[2].task==='walk'&&Math.hypot(states[2].x-home[2].x,states[2].z-home[2].z)>.25){
          interruptionPos=[states[2].x,states[2].z];scene.tapTargets.find(t=>t.id===targetId).onTap({});interrupted=true;pauseFrame=frame;
        }
        if(interrupted&&frame-pauseFrame<170){
          assert.ok(Math.hypot(states[2].x-interruptionPos[0],states[2].z-interruptionPos[1])<1e-6,'tap keeps animal stationary during reaction');
        }
        if(interrupted&&frame-pauseFrame>200&&Math.hypot(states[2].x-interruptionPos[0],states[2].z-interruptionPos[1])>.15)resumed=true;
        for(const [i,s] of states.entries()){
          const v=visited[i],scale=herd[i].scale??1;
          v.distance=Math.max(v.distance,Math.hypot(s.x-home[i].x,s.z-home[i].z));
          for(const k of ['walk','eat','drink','rest'])v[k]=Math.max(v[k],s[k]);
          assert.ok(Math.hypot(s.x-prev[i].x,s.z-prev[i].z)<.03,'no instant root movement');
          assert.ok(Math.abs(roots[i].position.y-ground(s.x,s.z))<1e-5,'body follows land');
          assert.ok(ground(s.x,s.z)>-.16,'no travel into the river bed');
          assert.ok(Math.hypot(s.x-explorer[0],s.z-explorer[2])>=3.1*scale+.95-1e-5);
          if(s.drink>.85)assert.ok(Math.abs(s.z-course(s.x))<5.5,'drinks at bank');
          for(let j=0;j<i;j++)assert.ok(Math.hypot(s.x-states[j].x,s.z-states[j].z)>=(scale+(herd[j].scale??1))*2.65-.05,'separate animal territories');
        }
        prev=states;
      }
      assert.ok(interrupted&&resumed);
      assert.equal(visited[0].distance,0,'camera anchor stays still');
      for(let i=1;i<visited.length;i++){
        assert.ok(visited[i].distance>1&&visited[i].walk>.6,'each companion travels');
        assert.ok(visited[i].rest>.8,'each companion rests');
      }
      assert.ok(visited[0].eat>.8&&visited[0].rest>.8);
      assert.ok(visited.some(v=>v.drink>.9),'one animal actually reaches the riverbank');
      assert.ok(shadowFrames>=60*90/2-2&&shadowFrames<=60*90/2+2,'moving shadows refresh every second frame');
      scene.reset();
      assert.deepEqual(roots.map(r=>[...r.position.toArray(),r.rotation.y]),initial);
      assert.deepEqual(b.states,home,'behavior replay restores initial activity and location');
    }finally{loader.unload();}
  });
}
