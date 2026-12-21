import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three.module.min.js';
import {createSceneKit} from '../core/scene-kit.js';
import {createTriceratops} from '../stories/dinosaur-world/triceratops.js';
import {HERD} from '../stories/dinosaur-world/triceratops-scene.js';
import {meadowHeight} from '../stories/dinosaur-world/environment.js';

test('the herd has independent actions, distinct size, palette and silhouette',()=>{
  const scene=new THREE.Scene(),kit=createSceneKit(THREE,scene,{flatShading:true});
  const herd=HERD.map(o=>createTriceratops(THREE,scene,kit,()=>{},o));
  assert.equal(new Set(herd.map(o=>o.id)).size,7);
  assert.ok(herd[0].object.scale.x>herd[1].object.scale.x&&herd[1].object.scale.x>herd[2].object.scale.x);
  assert.notEqual(HERD[1].hornSize,HERD[2].hornSize);
  herd[1].onTap();herd[1].onTap();assert.equal(herd[1].actions.current,1);
  assert.equal(herd[0].actions.current,-1);assert.equal(herd[2].actions.current,-1);
  herd[2].onTap();assert.equal(herd[2].actions.current,0);
});
test('water sits in an excavated channel, not on the meadow surface',()=>{
  assert.ok(meadowHeight(0,-17)<-.28);
  assert.equal(meadowHeight(0,0),0);
  assert.ok(meadowHeight(0,-10)>-.28);
});
test('human view Back is outside the top HUD and anchored to the bottom-right',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const css=readFileSync(new URL('../style.css',import.meta.url),'utf8');
  assert.ok(html.indexOf('id="human-view-back"')>html.indexOf('</header>'));
  assert.match(css,/#human-view-back\s*\{[^}]*position:\s*absolute;[^}]*right:[^}]*bottom:/);
});
