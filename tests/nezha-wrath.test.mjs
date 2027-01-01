import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/nezha/index.js';
import {WRATH_STEPS as S,SHIELD_BEAT,GIFT_BEAT,ROAR_BEAT,EVACUEES} from '../stories/nezha/wrath-scene.js';
import {FLOOD_LAYOUT,inRefuge} from '../stories/nezha/flood-town.js';
import {KING_FLIGHT} from '../stories/nezha/ao-guang.js';
import {WRATH_TIME} from '../stories/nezha/wrath-watch.js';
import {buildScene} from './helpers/story-checks.mjs';

const open=()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,6),find=name=>scene.scene.getObjectByName(name);
  return {loader,scene,find,run(seconds,watching=false){for(let i=0;i<Math.round(seconds*60);i++){if(watching)scene.watch.update(1/60);scene.update(1/60);}},tap:id=>scene.tapTargets.find(t=>t.id===id).onTap({}),
    dome:find('Sash dome over the refuge'),water:find('Dragon King water stream'),ring:find('Given Universe Ring'),rain:find('Storm rain'),
    people:EVACUEES.map(({id})=>find(id)),nezha:find('Nezha'),head:find('Dragon head'),
    level:()=>find('Rising flood water').geometry.attributes.position.getY(0)};
};
const safe=p=>inRefuge(p.position.x,p.position.z)&&Math.abs(p.position.y-FLOOD_LAYOUT.deck)<1e-6;
test('Wrath opening: neighbours reach the refuge, the dome holds, the gift ends the storm',()=>{
  const b=open();b.scene.reset();
  for(let play=0;play<2;play++){
    b.scene.watch.start();b.scene.update(0);
    let t=0;const to=s=>{const target=WRATH_TIME(s);b.run(target-t,true);t=target;};
    assert.ok(b.people.every(p=>p.position.y===0),'everyone starts in the street');
    const low=b.level();
    to(S.king[1]+.3);assert.ok(b.head.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(2,9,-10))<3,'the king is over the square');
    to(S.shield+2.4);assert.ok(b.dome.visible&&b.water.visible,'the sash stops the water');assert.ok(b.level()>low+.45,'the water has risen');
    to(S.gift);assert.ok(b.people.every(safe),'everyone is safe on the refuge');
    to(S.gift+2);assert.equal(b.ring.visible,true,'the ring flies to the king');
    to(S.settle-.05);assert.equal(b.rain.visible,false,'the rain has stopped');assert.ok(b.level()<low+.25,'the water goes down');
    to(S.settle);assert.equal(b.ring.visible,true,'the gift remains with the king at the end of Watch');
    b.scene.watch.reset();b.scene.reset();assert.equal(b.ring.visible,false,'the ring returns in Play');
  }
  b.loader.unload();
});
test('Wrath taps repeat: shield, gift, roar, flight and gong',()=>{
  const b=open();b.run(S.settle+1);
  for(let round=0;round<2;round++){
    b.tap('nezha');b.run(2.4);assert.ok(b.dome.visible&&b.water.visible);b.run(SHIELD_BEAT.end);assert.ok(!b.dome.visible&&!b.water.visible);
    b.tap('nezha');b.run(2);assert.equal(b.ring.visible,true);b.run(3.5);assert.equal(b.rain.visible,false);b.run(GIFT_BEAT.end);
    assert.equal(b.ring.visible,false);assert.equal(b.rain.visible,true,'the storm is back for the next game');
    const spot=b.head.getWorldPosition(new THREE.Vector3());
    b.tap('dragon-king');b.run(ROAR_BEAT.end+.5);
    b.tap('dragon-king');b.run(KING_FLIGHT/2);assert.ok(b.head.getWorldPosition(new THREE.Vector3()).distanceTo(spot)>15,'he flies round the town');
    b.run(KING_FLIGHT/2+1);assert.ok(b.head.getWorldPosition(new THREE.Vector3()).distanceTo(spot)<2);
    b.run(25);b.tap('warning-gong');b.run(8.8);assert.ok(b.people.every(safe),'the gong sends everyone up');
  }
  b.loader.unload();
});
