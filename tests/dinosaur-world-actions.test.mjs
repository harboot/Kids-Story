import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createDinosaurActions} from '../stories/dinosaur-world/dinosaur-engine.js';
test('every tap cycles through the three actions, even during another action',()=>{
  const sounds=[],actions=createDinosaurActions(['nod','stomp','eat'],s=>sounds.push(s));
  for(let i=0;i<4;i++){actions.tap();actions.update(.3);assert.equal(actions.current,i%3);}
  assert.deepEqual(sounds,['nod','stomp','eat','nod']);
  actions.reset();assert.deepEqual(actions.weights,[0,0,0]);actions.tap();assert.equal(actions.current,0);
});
