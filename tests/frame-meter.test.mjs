import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFrameMeter, isFpsView } from '../core/frame-meter.js';

// Just enough of a DOM element for the meter; text(label) reads its rows, a line per group.
function fakeElement() {
  return { hidden: true, className: '', textContent: '', children: [], ownerDocument: { createElement: fakeElement },
    append(...nodes) { this.children.push(...nodes); }, replaceChildren(...nodes) { this.children = nodes; } };
}
const text = label => label.children.map(group => group.children.map(row => row.children.map(cell => cell.textContent).join(' ')).join(' | ')).join('\n');

test('the frame meter opts in with view=fps', () => {
  const url = new URL('https://example.test/?area=princess-gallery');
  assert.equal(isFpsView(url), false);
  url.searchParams.set('view', 'drone');
  assert.equal(isFpsView(url), false);
  url.searchParams.set('view', 'fps');
  assert.equal(isFpsView(url), true);
});

test('the frame meter reports P95 on a rolling five-second window', () => {
  const label = fakeElement();
  const meter = createFrameMeter(label);
  meter.setActive(true);
  for (let stamp = 0; stamp < 1_000; stamp += 100) meter.sample(stamp);
  assert.equal(text(label), 'FPS …');
  for (let stamp = 1_000; stamp <= 5_000; stamp += 100) meter.sample(stamp);
  assert.equal(text(label), 'FPS 10.0 | Slowest 5% 10.0 (100.0 ms)');
  for (let stamp = 5_050; stamp <= 10_000; stamp += 50) meter.sample(stamp);
  assert.equal(text(label), 'FPS 20.0 | Slowest 5% 20.0 (50.0 ms)');
});

test('stopping the frame meter discards earlier frames and skips the pause interval', () => {
  const label = fakeElement();
  const meter = createFrameMeter(label);
  meter.sample(0);
  assert.equal(label.hidden, true);
  meter.setActive(true);
  meter.sample(100);
  meter.setActive(false);
  meter.sample(12_000);
  assert.equal(label.hidden, true);
  meter.setActive(true);
  assert.equal(label.hidden, false);
  for (let stamp = 13_000; stamp <= 13_760; stamp += 40) meter.sample(stamp);
  meter.sample(14_010);
  assert.match(text(label), /Slowest 5% 25\.0 \(40\.0 ms\)/);
});

test('extended metrics are opt-in, throttled and scene totals cached', () => {
  const label = fakeElement();
  const meter = createFrameMeter(label);
  let reads = 0, traversals = 0;
  const scene = { traverse(fn) { traversals++; fn({isMesh:true, geometry:{index:{count:30}}}); } };
  const read = () => { reads++; return { triangles: 120, calls: 4, geometries: 2, textures: 1, far: 115 }; };
  meter.sample(0, read, scene);
  assert.equal(reads, 0);
  meter.setActive(true);
  for (let stamp = 0; stamp <= 2000; stamp += 100) meter.sample(stamp, read, scene);
  assert.equal(reads, 2);
  assert.equal(traversals, 1);
  assert.deepEqual(text(label).split('\n').slice(1, 3), ['Drawn triangles 120 | Draw calls 4', 'Scene triangles 10 | Scene meshes 1'], 'a group of rows each');
  meter.setActive(false);
  meter.sample(3000, read, scene);
  assert.equal(reads, 2);
});

test('reset while visible excludes the suspended interval from FPS', () => {
  const label = fakeElement(), meter = createFrameMeter(label);
  meter.setActive(true);
  for(let stamp=0; stamp<=1000; stamp+=50) meter.sample(stamp);
  meter.reset();
  assert.equal(label.hidden,false);
  assert.equal(text(label),'FPS …');
  for(let stamp=10000;stamp<=11000;stamp+=50) meter.sample(stamp);
  assert.match(text(label), /FPS 20\.0/);
});

test('FPS diagnostics include adaptive graphics ratio, quality status and target rate', () => {
  const label=fakeElement(), meter=createFrameMeter(label);
  meter.setActive(true);
  for(let stamp=0;stamp<=1000;stamp+=50) meter.sample(stamp,()=>({graphicsMode:'Adaptive',pixelRatio:1.45,maxPixelRatio:1.75,graphicsStatus:'Stable'}),null,60);
  assert.match(text(label),/Graphics Adaptive \| Pixel ratio 1\.45 \/ 1\.75 \| Quality status Stable/);
  assert.match(text(label),/Target FPS 60 \| Frame time 50\.0 ms/);
});

test('FPS debug mode reports scene preparation timings only when supplied', () => {
  const label=fakeElement(), meter=createFrameMeter(label);meter.setActive(true);
  for(let stamp=0;stamp<=1000;stamp+=50) meter.sample(stamp,null,null,60,{buildMs:65.4,shaderMs:12.3,firstRenderMs:34.5});
  assert.match(text(label),/Scene build 65\.4 ms \| Shader submit 12\.3 ms \| First render 34\.5 ms/);
});
