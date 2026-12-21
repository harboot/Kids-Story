import assert from 'node:assert/strict';
import {test} from 'node:test';
import story from '../stories/nezha/index.js';
import {plannedScenes} from '../stories/nezha/metadata.js';
import {storyMetadata} from '../stories/catalog.js';
import {PREVIEW_INTRO,PEARL_CINEMATIC,previewGround} from '../stories/nezha/preview-scene.js';
import {buildScene,measureScene,checkMergeSafety,checkCameraClearance,checkScaleAndTempo} from './helpers/story-checks.mjs';
test('Nezha registered in Legends; only playable preview is exposed',()=>{
  assert.equal(storyMetadata.nezha.category,'legends');
  assert.equal(plannedScenes.length,10);
  assert.deepEqual(story.load().sceneFactories.map(x=>x.id),story.scenes.map(x=>x.id));
});
test('Preview builds, responds to taps and resets in budget',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,0);
  assert.deepEqual(scene.tapTargets.map(x=>x.id),['nezha','li-jing','lady-yin','birth-orb']);
  for(let i=0;i<610;i++)scene.update(1/60);
  for(const target of scene.tapTargets){target.onTap({});for(let i=0;i<120;i++)scene.update(1/60);target.onTap({});}
  scene.reset();scene.update(1/60);
  const budget=measureScene(scene.scene);
  assert.ok(budget.meshes<700&&budget.triangles<400000&&budget.lights<=5,JSON.stringify(budget));
  loader.unload();
});
checkMergeSafety(story);
checkCameraClearance('nezha',[{name:'preview',plan:PREVIEW_INTRO,ground:previewGround},{name:'pearl',plan:PEARL_CINEMATIC,ground:previewGround}]);
checkScaleAndTempo(story,{main:'nezha',scenery:/birth-orb/,retap:true});
