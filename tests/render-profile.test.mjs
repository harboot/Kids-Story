import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { RENDER_PROFILES, renderProfile, nativeAntialias, configureStoryRenderer, applySceneShadowProfile, withSceneExposure } from '../core/render-profile.js';
import { createSceneLoader } from '../core/scene-loader.js';

test('direct pipeline preserves original ACES exposure and explicit sRGB output', () => {
  const renderer={shadowMap:{}};
  configureStoryRenderer(THREE,renderer);
  assert.equal(renderer.outputColorSpace,THREE.SRGBColorSpace);
  assert.equal(renderer.toneMapping,THREE.ACESFilmicToneMapping);
  assert.equal(renderer.toneMappingExposure,1.04);
  assert.deepEqual(renderer.shadowMap,{enabled:true,type:THREE.PCFShadowMap,autoUpdate:false});
  assert.equal(renderProfile(new THREE.Scene()),RENDER_PROFILES.storybook);
  const scene=new THREE.Scene();scene.userData.renderProfile='constructor';
  assert.equal(renderProfile(scene),RENDER_PROFILES.storybook);
});

test('touch MSAA is requested only for strong device hints and bounded buffer area', () => {
  assert.equal(nativeAntialias({touch:false}),true);
  const high={touch:true,nativeRatio:3,width:360,height:800,memory:8,cores:8};
  assert.equal(nativeAntialias(high),true);
  for (const patch of [{memory:4},{cores:4},{memory:undefined},{cores:undefined},{width:0},{width:800,height:1000}])
    assert.equal(nativeAntialias({...high,...patch}),false);
});

test('shadow filtering applies once to default directional shadow radius only; authored settings survive', () => {
  const scene=new THREE.Scene();
  const defaults=new THREE.DirectionalLight(), custom=new THREE.DirectionalLight(), off=new THREE.DirectionalLight(), spot=new THREE.SpotLight();
  defaults.castShadow=custom.castShadow=spot.castShadow=true;
  defaults.shadow.mapSize.set(1024,1024);defaults.shadow.bias=-.00015;defaults.shadow.normalBias=.025;
  custom.shadow.radius=3;
  scene.add(defaults,custom,off,spot);
  applySceneShadowProfile(scene);
  assert.equal(defaults.shadow.radius,1.5);
  assert.equal(defaults.shadow.mapSize.x,1024);
  assert.equal(defaults.shadow.bias,-.00015);
  assert.equal(defaults.shadow.normalBias,.025);
  assert.equal(custom.shadow.radius,3);
  assert.equal(off.shadow.radius,1);
  assert.equal(spot.shadow.radius,1);
  const loader=createSceneLoader(THREE);
  const build=profile=>({id:profile,build({scene}){const light=new THREE.DirectionalLight(); light.castShadow=true; scene.add(light);scene.userData.renderProfile=profile;return{id:profile,scene};}});
  assert.equal(loader.load(build('legacy'),0).scene.children[0].shadow.radius,1);
  assert.equal(loader.load(build('daylight'),1).scene.children[0].shadow.radius,1.5);
  loader.unload();
});

test('exposure applies per scene and restores the shared renderer even on failure', () => {
  const renderer={toneMappingExposure:1.04},scene=new THREE.Scene();
  scene.userData.renderProfile='interior';
  assert.equal(withSceneExposure(renderer,scene,()=>renderer.toneMappingExposure),1.10);
  assert.equal(renderer.toneMappingExposure,1.04);
  scene.userData.renderProfile='night';
  assert.throws(()=>withSceneExposure(renderer,scene,()=>{assert.equal(renderer.toneMappingExposure,.94);throw Error('draw failed');}),/draw failed/);
  assert.equal(renderer.toneMappingExposure,1.04);
});
