import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import {createSceneLoader} from '../core/scene-loader.js';
import story from '../stories/dinosaur-world/index.js';

for(let index=0;index<2;index++)test(story.scenes[index].id+': scene soundscape tracks weather, herd and explorer and pauses safely',()=>{
  let active=true,stops=0,played=[];
  const channel={get active(){return active;},play(notes,source){played.push({pitch:notes[0][0],notes,source});return true;},stop(){stops++;}};
  const loader=createSceneLoader(THREE,{services:{audio:{createAmbientChannel:()=>channel,playCue:()=>true}}});
  const scene=loader.load(story.load().sceneFactories[index],index);
  try{
    for(let f=0;f<60*110;f++){scene.update(1/60);scene.ambient.update(1/60,true);}
    const pitches=new Set(played.map(p=>p.pitch));
    for(const pitch of [64,48,91,101,93,80,40,86,79,index?51:43,100])assert.ok(pitches.has(pitch),'missing cue '+pitch);
    assert.ok(played.length<650,'bounded rate of cue creation');
    for(const p of played){
      assert.ok(p.notes.every(([,n])=>n.level>0&&n.level<.15&&n.duration>0&&n.attack<n.duration));
      if(p.source)assert.ok([p.source.x,p.source.z,p.source.eyeY,p.source.range].every(Number.isFinite));
    }
    const before=played.length,s=stops;
    for(let f=0;f<120;f++)scene.ambient.update(1/60,false);
    assert.equal(played.length,before);assert.ok(stops>s,'menu stops active cues');
    scene.ambient.update(1/60,true);assert.ok(played.length>before,'ambient resumes');
    const resumed=played.length;active=false;scene.ambient.update(2,true);assert.equal(played.length,resumed);
    active=true;scene.reset();played=[];scene.ambient.update(1/60,true);assert.equal(played[0].pitch,64);
    const beforeUnload=stops;loader.unload();assert.ok(stops>beforeUnload);
  }finally{loader.unload();}
});
