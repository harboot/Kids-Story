import assert from 'node:assert/strict';
import {test} from 'node:test';
import {getLanguage,setLanguage} from '../core/i18n.js';
import {sceneText} from '../core/story-text.js';
import story from '../stories/dinosaur-world/index.js';
import idText from '../stories/dinosaur-world/lang/id.js';
import {buildScene} from './helpers/story-checks.mjs';

test('Dinosaur documentaries start and restore Play with bilingual captions',()=>{
  const previous=getLanguage();
  try {
    for(const i of [0,1,2,3,4,5,6,7,8,9]){
      const {loader,scene}=buildScene(story.load().sceneFactories,i),film=scene.watch;
      const entry=story.scenes[i],hero=scene.tapTargets[0],human=scene.tapTargets.find(t=>t.id==='explorer');
      try {
        assert.equal(scene.intro,undefined);assert.equal(film.duration,70);assert.equal(film.shots.length,7);
        for(const language of ['en','id']){
          setLanguage(language);
          const expected=language==='id'?idText.scenes[entry.id].narration:entry.narration;
          assert.equal(expected.length,7);assert.deepEqual(sceneText(story,{id:entry.id,config:entry}).narration,expected);
        }
        const before=scene.behavior.states.map(a=>[a.x,a.z,a.task]);
        film.start();assert.equal(human.object.visible,false);
        film.update(1);scene.update(1);
        assert.deepEqual(scene.behavior.states.map(a=>[a.x,a.z,a.task]),before);
        scene.reset();assert.equal(film.playing,false);assert.equal(human.object.visible,true);
        assert.equal(scene.humanView.targetId,'explorer');
        hero.onTap({});assert.equal(scene.behavior.states[0].task,'reaction');
      }finally{loader.unload();}
    }
  }finally{setLanguage(previous);}
});
