import assert from 'node:assert/strict';
import {test} from 'node:test';
import story from '../stories/dinosaur-world/index.js';
import {buildScene} from './helpers/story-checks.mjs';

for(let index=0;index<2;index++)test(story.scenes[index].id+': explorer observes, photographs, writes, points and responds to weather',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,index);
  try{
    const ex=scene.explorer,root=ex.object,find=name=>root.getObjectByName(name);
    const camera=find('Explorer field camera'),book=find('Explorer field notebook'),pencil=find('Explorer pencil'),head=find('head'),arm=find('rightShoulder');
    const initial={state:ex.state,position:root.position.toArray(),yaw:root.rotation.y,book:book.position.toArray(),camera:camera.position.toArray(),pencil:pencil.position.toArray(),head:head.rotation.toArray(),arm:arm.rotation.toArray()};
    const eye=scene.humanView.position.slice(),activities=new Set(),focus=new Set();
    let previousYaw=root.rotation.y,previousArm=arm.rotation.x,photo=false,note=false,point=false,shield=false,sky=false,tapped=false,tapFrame=-1,tapFocus=false;
    for(let f=0;f<60*125;f++){
      scene.update(1/60);
      const state=ex.state;activities.add(state.activity);focus.add(state.focusId);
      assert.deepEqual(root.position.toArray(),initial.position,'safe fixed observation station');
      assert.deepEqual(scene.humanView.position,eye,'fixed camera eye');
      assert.ok(Math.abs(Math.atan2(Math.sin(root.rotation.y-previousYaw),Math.cos(root.rotation.y-previousYaw)))<.02,'smooth turns');
      assert.ok(Math.abs(arm.rotation.x-previousArm)<.15,'smooth gesture blending');
      previousYaw=root.rotation.y;previousArm=arm.rotation.x;
      if(state.photo>.9){photo=true;assert.ok(camera.position.y>1.42&&camera.position.z>.2,'camera raised');}
      if(state.note>.9){note=true;assert.ok(book.position.y>1.13&&pencil.position.z>.2,'notebook and pencil raised');}
      if(state.point>.9)point=true;
      if(state.shield>.9)shield=true;
      if(state.sky>.9&&state.activity==='skywatch'){sky=true;assert.ok(state.focusId==='pterosaur');}
      if(!tapped&&f>60*9&&scene.weather.event==='clear'){
        scene.tapTargets[1].onTap({});tapFrame=f;tapped=true;
      }
      if(tapped&&f-tapFrame===60)tapFocus=state.activity==='point'&&state.focusId===scene.tapTargets[1].id;
    }
    assert.ok(photo&&note&&point&&shield&&sky&&tapFocus);
    assert.ok(focus.size>=4);
    assert.deepEqual([...activities].sort(),['notes','observe','photograph','point','shelter','skywatch']);
    root.visible=false;scene.update(5);assert.equal(root.visible,false,'activity does not reveal explorer during Human View');
    root.visible=true;scene.reset();
    assert.deepEqual({state:ex.state,position:root.position.toArray(),yaw:root.rotation.y,book:book.position.toArray(),camera:camera.position.toArray(),pencil:pencil.position.toArray(),head:head.rotation.toArray(),arm:arm.rotation.toArray()},initial);
  }finally{loader.unload();}
});
