import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createGeometryTemplateCache } from '../core/geometry-template-cache.js';
import { loftGeometry } from '../core/humanoid/geometry.js';
import { afterPaint, prepareSceneShaders } from '../core/scene-preparation.js';
import { createFadeTransition } from '../core/cinematic.js';
import { createSceneLoader, disposeObjectTree } from '../core/scene-loader.js';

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

test('scene loader releases shadow render targets on every repeated scene swap', () => {
  const loader = createSceneLoader(THREE);
  let maps=0, passes=0;
  for (let i=0;i<12;i++) loader.load({id:'scene',build({scene}) {
    const sun=new THREE.DirectionalLight();
    sun.castShadow=true;
    sun.shadow.map=new THREE.WebGLRenderTarget(1024,1024);
    sun.shadow.mapPass=new THREE.WebGLRenderTarget(1024,1024);
    sun.shadow.map.addEventListener('dispose',()=>maps++);
    sun.shadow.mapPass.addEventListener('dispose',()=>passes++);
    scene.add(sun);
    return {id:'scene',scene};
  }},0);
  loader.unload();
  assert.equal(maps,12);
  assert.equal(passes,12);
  loader.unload();
  assert.equal(maps,12,'a second unload is a no-op');
});

test('disposal releases shared texture slots/uniforms and custom shadow materials exactly once', () => {
  const scene=new THREE.Scene(), texture=new THREE.Texture(), other=new THREE.Texture();
  const target=new THREE.WebGLRenderTarget(1,1);
  const material=new THREE.ShaderMaterial({uniforms:{maps:{value:[texture,other]},map:{value:texture},attachment:{value:target.texture}}});
  const depth=new THREE.MeshDepthMaterial({map:texture});
  const distance=new THREE.MeshDistanceMaterial({map:texture});
  const geometry=new THREE.BoxGeometry();
  const mesh=new THREE.InstancedMesh(geometry,material,2);
  mesh.customDepthMaterial=depth;mesh.customDistanceMaterial=distance;
  scene.background=texture;scene.environment=other;
  scene.add(mesh,new THREE.Mesh(geometry,[material,depth]));
  const released=new Map();
  target.texture.addEventListener('dispose',()=>released.set(target.texture,1));
  for (const resource of [texture,other,material,depth,distance,geometry,mesh])
    resource.addEventListener('dispose',()=>released.set(resource,(released.get(resource)??0)+1));
  assert.deepEqual(disposeObjectTree(scene),{geometries:1,materials:3,textures:2});
  for (const resource of [texture,other,material,depth,distance,geometry,mesh])
    assert.equal(released.get(resource),1);
  assert.equal(released.has(target.texture),false,'the render target owns its attachment');
  target.dispose();
});

test('a failed cleanup cannot strand remaining cleanup callbacks or scene resources', () => {
  const loader=createSceneLoader(THREE), events=[];
  const old=loader.load({id:'scene',build({scene,onCleanup,signal}) {
    const geometry=new THREE.BoxGeometry();
    geometry.addEventListener('dispose',()=>events.push('geometry'));
    scene.add(new THREE.Mesh(geometry,new THREE.MeshBasicMaterial()));
    onCleanup(()=>events.push('older'));
    onCleanup(()=>{events.push('newer');throw new Error('failed cleanup');});
    return {id:'scene',scene,unload(){assert.ok(signal.aborted);events.push('unload');}};
  }},0);
  assert.throws(()=>loader.unload(),/failed cleanup/);
  assert.deepEqual(events,['unload','newer','older','geometry']);
  assert.equal(old.scene.children.length,0);
  assert.equal(loader.current,null);
  assert.doesNotThrow(()=>loader.unload());
  assert.throws(()=>loader.load({id:'broken',build({scene,onCleanup}) {
    scene.add(new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial()));
    onCleanup(()=>{throw Error('cleanup too');});
    throw Error('build error');
  }},0),error=>error instanceof AggregateError && error.errors[0].message==='build error');
  assert.equal(loader.current,null);
});
