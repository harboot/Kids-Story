import assert from 'node:assert/strict';
import { test } from 'node:test';
import { adaptStoryFraming } from '../core/story-framing.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { STORY_SCENE } from '../core/story-scene.js';

const frame = STORY_SCENE.framing;

test('landscape keeps the scene framing and camera distance', () => {
  for (const aspect of [1, 16 / 9, 21 / 9]) assert.deepEqual(adaptStoryFraming(frame, aspect), { framing: frame, distanceScale: 1 });
});

test('portrait widens the view up to the limit, then steps the camera back', () => {
  const tablet = adaptStoryFraming(frame, 3 / 4), phone = adaptStoryFraming(frame, 390 / 844);
  assert.ok(tablet.framing.verticalFov > frame.verticalFov && tablet.framing.verticalFov <= 80);
  assert.equal(phone.framing.verticalFov, 80);
  assert.ok(phone.distanceScale > 1 && phone.distanceScale <= 1.45);
  assert.ok(phone.framing.minVerticalFov <= phone.framing.verticalFov);
  // About 60% of the landscape width stays visible.
  const width = ({ framing, distanceScale }, aspect) => Math.tan(framing.verticalFov * Math.PI / 360) * aspect * distanceScale;
  const landscape = Math.tan(frame.verticalFov * Math.PI / 360) * frame.referenceAspect;
  assert.ok(Math.abs(width(phone, 390 / 844) / landscape - .6) < .01);
});

test('orbit distance scale moves the camera along its view line', () => {
  const orbit = createSceneOrbit({ position: [0, 4, 10], target: [0, 1, 0] });
  orbit.setDistanceScale(1.5);
  assert.deepEqual(orbit.pose().position, [0, 5.5, 15]);
  orbit.setDistanceScale(-1);
  assert.equal(orbit.distanceScale, 1.5);
});

test('long subject portrait framing widens the orbit only, not its distance or Human View',()=>{
  const long={...frame,portraitFovScale:1.28},aspect=390/844;
  const standard=adaptStoryFraming(frame,aspect),wider=adaptStoryFraming(long,aspect),human=adaptStoryFraming(long,aspect,{subjectFraming:false});
  assert.equal(wider.distanceScale,standard.distanceScale);
  assert.ok(wider.framing.verticalFov>standard.framing.verticalFov);
  assert.equal(human.framing.verticalFov,standard.framing.verticalFov);
  assert.equal(adaptStoryFraming(long,16/9).framing.verticalFov,frame.verticalFov);
});
