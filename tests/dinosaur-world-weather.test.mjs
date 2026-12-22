import assert from 'node:assert/strict';
import {test} from 'node:test';
import story from '../stories/dinosaur-world/index.js';
import {buildScene} from './helpers/story-checks.mjs';

for(let index=0;index<2;index++){
  test(story.scenes[index].id+': weather cycles, rain effects, reactions and replay',()=>{
    const {loader,scene}=buildScene(story.load().sceneFactories,index);
    try{
      const world=scene.scene,w=scene.weather,find=name=>world.getObjectByName(name);
      const rain=find('Prehistoric rain streaks'),ripples=find('Rain surface ripples'),sky=find('Prehistoric sky gradient'),flyer=find('Passing pterosaur');
      const sun=world.children.find(o=>o.isDirectionalLight),hemi=world.children.find(o=>o.isHemisphereLight);
      const capture=()=>({weather:{...w},sun:sun.intensity,hemi:hemi.intensity,fog:[world.fog.near,world.fog.far,...world.fog.color.toArray()],sky:Array.from(sky.geometry.attributes.color.array),rain:rain.visible,ripples:ripples.visible,water:find('River water').material.color.toArray()});
      const initial=capture(),anchor=scene.behavior.states[0],events=new Set();
      assert.equal(w.event,'clear');assert.equal(rain.visible,false);assert.equal(ripples.visible,false);
      assert.ok(rain.isLineSegments&&ripples.isLineSegments);
      assert.equal(rain.geometry.attributes.position.count,2200);
      assert.ok(!rain.material.depthWrite&&!ripples.material.depthWrite);
      assert.equal(rain.raycast({},[]),undefined,'rain has no raycast target');
      let wetFrames=0,alertFrames=0,flyoverFrames=0,activeReaction=false,previousRain=null,moves=false,cleared=false,firstStorm=null,firstGust=null,tapFrame=-1,tappedId=null;
      for(let frame=0;frame<60*165;frame++){
        scene.update(1/60);
        events.add(w.event);
        const states=scene.behavior.states;
        assert.equal(states[0].x,anchor.x);assert.equal(states[0].z,anchor.z);
        if(w.event==='gust'&&firstGust===null)firstGust=frame;
        if(w.rain>.85){
          wetFrames++;firstStorm??=frame;
          assert.ok(rain.visible&&ripples.visible);
          assert.ok(sun.intensity<initial.sun*.5&&hemi.intensity<initial.hemi);
          assert.ok(world.fog.far<initial.fog[1]-12);
          if(frame%30===0){
            const arr=Array.from(rain.geometry.attributes.position.array);
            assert.ok(arr.every(Number.isFinite));
            if(previousRain)moves ||= arr.some((v,i)=>v!==previousRain[i]);
            previousRain=arr;
          }
          if(tapFrame<0){
            tappedId=states[2].id;scene.tapTargets.find(t=>t.id===tappedId).onTap({});tapFrame=frame;
          }
        }
        if(tapFrame>=0&&frame-tapFrame===60)activeReaction=states.find(s=>s.id===tappedId).task==='reaction';
        if(w.alert>.5&&states.some(s=>s.weather>.4))alertFrames++;
        if(w.flyover>.8){
          flyoverFrames++;
          assert.ok(Math.hypot(flyer.position.x,flyer.position.z)<20,'existing flyers come closer');
          assert.ok(flyer.position.y>13,'no flight through the ground or main animal');
        }
        if(firstStorm!==null&&w.event==='clear'){
          cleared=true;assert.equal(rain.visible,false);
          assert.equal(sun.intensity,initial.sun);
          assert.deepEqual(Array.from(sky.geometry.attributes.color.array),initial.sky);
        }
      }
      assert.deepEqual([...events].sort(),['clear','cloudy','flyover','gust','shower']);
      assert.ok(wetFrames>120&&alertFrames>60&&flyoverFrames>60&&moves&&cleared&&activeReaction);
      scene.reset();assert.deepEqual(capture(),initial,'replay restores weather, sky and lighting');
      for(let frame=0;frame<=firstGust;frame++)scene.update(1/60);
      assert.equal(w.event,'gust','weather event timing repeats on replay');
    }finally{loader.unload();}
  });
}
