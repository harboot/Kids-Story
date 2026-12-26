import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGraphicsQuality, graphicsLimits, GRAPHICS_KEY, GRAPHICS_MODES, bindGraphicsQuality } from '../core/graphics-quality.js';

function store(value) {
  let saved = value;
  return { getItem: key => key === GRAPHICS_KEY ? saved : null, setItem(key, value) { assert.equal(key, GRAPHICS_KEY); saved = value; } };
}
function simulate(quality) {
  let time = 0;
  return (seconds, fps, eligible = true) => {
    let changes = 0;
    for (let i=0; i<seconds*fps; i++) {
      time += 1000/fps;
      if (quality.sample(time, eligible)) changes++;
    }
    return changes;
  };
}

test('only Balanced and High, with safe defaults and persisted choice', () => {
  assert.deepEqual(GRAPHICS_MODES, ['balanced','high']);
  const storage = store('ultra'), q = createGraphicsQuality({ touch:true, nativeRatio:3, storage });
  assert.equal(q.mode,'balanced');
  assert.equal(q.pixelRatio,1.15);
  assert.equal(q.setMode('eco'),false);
  assert.equal(q.setMode('high'),true);
  assert.equal(q.pixelRatio,1.75);
  assert.equal(createGraphicsQuality({ touch:true,nativeRatio:3,storage }).mode,'high');
  assert.equal(q.setMode('high'),false);
  assert.equal(q.setMode('balanced'),true);
  assert.equal(q.pixelRatio,1.15);
  const blocked = createGraphicsQuality({ storage: { getItem(){ throw Error(); },setItem(){ throw Error(); } } });
  assert.equal(blocked.mode,'balanced');
  assert.equal(blocked.setMode('high'),true);
});

test('Balanced scales down only after sustained slow frames, then gradually recovers', () => {
  const q = createGraphicsQuality({ touch:true,nativeRatio:3,storage:store() });
  const run = simulate(q), initial=q.pixelRatio;
  run(3,35);
  assert.equal(q.pixelRatio,initial,'one transient window is not enough');
  run(4,35);
  assert.ok(q.pixelRatio < initial);
  run(30,25);
  assert.equal(q.pixelRatio,.75);
  run(60,60);
  assert.equal(q.pixelRatio,1.35);
});

test('idle at 30 FPS, long pause, and mode switches never cause false downsizing', () => {
  const q = createGraphicsQuality({ touch:true,nativeRatio:3,storage:store() });
  const run = simulate(q), initial=q.pixelRatio;
  run(40,30,false);
  assert.equal(q.pixelRatio,initial);
  run(3,35); q.resetSamples(); run(3,35);
  assert.equal(q.pixelRatio,initial);
  q.setMode('high'); run(60,20);
  assert.equal(q.pixelRatio,1.75);
  q.setMode('balanced');
  q.sample(100000,true); q.sample(106000,true);
  assert.equal(q.pixelRatio,initial);
});

test('resolution never exceeds device DPR, different limits for phones and desktop', () => {
  assert.equal(graphicsLimits('high',false,3).max,2);
  assert.equal(graphicsLimits('high',true,3).max,1.75);
  assert.equal(graphicsLimits('balanced',false,3).max,1.75);
  assert.equal(graphicsLimits('balanced',true,3).max,1.35);
  assert.equal(graphicsLimits('high',false,1).initial,1);
  assert.equal(graphicsLimits('balanced',true,.5).initial,.5);
  const q = createGraphicsQuality({ touch:true,nativeRatio:3,storage:store('high') });
  assert.equal(q.setDevicePixelRatio(1),true);
  assert.equal(q.pixelRatio,1);
  assert.equal(q.setDevicePixelRatio(1),false);
});

test('the two controls display the selected mode and persist immediately', () => {
  const button = () => ({ attributes:{}, setAttribute(name,value){ this.attributes[name]=value; }, addEventListener(_,fn){ this.click=fn; } });
  const balanced=button(), high=button(), storage=store('high'), q=createGraphicsQuality({storage});
  bindGraphicsQuality({balanced,high,getMode:()=>q.mode,setMode:q.setMode});
  assert.equal(high.attributes['aria-pressed'],'true');
  assert.equal(balanced.attributes['aria-pressed'],'false');
  balanced.click();
  assert.equal(balanced.attributes['aria-pressed'],'true');
  assert.equal(high.attributes['aria-pressed'],'false');
  assert.equal(storage.getItem(GRAPHICS_KEY),'balanced');
});
