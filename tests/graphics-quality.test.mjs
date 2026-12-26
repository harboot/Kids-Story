import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createGraphicsQuality, graphicsLimits } from '../core/graphics-quality.js';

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

test('automatic graphics starts at High and never uses old saved preferences', () => {
  const phone = createGraphicsQuality({ touch:true,nativeRatio:3 });
  const desktop = createGraphicsQuality({ touch:false,nativeRatio:3 });
  assert.equal(phone.pixelRatio,1.75);
  assert.equal(phone.maxPixelRatio,1.75);
  assert.equal(desktop.pixelRatio,2);
  assert.equal(desktop.maxPixelRatio,2);
  assert.equal(phone.status,'Paused');
  assert.equal(phone.setMode,undefined);
  assert.equal(desktop.setMode,undefined);
});

test('the catalog no longer has a graphics mode choice', () => {
  const html = readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const shell = readFileSync(new URL('../core/story-shell.js',import.meta.url),'utf8');
  assert.doesNotMatch(html,/graphics-balanced|graphics-high|graphics-controls/);
  assert.doesNotMatch(shell,/bindGraphicsQuality|setGraphicsMode/);
  assert.match(html,/id="app-version"/);
});

test('automatic High reduces only after sustained slow frames, then gradually recovers', () => {
  const q = createGraphicsQuality({ touch:true,nativeRatio:3 });
  const run = simulate(q), initial=q.pixelRatio;
  run(3,35);
  assert.equal(q.pixelRatio,initial,'one transient window is not enough');
  run(3,35);
  assert.equal(q.pixelRatio,1.60,'one reduction step');
  run(50,25);
  assert.equal(q.pixelRatio,.75);
  run(90,60);
  assert.equal(q.pixelRatio,1.75);
});

test('stable or middling active FPS maintains current quality', () => {
  const q = createGraphicsQuality({ touch:true,nativeRatio:3 });
  const run = simulate(q);
  run(30,60); assert.equal(q.pixelRatio,1.75);
  run(6,35); assert.equal(q.pixelRatio,1.60);
  run(30,53); assert.equal(q.pixelRatio,1.60);
  run(5,60); assert.equal(q.pixelRatio,1.60,'recovery needs three fast windows');
  run(3,60); assert.equal(q.pixelRatio,1.70);
});

test('idle, navigation fades and long pauses do not cause false downsizing; ratio survives reset', () => {
  const q = createGraphicsQuality({ touch:true,nativeRatio:3 });
  const run = simulate(q), initial=q.pixelRatio;
  run(40,30,false);
  assert.equal(q.pixelRatio,initial);
  assert.equal(q.status,'Paused');
  run(3,35); q.resetSamples(); run(3,35);
  assert.equal(q.pixelRatio,initial);
  run(4,35);
  const adjusted=q.pixelRatio; assert.ok(adjusted < initial);
  q.resetSamples(); assert.equal(q.pixelRatio,adjusted);
  q.sample(100000,true); q.sample(106000,true);
  assert.equal(q.pixelRatio,adjusted);
});

test('ratio remains device capped and retains a reduced ratio on resize or DPR change', () => {
  assert.deepEqual(graphicsLimits(false,3),{min:.75,max:2});
  assert.deepEqual(graphicsLimits(true,3),{min:.75,max:1.75});
  assert.deepEqual(graphicsLimits(false,1),{min:.75,max:1});
  assert.deepEqual(graphicsLimits(true,.5),{min:.5,max:.5});
  const q = createGraphicsQuality({touch:true,nativeRatio:3});
  const run=simulate(q); run(6,35);
  assert.equal(q.pixelRatio,1.60);
  assert.equal(q.setDevicePixelRatio(2),true);
  assert.equal(q.pixelRatio,1.60);
  assert.equal(q.setDevicePixelRatio(1),true);
  assert.equal(q.pixelRatio,1);
  assert.equal(q.setDevicePixelRatio(1),false);
});
