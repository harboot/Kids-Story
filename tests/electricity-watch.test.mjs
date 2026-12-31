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
    for(const [i,targetId] of [[0,'niko'],[1,'gate'],[2,'wind-turbine'],[3,'solar-panel'],[4,'steam-heat'],[5,'generator-rotor'],[6,'grid-transmission'],[7,'town-lamps']]){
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
        }else if(i===1){
          const indicator=scene.scene.getObjectByName('Generated electricity indicator');
          const runner=scene.scene.getObjectByName('Turbine runner');
          const rotor=scene.scene.getObjectByName('Generator rotor');
          assert.ok(indicator.material.emissiveIntensity<.01);
          film.update(40);scene.update(1);
          assert.notEqual(runner.rotation.x,0);assert.equal(runner.rotation.x,rotor.rotation.x);
          assert.ok(indicator.material.emissiveIntensity<.01);
          film.update(20);scene.update(1);assert.ok(indicator.material.emissiveIntensity>2);
        }
        if(i===2){
          const main=scene.scene.getObjectByName('Main wind turbine');
          const blades=main.getObjectByName('Wind blades'),shaft=main.getObjectByName('Wind drive shaft');
          const rotor=main.getObjectByName('Wind generator rotor'),indicator=main.getObjectByName('Wind electricity indicator');
          assert.equal(blades.rotation.z,0);assert.equal(indicator.material.emissiveIntensity,0);
          film.update(40);scene.update(1);assert.notEqual(blades.rotation.z,0);
          assert.equal(blades.rotation.z,shaft.rotation.z);assert.equal(blades.rotation.z,rotor.rotation.z);
          assert.equal(indicator.material.emissiveIntensity,0);
          film.update(20);scene.update(1);assert.ok(indicator.material.emissiveIntensity>2);
        }
        if(i===3){
          const lamp=scene.scene.getObjectByName('Solar lamp bulb'),output=scene.scene.getObjectByName('Solar inverter output');
          scene.update(1);assert.ok(lamp.material.emissiveIntensity<.5);assert.equal(output.material.emissiveIntensity,0);
          film.update(30);scene.update(1);assert.ok(lamp.material.emissiveIntensity<.5);
          film.update(30);scene.update(1);assert.ok(lamp.material.emissiveIntensity>2.5);assert.ok(output.material.emissiveIntensity>2);
        }
        if(i===4){
          const heater=scene.scene.getObjectByName('Steam heat indicator'),steam=scene.scene.getObjectByName('Steam moving to turbine');
          const runner=scene.scene.getObjectByName('Steam turbine runner'),rotor=scene.scene.getObjectByName('Steam generator rotor');
          const output=scene.scene.getObjectByName('Steam electricity indicator'),water=scene.scene.getObjectByName('Condensed water returning');
          assert.equal(heater.material.emissiveIntensity,0);assert.equal(runner.rotation.x,0);
          film.update(20);scene.update(1);assert.ok(heater.material.emissiveIntensity>2);assert.equal(runner.rotation.x,0);
          film.update(20);scene.update(1);assert.ok(steam.visible);assert.notEqual(runner.rotation.x,0);
          assert.equal(runner.rotation.x,rotor.rotation.x);assert.equal(output.material.emissiveIntensity,0);
          film.update(25);scene.update(1);assert.ok(output.material.emissiveIntensity>2.5);assert.ok(water.visible);
        }
        if(i===5){
          const rotor=scene.scene.getObjectByName('Generator magnet rotor'),shaft=scene.scene.getObjectByName('Generator drive shaft');
          const stator=scene.scene.getObjectByName('Fixed generator stator'),lamp=scene.scene.getObjectByName('Generator lamp bulb');
          const fixed=stator.rotation.z;assert.equal(rotor.rotation.z,0);assert.equal(lamp.material.emissiveIntensity,0);
          film.update(40);scene.update(1);assert.notEqual(rotor.rotation.z,0);assert.equal(rotor.rotation.z,shaft.rotation.z);
          const slow=lamp.material.emissiveIntensity;assert.ok(slow>0);assert.equal(stator.rotation.z,fixed);
          film.update(20);scene.update(1);assert.ok(lamp.material.emissiveIntensity>slow);assert.equal(stator.rotation.z,fixed);
        }
        if(i===6){
          const source=scene.scene.getObjectByName('Power station supply indicator'),high=scene.scene.getObjectByName('Transmission energy markers');
          const low=scene.scene.getObjectByName('Distribution energy markers'),town=scene.scene.getObjectByName('Grid town window');
          assert.equal(source.material.emissiveIntensity,0);assert.equal(high.visible,false);
          film.update(30);scene.update(1);assert.ok(source.material.emissiveIntensity>2.3);assert.ok(high.visible);
          assert.equal(low.visible,false);assert.equal(town.material.emissiveIntensity,0);
          film.update(30);scene.update(1);assert.ok(low.visible);assert.ok(town.material.emissiveIntensity>2.6);
        }
        if(i===7){
          const street=scene.scene.getObjectByName('Town street lamp bulb'),shop=scene.scene.getObjectByName('Town shop window');
          const jets=scene.scene.getObjectByName('Powered fountain water jets');
          assert.equal(street.material.emissiveIntensity,0);assert.equal(shop.material.emissiveIntensity,0);assert.equal(jets.visible,false);
          film.update(20);scene.update(1);assert.ok(street.material.emissiveIntensity>2.5);assert.equal(shop.material.emissiveIntensity,0);
          film.update(20);scene.update(1);assert.ok(shop.material.emissiveIntensity>2.5);assert.equal(jets.visible,false);
          film.update(20);scene.update(1);assert.ok(jets.visible);
        }
        scene.reset();assert.equal(film.playing,false);assert.ok(hero.cinematic());
      }finally{loader.unload();}
    }
  }finally{setLanguage(previous);}
});
