import assert from 'node:assert/strict';
import {test} from 'node:test';
import {getLanguage,setLanguage} from '../core/i18n.js';
import {sceneText} from '../core/story-text.js';
import story from '../stories/electricity/index.js';
import idText from '../stories/electricity/lang/id.js';
import {buildScene} from './helpers/story-checks.mjs';

test('Electricity films restore Play and resolve bilingual captions',()=>{
  const previous=getLanguage();
  try {
    for(const [i,targetId] of [[0,'niko'],[1,'gate']]){
      const {loader,scene}=buildScene(story.load().sceneFactories,i),film=scene.watch;
      const entry=story.scenes[i],hero=scene.tapTargets.find(t=>t.id===targetId);
      try {
        assert.equal(scene.intro,undefined);assert.equal(film.playing,false);
        assert.equal(film.duration,70);assert.equal(film.shots.length,7);
        for(const language of ['en','id']){
          setLanguage(language);
          const expected=language==='id'?idText.scenes[entry.id].narration:entry.narration;
          assert.equal(expected.length,7);assert.deepEqual(sceneText(story,{id:entry.id,config:entry}).narration,expected);
        }
        assert.ok(hero.cinematic());film.start();assert.equal(hero.cinematic(),null);
        scene.update(0);
        if(i===0){
          const light=scene.scene.getObjectByName('Blackout street light');
          assert.ok(light.intensity>10);
          film.update(40);scene.update(1);assert.equal(light.intensity,0);
        }else{
          const indicator=scene.scene.getObjectByName('Generated electricity indicator');
          const runner=scene.scene.getObjectByName('Turbine runner');
          const rotor=scene.scene.getObjectByName('Generator rotor');
          assert.ok(indicator.material.emissiveIntensity<.01);
          film.update(40);scene.update(1);
          assert.notEqual(runner.rotation.x,0);assert.equal(runner.rotation.x,rotor.rotation.x);
          assert.ok(indicator.material.emissiveIntensity<.01);
          film.update(20);scene.update(1);assert.ok(indicator.material.emissiveIntensity>2);
        }
        scene.reset();assert.equal(film.playing,false);assert.ok(hero.cinematic());
      }finally{loader.unload();}
    }
  }finally{setLanguage(previous);}
});
