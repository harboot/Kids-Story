import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWatchNarration } from '../core/narration.js';

test('missing notice respects availability, mute, pause, stale requests and cache errors', async () => {
  let muted = false, notices = 0, clears = 0, resolve;
  globalThis.localStorage = { getItem: key => key === 'kids-story-muted' && muted ? '1' : null };
  const narration = createWatchNarration({onMissing:()=>notices++, onClear:()=>clears++});
  const start = (story='three-little-pigs', scene='farm', language='en') => narration.start(story,scene,language,()=>0);
  delete globalThis.caches;
  await start(); assert.equal(notices,1);
  await start('three-little-pigs','farm','id'); assert.equal(notices,1);
  muted=true; await start(); assert.equal(notices,1);
  muted=false; narration.setPlaying(false); await start(); assert.equal(notices,1);
  narration.setPlaying(true);
  globalThis.caches={open:async()=>({match:async()=>null})};
  await start(); assert.equal(notices,2);
  globalThis.caches={open:async()=>({match:()=>new Promise(r=>resolve=r)})};
  const pending=start(); await Promise.resolve(); await Promise.resolve(); narration.stop(); resolve(null); await pending;
  assert.equal(notices,2);
  globalThis.caches={open:async()=>{throw Error('unavailable')}};
  await start(); assert.equal(notices,3);
  muted=true; narration.refreshMute(); assert.ok(clears>0);
  delete globalThis.caches; delete globalThis.localStorage;
});

test('cached narration does not show missing notification', async () => {
  let notices=0;
  globalThis.caches={open:async()=>({match:async()=>({blob:async()=>new Blob(['audio'])})})};
  globalThis.Audio=class { addEventListener(){} play(){return Promise.resolve()} pause(){} removeAttribute(){} load(){} };
  const narration=createWatchNarration({onMissing:()=>notices++});
  await narration.start('little-mermaid','under-the-sea','en',()=>0);
  assert.equal(notices,0); narration.stop(); delete globalThis.caches; delete globalThis.Audio;
});

test('narration controls music duck and shared volume through playback lifecycle', async () => {
  let instance, level=.48, ducks=[];
  globalThis.caches={open:async()=>({match:async()=>({blob:async()=>new Blob(['audio'])})})};
  globalThis.Audio=class {
    constructor(){instance=this;this.handlers={};}
    addEventListener(event,fn){this.handlers[event]=fn;}
    play(){return Promise.resolve();} pause(){this.handlers.pause?.();} removeAttribute(){} load(){}
    emit(event){this.handlers[event]?.();}
  };
  const narration=createWatchNarration({getVolume:()=>level,onDucking:value=>ducks.push(value)});
  await narration.start('little-mermaid','storm','en',()=>0);
  assert.equal(instance.volume,.48); assert.equal(ducks.at(-1),false);
  instance.emit('playing'); assert.equal(ducks.at(-1),true);
  level=0; narration.refreshVolume(); assert.equal(instance.muted,true); assert.equal(ducks.at(-1),false);
  level=.2; narration.refreshVolume(); assert.equal(instance.volume,.2); assert.equal(ducks.at(-1),true);
  narration.setPlaying(false); assert.equal(ducks.at(-1),false);
  narration.setPlaying(true); instance.emit('playing'); assert.equal(ducks.at(-1),true);
  instance.emit('waiting'); assert.equal(ducks.at(-1),false);
  instance.emit('playing'); instance.emit('ended'); assert.equal(ducks.at(-1),false);
  instance.emit('playing'); narration.stop(); assert.equal(ducks.at(-1),false);
  delete globalThis.caches; delete globalThis.Audio;
});
