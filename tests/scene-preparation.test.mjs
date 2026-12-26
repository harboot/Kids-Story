import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createGeometryTemplateCache } from '../core/geometry-template-cache.js';
import { loftGeometry } from '../core/humanoid/geometry.js';
import { afterPaint, prepareSceneShaders } from '../core/scene-preparation.js';
import { createFadeTransition } from '../core/cinematic.js';
import { createSceneLoader } from '../core/scene-loader.js';

test('loft template cache preserves exact geometry with independent attributes and disposal', () => {
  const rows=[[-.2,.1,.12],[0,.2,.15],[.2,.1,.09,.01]];
  const a=loftGeometry(rows,10), b=loftGeometry(rows,10);
  assert.notEqual(a,b);
  assert.notEqual(a.attributes.position.array,b.attributes.position.array);
  assert.notEqual(a.index.array,b.index.array);
  assert.deepEqual(a.attributes.position.array,b.attributes.position.array);
  assert.deepEqual(a.attributes.normal.array,b.attributes.normal.array);
  const expected=b.attributes.position.array.slice();
  a.translate(100,0,0); a.dispose();
  const c=loftGeometry(rows,10);
  assert.deepEqual(c.attributes.position.array,expected);
  assert.deepEqual(c.index.array,b.index.array);
});

test('CPU geometry cache is bounded and reuses recent entries (never returns the template)', () => {
  const cache=createGeometryTemplateCache({maxEntries:2,maxBytes:10000});
  let builds=0;
  const get=key=>cache.get(key,()=>{builds++;return new THREE.BoxGeometry();});
  const a=get('a'), b=get('b');
  assert.notEqual(get('a'),a);
  get('c'); assert.equal(cache.entries,2); assert.equal(builds,3);
  get('a'); assert.equal(builds,3);
  get('b'); assert.equal(builds,4,'least recently used was evicted');
  assert.ok(cache.bytes<=10000);
  const tiny=createGeometryTemplateCache({maxEntries:2,maxBytes:5});
  tiny.get('a',()=>a); assert.equal(tiny.entries,0);
  b.dispose();
});

test('scene loader continues to dispose old scene resources without affecting another loft', () => {
  const loader=createSceneLoader(THREE), rows=[[0,1,1],[1,1,1]];
  let disposed=0;
  const entry=id=>({id,build({scene}) {
    const geometry=loftGeometry(rows);
    geometry.addEventListener('dispose',()=>disposed++);
    scene.add(new THREE.Mesh(geometry,new THREE.MeshBasicMaterial()));
    return {id,scene};
  }});
  const first=loader.load(entry('first'),0); const saved=first.scene.children[0].geometry.attributes.position.array.slice();
  const second=loader.load(entry('second'),1);
  assert.equal(disposed,1); assert.equal(first.scene.children.length,0);
  assert.deepEqual(second.scene.children[0].geometry.attributes.position.array,saved);
  loader.unload(); assert.equal(disposed,2);
});

test('afterPaint waits for a paint opportunity and has a bounded fallback', async () => {
  const callbacks=new Map(), timers=new Map(); let seq=0, resolved=false;
  const config={ request:fn=>{callbacks.set(++seq,fn);return seq;},cancel:id=>callbacks.delete(id),
    later:fn=>{timers.set(++seq,fn);return seq;},clear:id=>timers.delete(id) };
  const tick=()=>{const batch=[...callbacks.values()];callbacks.clear();batch.forEach(fn=>fn());};
  const p=afterPaint(config).then(()=>{resolved=true;});
  tick(); await Promise.resolve(); assert.equal(resolved,false);
  tick(); await p; assert.equal(resolved,true); assert.equal(timers.size,0);
  const fallback=afterPaint(config); [...timers.values()][0](); await fallback; assert.equal(callbacks.size,0);
});

test('only launches shader preparation where parallel compilation is supported; failures and XR fall back', () => {
  const calls=[], scene={},camera={};
  const renderer={xr:{isPresenting:false},extensions:{has:key=>key==='KHR_parallel_shader_compile'},compile:(...args)=>calls.push(args)};
  assert.equal(prepareSceneShaders(renderer,scene,camera),true);
  assert.deepEqual(calls,[[scene,camera]]);
  renderer.xr.isPresenting=true;
  assert.equal(prepareSceneShaders(renderer,scene,camera),false);
  renderer.xr.isPresenting=false; renderer.extensions.has=()=>false;
  assert.equal(prepareSceneShaders(renderer,scene,camera),false);
  renderer.extensions.has=()=>true; renderer.compile=()=>{throw Error('unavailable');};
  assert.equal(prepareSceneShaders(renderer,scene,camera),false);
});

test('deferred fade paints black before selected scene builds and cancels stale switches', () => {
  let opacity=0, switches=0;
  const fade=createFadeTransition({deferSwitch:true,setOpacity:v=>opacity=v});
  fade.start(()=>switches++);
  fade.update(.25);
  assert.equal(opacity,1); assert.equal(switches,0); assert.equal(fade.waitingForSwitch,true);
  fade.update(.016);
  assert.equal(switches,1); assert.equal(opacity,1); assert.equal(fade.waitingForSwitch,false);
  fade.update(.016); assert.equal(opacity,1,'new scene gets a fully covered first render');
  fade.update(.35); assert.equal(fade.active,false);
  fade.start(()=>switches++);fade.update(.25);fade.cancel();fade.update(.35);
  assert.equal(switches,1);
});
