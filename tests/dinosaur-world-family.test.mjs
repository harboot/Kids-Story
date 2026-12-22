import assert from 'node:assert/strict';
import {test} from 'node:test';
import story from '../stories/dinosaur-world/index.js';
import {buildScene} from './helpers/story-checks.mjs';

for(let index=0;index<2;index++){
  test(story.scenes[index].id+': family pairs travel, wait, graze, rest and look toward each other',()=>{
    const {loader,scene}=buildScene(story.load().sceneFactories,index);
    try{
      const b=scene.behavior,home=b.states;
      const names=[...new Set(home.map(s=>s.family).filter(Boolean))];
      assert.equal(names.length,2);
      const pairs=names.map(name=>{
        const members=home.filter(s=>s.family===name);
        assert.equal(members.length,2);
        const leader=members.find(s=>s.leader),young=members.find(s=>!s.leader);
        assert.ok(leader&&young);
        return {leader,young,together:0,eating:0,resting:0,glance:0,wait:0,tapWait:false};
      });
      let tapped=false,pauseFrame=-1,held,independentDrink=false;
      const get=(states,id)=>states.find(s=>s.id===id);
      const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
      for(let frame=0;frame<90*60;frame++){
        scene.update(1/60);
        const states=b.states;
        independentDrink ||= states.some(s=>!s.family&&s.drink>.9);
        for(const p of pairs){
          const l=get(states,p.leader.id),y=get(states,p.young.id);
          assert.ok(distance(l,y)<8,'family remains nearby even if interrupted');
          if(l.walk>.55&&y.walk>.55)p.together++;
          if(l.eat>.85&&y.eat>.85){
            p.eating++;
            assert.ok(distance(l,p.leader)>2&&distance(y,p.young)>2,'both reach the feeding area');
          }
          if(l.rest>.8&&y.rest>.8)p.resting++;
          if(Math.abs(l.social)>.25&&Math.abs(y.social)>.25)p.glance++;
          if(l.task==='waiting'&&y.task==='walk')p.wait++;
          if(p===pairs[0]){
            if(!tapped&&l.task==='waiting'&&y.task==='walk'){
              scene.tapTargets.find(t=>t.id===y.id).onTap({});
              tapped=true;pauseFrame=frame;held={l,y};
            }
            if(tapped&&frame-pauseFrame>0&&frame-pauseFrame<170){
              assert.equal(y.task,'reaction');
              assert.equal(l.task,'waiting','adult waits while younger animal reacts');
              assert.ok(distance(l,held.l)<1e-6&&distance(y,held.y)<1e-6);
              p.tapWait=true;
            }
          }
        }
      }
      assert.ok(tapped&&pairs[0].tapWait);
      assert.ok(independentDrink,'independent river visitor remains active');
      for(const p of pairs){
        assert.ok(p.together>60,'overlapping travelling gait');
        assert.ok(p.eating>120,'shared feeding');
        assert.ok(p.resting>60,'shared resting');
        assert.ok(p.glance>60,'mutual head turns');
        assert.ok(p.wait>0,'arrival wait for companion');
      }
      scene.reset();
      assert.deepEqual(b.states,home);
    }finally{loader.unload();}
  });
}
