import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRenderLoop, storyFrameRate, INTERACTION_BOOST_MS } from '../core/render-loop.js';
import { createFadeTransition } from '../core/cinematic.js';

const normal = { playing: true, visible: true, scene: true };
function harness(initial = normal) {
  const state = { ...initial }, frames = [];
  let stamp = 0, seq = 0, pauses = 0;
  const callbacks = new Map();
  const hooks = { frame: () => {} };
  const loop = createRenderLoop({
    rate: boosted => storyFrameRate({ ...state, busy: state.busy || boosted }),
    now: () => stamp, request: fn => { callbacks.set(++seq, fn); return seq; },
    cancel: id => callbacks.delete(id),
    frame: (at, dt, fps) => { frames.push({ at, dt, fps }); hooks.frame(at, dt); },
    onPause: () => pauses++,
  });
  function step(time) {
    stamp = time;
    const ready = [...callbacks.values()];
    callbacks.clear();
    for (const callback of ready) callback(stamp);
  }
  return { state, frames, hooks, loop, step, get pending() { return callbacks.size; }, get pauses() { return pauses; } };
}

test('story mode policy pauses menu, background, loading, error, reading, lost context and AR', () => {
  assert.equal(storyFrameRate(normal), 30);
  for (const override of [{ playing:false }, { visible:false }, { menu:true }, { ar:true }, { lost:true }, { scene:false }, { reading:true }])
    assert.equal(storyFrameRate({ ...normal, busy:true, ...override }), 0);
  assert.equal(storyFrameRate({ ...normal, busy:true }), 60);
  assert.equal(storyFrameRate({ ...normal, reading:true, transition:true }), 60);
});

for (const hz of [60, 90, 120]) test(`idle and active frame caps on a ${hz} Hz display preserve elapsed scene time`, () => {
  for (const [busy, fps] of [[false,30],[true,60]]) {
    const h = harness({ ...normal, busy });
    h.loop.sync();
    for (let i=0; i<hz; i++) h.step(i*1000/hz);
    assert.ok(Math.abs(h.frames.length - fps) <= 1, `got ${h.frames.length} vs ${fps}`);
    assert.ok(h.frames.every(frame => frame.fps === fps));
    const elapsed = h.frames.reduce((n,f)=>n+f.dt,0);
    assert.ok(Math.abs(elapsed-h.frames.at(-1).at/1000)<1e-8);
    assert.equal(h.pending,1);
  }
});

test('pause cancels callbacks; resume starts with zero delta and never duplicates the loop', () => {
  const h = harness();
  h.loop.sync(); h.loop.sync();
  assert.equal(h.pending,1);
  h.step(0); h.step(34);
  h.state.menu=true; h.loop.sync();
  assert.equal(h.pending,0); assert.equal(h.pauses,1);
  h.step(10000);
  assert.equal(h.frames.length,2);
  h.state.menu=false; h.loop.sync(); h.loop.sync(); h.step(10016);
  assert.equal(h.frames.at(-1).dt,0);
  assert.equal(h.pending,1);
  h.state.visible=false;
  h.step(10033); // policy changes between scheduled callbacks
  assert.equal(h.pending,0);
});

test('tap or drag raises idle to 60 FPS immediately then returns to 30', () => {
  const h = harness();
  h.loop.sync(); h.step(0);
  h.loop.boost(); h.step(1000/60);
  assert.equal(h.frames.length,2);
  for(let i=2;i<60;i++) h.step(i*1000/60);
  assert.equal(h.frames.length,60);
  h.step(INTERACTION_BOOST_MS+1);
  assert.ok(h.frames.at(-1).dt <= .1);
  const n = h.frames.length;
  h.step(INTERACTION_BOOST_MS+1+1000/60);
  assert.equal(h.frames.length,n);
  h.step(INTERACTION_BOOST_MS+1+1000/30);
  assert.equal(h.frames.length,n+1);
});

test('reading sleeps until a navigation fade starts, and fades finish in both directions', () => {
  const h = harness({ ...normal, reading:true });
  const fade = createFadeTransition({ setOpacity() { h.state.transition=fade.active; h.loop.sync(); } });
  h.hooks.frame = (_,dt) => fade.update(dt);
  h.loop.sync(); assert.equal(h.pending,0);
  fade.start(() => { h.state.reading=false; });
  assert.equal(h.pending,1);
  for(let i=0;i<60;i++) h.step(i*1000/60);
  assert.equal(fade.active,false); assert.equal(h.state.reading,false);
  fade.start(() => { h.state.reading=true; });
  for(let i=60;i<120;i++) h.step(i*1000/60);
  assert.equal(fade.active,false); assert.equal(h.state.reading,true);
  assert.equal(h.pending,0);
});

test('no old elapsed time after AR or context loss; slow frame is clamped', () => {
  const h = harness();
  h.loop.sync(); h.step(0); h.step(500);
  assert.equal(h.frames.at(-1).dt,.1);
  for (const key of ['ar','lost']) {
    h.state[key]=true; h.loop.sync(); assert.equal(h.pending,0);
    h.state[key]=false; h.loop.sync(); h.step(h.frames.at(-1).at+6000);
    assert.equal(h.frames.at(-1).dt,0);
  }
});

test('shell playback lifecycle pauses and resumes audio without repeatedly stopping cues', async () => {
  const { readFileSync } = await import('node:fs');
  const { runInNewContext } = await import('node:vm');
  const shell = readFileSync(new URL('../core/story-shell.js', import.meta.url), 'utf8');
  const fn = shell.match(/const (menuOpen = .*)/)[1] + '\n' + shell.slice(shell.indexOf('  function syncPlayback()'), shell.indexOf('  function frame('));
  const played=[], narrated=[], calls=[];
  const context = {
    root:{dataset:{state:'playing'},inert:false}, document:{hidden:false}, pageSuspended:false,
    picker:{open:false}, puzzleOpen:false, ar:{busy:false,state:'idle'}, display:{lost:false}, audioPlaying:false, series:null,
    active:{reading:false,ambient:{update:(dt,enabled)=>calls.push(['ambient',dt,enabled])}},
    audio:{setPlaying: value=>played.push(value), setARActive: value=>calls.push(['arAudio',value])}, watchNarration:{setPlaying:value=>narrated.push(value)}, taps:{cancel:()=>calls.push('cancel')},
    cancelWatchHint:()=>calls.push('cancelWatchHint'),
    orbit:{release:()=>calls.push('release')}, loop:{sync:()=>calls.push('sync'),boost:()=>calls.push('boost')},
  };
  const sync=()=>runInNewContext(fn+'\nsyncPlayback();', context);
  sync(); sync();
  assert.deepEqual(played,[true]);
  for(const [obj,key] of [[context.picker,'open'],[context.root,'inert'],[context.document,'hidden'],[context.ar,'busy'],[context.display,'lost'],[context,'pageSuspended']]){
    obj[key]=true; sync(); sync(); obj[key]=false; sync();
  }
  context.root.dataset.state='loading'; sync();
  context.active.reading=true; context.root.dataset.state='playing'; sync();
  assert.deepEqual(played,[true,false,true,false,true,false,true,false,true,false,true,false,true,false,true]);
  assert.deepEqual(narrated,played,'narration uses the same foreground gate');
  assert.equal(calls.filter(c=>c==='cancel').length,7);
  assert.ok(calls.includes('cancelWatchHint'), 'foreground suspension clears the visual hint');
  assert.equal(calls.filter(c=>c==='boost').length,7);
  context.ar.busy=true; context.ar.state='active'; sync();
  assert.deepEqual(calls.filter(c=>Array.isArray(c)&&c[0]==='arAudio').at(-1), ['arAudio',true]);
  context.document.hidden=true; sync();
  assert.deepEqual(calls.filter(c=>Array.isArray(c)&&c[0]==='arAudio').at(-1), ['arAudio',false]);
  context.document.hidden=false; context.ar.state='ending'; sync();
  assert.deepEqual(narrated,played);
  assert.deepEqual(calls.filter(c=>Array.isArray(c)&&c[0]==='arAudio').at(-1), ['arAudio',false]);
  // A visible whole-story player may be paused while the renderer remains
  // available for its controls. Both audio channels must stay silent.
  context.ar.busy=false; context.ar.state='idle'; context.active.reading=false;
  context.series={playing:false}; sync(); sync();
  assert.equal(played.at(-1),false);
  const pausedCalls=played.length;
  context.series.playing=true; sync(); sync();
  assert.equal(played.length,pausedCalls+1);
  assert.equal(played.at(-1),true);
  context.series.playing=false; sync(); sync();
  assert.equal(played.length,pausedCalls+2);
  assert.equal(played.at(-1),false);
  assert.deepEqual(narrated,played);
});

test('resetClock discards time spent building or uploading a scene without creating another callback', () => {
  const h=harness({...normal,busy:true});
  h.loop.sync();h.step(0);h.step(17);
  h.loop.resetClock();h.loop.sync();assert.equal(h.pending,1);
  h.step(500);
  assert.equal(h.frames.at(-1).dt,0);
  h.step(517);
  assert.ok(Math.abs(h.frames.at(-1).dt-.017)<1e-9);
  h.loop.resetClock(); h.state.menu=true; h.loop.sync();
  assert.equal(h.pauses,1,'pause is still reported after resetting the clock');
});
