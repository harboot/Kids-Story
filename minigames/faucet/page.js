import * as THREE from '../../vendor/three.module.min.js';
import { initLanguage, translatePage, t } from '../../core/i18n.js';
import { createRenderLoop } from '../../core/render-loop.js';
import { configureStoryRenderer, nativeAntialias } from '../../core/render-profile.js';
import { createFaucetGame, ROUND_SECONDS } from './game.js';
import { buildFaucetScene } from './scene.js';

initLanguage();translatePage(document);
document.title=t('faucet.title')+' | HARBOOT';
const $=id=>document.getElementById(id);
const canvas=$('picture'), game=$('game'), cover=$('cover'), start=$('start'), timer=$('timer'), fill=$('fill'), gauge=$('gauge');
const state=createFaucetGame();
const sound=$('sound'), soundImage=sound.querySelector('img');
let muted=false, audio=null, noiseGain=null, masterGain=null, lost=false;
let masterVolume=.96;
try { muted=localStorage.getItem('kids-story-muted')==='1';const v=localStorage.getItem('kids-story-volume');if(v!==null&&Number.isFinite(Number(v))) masterVolume=Math.max(0,Math.min(1,Number(v)/100)); } catch {}
function updateSound(){
  soundImage.src=muted?'../../assets/icons/story/sound-muted.webp':'../../assets/icons/story/sound-on.webp';
  sound.setAttribute('aria-label',t(muted?'sound.unmute':'sound.mute'));
  if(masterGain)masterGain.gain.setTargetAtTime(muted?0:masterVolume,audio.currentTime,.04);
}
function enableAudio(){
  if(audio){audio.resume().catch(()=>{});return;}
  try {
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    audio=new Audio();masterGain=audio.createGain();masterGain.gain.value=muted?0:masterVolume;masterGain.connect(audio.destination);
    const buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
    const samples=buffer.getChannelData(0);let prev=0;
    for(let i=0;i<samples.length;i++){prev=.72*prev+.28*(Math.random()*2-1);samples[i]=prev*.9;}
    const source=audio.createBufferSource();source.buffer=buffer;source.loop=true;
    const filter=audio.createBiquadFilter();filter.type='bandpass';filter.frequency.value=1600;filter.Q.value=.45;
    noiseGain=audio.createGain();noiseGain.gain.value=0;
    source.connect(filter).connect(noiseGain).connect(masterGain);source.start();
    audio.resume().catch(()=>{});
  }catch{audio=null;noiseGain=null;masterGain=null;}
}
function waterSound(flow){if(noiseGain)noiseGain.gain.setTargetAtTime(Math.min(.20,.12*flow),audio.currentTime,.085);}
function clickSound(closed){
  if(!audio||muted||audio.state!=='running')return;
  const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
  osc.type='sine';osc.frequency.setValueAtTime(closed?590:310,now);osc.frequency.exponentialRampToValueAtTime(closed?850:180,now+.07);
  gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(.045,now+.009);gain.gain.exponentialRampToValueAtTime(.001,now+.09);
  osc.connect(gain).connect(masterGain);osc.start(now);osc.stop(now+.10);
}
sound.addEventListener('click',()=>{muted=!muted;if(!muted)enableAudio();updateSound();});updateSound();
function fail(){
  lost=true;cover.hidden=false;$('medal').textContent='💧';
  $('heading').textContent=t('faucet.title');$('message').textContent=t('display.failed');
  $('steps').hidden=true;start.disabled=true;waterSound(0);
}
try {
  const renderer=new THREE.WebGLRenderer({canvas,antialias:nativeAntialias({touch:matchMedia('(pointer:coarse)').matches,nativeRatio:devicePixelRatio,width:canvas.clientWidth,height:canvas.clientHeight,memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency}),powerPreference:'high-performance'});
  configureStoryRenderer(THREE,renderer);
  // Static architecture shadow map. Faucet handle rotation needs no shadow
  // refresh; water effects never cast shadows.
  const {scene,faucets,reset,update}=buildFaucetScene(THREE);
  renderer.shadowMap.needsUpdate=true;
  const camera=new THREE.OrthographicCamera(-6,6,4,-4,.1,100);
  camera.position.set(0,9.4,12.8);camera.lookAt(0,1.15,0);
  const buttons=faucets.map((f,i)=>{
    const el=document.createElement('button');el.type='button';el.className='target';
    el.setAttribute('aria-label',t('faucet.target',{number:i+1}));el.disabled=true;
    el.addEventListener('click',()=>{if(state.tap(i)){clickSound(state.levels[i]===0);syncHud();}});
    $('targets').append(el);return el;
  });
  const p=new THREE.Vector3();
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const aspect=w/h,halfH=Math.max(4.05,5.88/aspect),halfW=halfH*aspect;
    camera.left=-halfW;camera.right=halfW;camera.top=halfH;camera.bottom=-halfH;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    renderer.setDrawingBufferSize(w,h,Math.min(devicePixelRatio||1,1.5));
    for(let i=0;i<buttons.length;i++){
      p.copy(faucets[i].anchor).project(camera);
      const px=w/(halfW*2);
      Object.assign(buttons[i].style,{left:((p.x*.5+.5)*w)+'px',top:((.5-p.y*.5)*h)+'px',
        width:(2.20*px)+'px',height:(2.90*px)+'px'});
    }
    if(!document.hidden&&!lost)renderer.render(scene,camera);
  }
  let endAt=0;
  function syncHud(){
    const secs=Math.ceil(ROUND_SECONDS-state.time),percent=Math.round(state.water*100);
    if(timer.textContent!==String(secs))timer.textContent=String(secs);
    if(gauge.getAttribute('aria-valuenow')!==String(percent)){fill.style.width=percent+'%';gauge.setAttribute('aria-valuenow',percent);}
    if(game.dataset.danger!==String(percent>=78))game.dataset.danger=String(percent>=78);
    for(let i=0;i<4;i++){
      const disabled=state.state!=='playing'||state.levels[i]===0;
      if(buttons[i].disabled!==disabled)buttons[i].disabled=disabled;
      if(buttons[i].dataset.level!==String(state.levels[i])){buttons[i].dataset.level=String(state.levels[i]);buttons[i].setAttribute('aria-label',t('faucet.target',{number:i+1})+' · '+state.levels[i]);}
    }
  }
  function result(){
    endAt=performance.now()+650; waterSound(0);syncHud();
  }
  function showResult(){
    cover.hidden=false;cover.dataset.result=state.state;$('steps').hidden=true;
    $('medal').textContent=state.state==='won'?'⭐ ⭐ ⭐':'💦';
    $('heading').textContent=t(state.state==='won'?'faucet.won':'faucet.lost');
    $('message').textContent=t(state.state==='won'?'faucet.stopped':'faucet.again',{count:state.stopped});
    $('action').textContent=t('faucet.replay');$('start-icon').src='../../assets/icons/navigation/replay.webp';
    start.disabled=false;start.focus({preventScroll:true});endAt=0;
  }
  // The same on-screen layout works on both portrait and landscape displays.
  // Use core's display-aligned loop and pause the challenge while hidden.
  const loop=createRenderLoop({
    rate:()=>!document.hidden&&!lost&&(state.state==='playing'||endAt)?60:0,
    frame(stamp,dt){
      if(state.state==='playing'){
        state.step(dt);syncHud();waterSound(state.totalFlow());
        if(state.state!=='playing')result();
      }
      update(state,dt,stamp);renderer.render(scene,camera);
      if(endAt&&stamp>=endAt)showResult();
    },
    onPause:()=>waterSound(0)
  });
  start.addEventListener('click',()=>{
    enableAudio();endAt=0;state.start();reset();delete cover.dataset.result;cover.hidden=true;syncHud();loop.resetClock();loop.sync();
  });
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();fail();loop.stop();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){waterSound(0);if(audio)audio.suspend().catch(()=>{});}else if(audio&&state.state==='playing')audio.resume().catch(()=>{});loop.sync();});
  window.addEventListener('pagehide',()=>{loop.stop();waterSound(0);});
  window.addEventListener('pageshow',()=>loop.sync());
  new ResizeObserver(resize).observe(canvas);
  update(state,0,0);resize();syncHud();start.disabled=false;
}catch(error){console.error(error);fail();}
