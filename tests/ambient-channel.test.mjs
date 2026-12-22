import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createAudio} from '../core/audio.js';

test('ambient cue scopes stop only their own notes and obey playing state',()=>{
  const original=globalThis.AudioContext,ended=[];
  class Node {
    gain={value:1,setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
    frequency=this.gain;
    connect(n){return n;}
    disconnect(){}
    start(){}
    stop(at){if(at===0)ended.push(this);}
  }
  globalThis.AudioContext=class{
    currentTime=0;state='running';destination={};
    createGain(){return new Node();}
    createOscillator(){return new Node();}
    addEventListener(){}
  };
  try{
    const audio=createAudio(),a=audio.createAmbientChannel(),b=audio.createAmbientChannel();
    const cue=[[60,{duration:1,level:.05}]];
    assert.equal(a.play(cue),false);
    audio.unlock();audio.setPlaying(true);
    assert.equal(a.active,true);assert.equal(a.play(cue),true);
    assert.equal(b.play(cue),true);assert.equal(audio.playCue(cue),true);
    a.stop();assert.equal(ended.length,1);
    a.stop();assert.equal(ended.length,1);
    audio.setPlaying(false);assert.equal(ended.length,3);
    assert.equal(a.active,false);assert.equal(a.play(cue),false);
  }finally{if(original===undefined)delete globalThis.AudioContext;else globalThis.AudioContext=original;}
});
