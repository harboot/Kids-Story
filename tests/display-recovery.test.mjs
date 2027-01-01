import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { createDisplayRecovery, RELOAD_GAP, RESTORE_WAIT } from '../core/display-recovery.js';
import { createFullscreenButton } from '../core/fullscreen.js';
import { createView } from '../core/renderer.js';

function setup({ hidden = false, storage } = {}) {
  const doc = Object.assign(new EventTarget(), { hidden });
  const saved = new Map(), log = [];
  const box = { time: 1e6, timers: new Map(), id: 0 };
  const recovery = createDisplayRecovery({ doc, now: () => box.time,
    storage: storage ?? (() => ({ getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) })),
    reload: () => log.push('reload'), onGiveUp: () => log.push('give up'),
    later(fn, ms) { assert.equal(ms, RESTORE_WAIT); box.timers.set(++box.id, fn); return box.id; },
    cancel: id => box.timers.delete(id) });
  return { recovery, log, box,
    show(visible) { doc.hidden = !visible; doc.dispatchEvent(new Event('visibilitychange')); },
    expire() { const all = [...box.timers.values()]; box.timers.clear(); all.forEach(fn => fn()); } };
}

test('a display that comes back continues without a reload', () => {
  const s = setup({ hidden: true });
  s.recovery.contextLost();
  assert.equal(s.recovery.lost, true);
  assert.equal(s.box.timers.size, 0, 'no wait while the page is hidden');
  s.show(true);
  assert.equal(s.box.timers.size, 1);
  s.recovery.contextRestored();
  assert.equal(s.recovery.lost, false);
  s.expire();
  assert.deepEqual(s.log, []);
});

test('leaving again stops the wait', () => {
  const s = setup();
  s.recovery.contextLost();
  s.show(false);
  assert.equal(s.box.timers.size, 0);
});

test('a display that stays away reloads once, then gives up, and may reload again later', () => {
  const s = setup();
  s.recovery.contextLost(); s.expire();
  s.box.time += RELOAD_GAP - 1;
  s.recovery.contextLost(); s.expire();
  s.box.time += 1;
  s.recovery.contextLost(); s.expire();
  assert.deepEqual(s.log, ['reload', 'give up', 'reload']);
});

test('without storage it gives up instead of risking endless reloads', () => {
  const s = setup({ storage() { throw new Error('blocked'); } });
  s.recovery.contextLost(); s.expire();
  assert.deepEqual(s.log, ['give up']);
});

test('the view stops drawing while the display is lost and draws again after', t => {
  const canvas = Object.assign(new EventTarget(), { clientWidth: 300, clientHeight: 200 });
  const log = [];
  class FakeRenderer {
    shadowMap = {}; xr = {}; renderLists = { dispose() {} };
    setClearAlpha(value) { log.push(`alpha ${value}`); }
    width=300; height=150; ratio=1;
    getSize(out) { return out.set(this.width,this.height); }
    getPixelRatio() { return this.ratio; }
    setDrawingBufferSize(w,h,r) { this.width=w; this.height=h; this.ratio=r; canvas.width=Math.floor(w*r); canvas.height=Math.floor(h*r); }
    dispose() {}
    render() { log.push('render'); }
  }
  const globals = { ResizeObserver: class { observe() {} disconnect() {} }, window: new EventTarget(), document: new EventTarget() };
  for (const [key, value] of Object.entries(globals)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    t.after(() => { if (old) Object.defineProperty(globalThis, key, old); else delete globalThis[key]; });
  }
  const view = createView({ ...THREE, WebGLRenderer: FakeRenderer }, { game: { dataset: {} }, canvas, fullscreen: {},
    touchDevice: true, contextLost: () => log.push('lost'), contextRestored: () => log.push('restored') });
  const scene = new THREE.Scene();
  assert.equal(view.render(scene, true), true);
  const event = new Event('webglcontextlost', { cancelable: true });
  canvas.dispatchEvent(event);
  assert.equal(event.defaultPrevented, true, 'asks the browser to give the display back');
  assert.equal(view.render(scene, true), false);
  view.renderer.shadowMap.needsUpdate = false;
  canvas.dispatchEvent(new Event('webglcontextrestored'));
  assert.equal(view.renderer.shadowMap.needsUpdate, true);
  assert.equal(view.render(scene, false), true, 'a redraw is pending');
  assert.deepEqual(log, ['alpha 1', 'render', 'lost', 'alpha 1', 'restored', 'render']);
  view.dispose();
});

test('adaptive graphics resizes the drawing buffer without changing CSS framing or XR', t => {
  const canvas = Object.assign(new EventTarget(), { clientWidth: 300, clientHeight: 200 });
  const ratios=[], sizes=[];
  class FakeRenderer {
    shadowMap={}; xr={ isPresenting:false }; renderLists={ dispose(){} };
    width=300; height=150; ratio=1;
    setClearAlpha(){} getSize(out){return out.set(this.width,this.height);} getPixelRatio(){return this.ratio;}
    setDrawingBufferSize(w,h,r){
      this.width=w; this.height=h; this.ratio=r;
      canvas.width=Math.floor(w*r); canvas.height=Math.floor(h*r);
      ratios.push(r); sizes.push([w,h,r]);
    }
    dispose(){}
  }
  const globals={ ResizeObserver:class {observe(){} disconnect(){}},window:Object.assign(new EventTarget(),{devicePixelRatio:3}),document:new EventTarget(),
    localStorage:{getItem:()=>null,setItem(){}} };
  for (const [key,value] of Object.entries(globals)) {
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,configurable:true,writable:true});
    t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key];});
  }
  const view=createView({...THREE,WebGLRenderer:FakeRenderer},{game:{dataset:{}},canvas,fullscreen:{},touchDevice:true});
  assert.deepEqual(ratios,[1.75]);
  for(let i=0;i<20;i++) view.resize();
  assert.equal(sizes.length,1,'identical ResizeObserver notifications do not reallocate the buffer');
  for(let i=0;i<300;i++) view.sampleGraphics(i*1000/35,true);
  const reduced=ratios.at(-1);
  assert.ok(reduced<1.75);
  view.sceneChanged();
  view.resize();
  assert.equal(ratios.at(-1),reduced);
  view.renderer.xr.isPresenting=true;
  const before=ratios.length;
  for(let i=0;i<300;i++) view.sampleGraphics(i*1000/35,true);
  assert.equal(ratios.length,before);
  view.renderer.xr.isPresenting=false;
  view.resize(true);
  assert.equal(sizes.length,before+1,'XR exit forces viewport restoration');
  assert.equal(ratios.at(-1),reduced);
  // Puzzle and XR share the renderer and may change its logical size.
  view.renderer.setDrawingBufferSize(200,100,reduced);
  view.resize();
  assert.deepEqual(sizes.at(-1),[300,200,reduced]);
  // A fresh eligible span can recover to High; XR time is not counted.
  for(let i=0;i<1200;i++) view.sampleGraphics(i*1000/60,true);
  assert.equal(ratios.at(-1),1.75);
  assert.equal(canvas.clientWidth,300);
  assert.equal(canvas.clientHeight,200);
  assert.equal(view.camera.aspect,1.5);
  assert.equal(canvas.width,525);
  assert.equal(canvas.height,350);
  canvas.clientWidth=200; canvas.clientHeight=300;
  view.resize();
  assert.deepEqual(sizes.at(-1),[200,300,1.75]);
  assert.equal(view.camera.aspect,2/3);
  const changed=sizes.length;
  view.resize(); assert.equal(sizes.length,changed,'unchanged portrait size also skips writes');
  view.dispose();
});

test('the fullscreen button enters and leaves fullscreen', async () => {
  const button = Object.assign(new EventTarget(), { hidden: true, attributes: {}, setAttribute(name, value) { this.attributes[name] = value; } });
  const page = Object.assign(new EventTarget(), { fullscreenEnabled: true, fullscreenElement: null });
  const change = element => { page.fullscreenElement = element; page.dispatchEvent(new Event('fullscreenchange')); };
  page.exitFullscreen = async () => change(null);
  const game = { dataset: {}, async requestFullscreen() { change(game); } };
  assert.equal(createFullscreenButton(button, game, page), true);
  assert.equal(button.hidden, false);
  button.dispatchEvent(new Event('click'));
  assert.equal(page.fullscreenElement, game);
  assert.equal(button.attributes['aria-pressed'], 'true');
  button.dispatchEvent(new Event('click'));
  assert.equal(button.attributes['aria-pressed'], 'false');
});
