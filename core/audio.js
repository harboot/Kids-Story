import { onLanguageChange, t } from './i18n.js';
import { spatialMix } from './spatial-audio.js';
import { isBandScore, renderScoreAside, SCORE_RATE } from './score.js';
const muteKey = 'kids-story-muted';
const minVolume = 0.0001;
const volumeKey = 'kids-story-volume';
const defaultVolume = 96; // 50% above previous .64 gain.
const musicDuckRatio = .22;
const musicVolume = 0.55;
const maxBandLoops = 3;
const sampleRate = 24000;
const frequency = pitch => 440 * 2 ** ((pitch - 69) / 12);

// Cache one second of deterministic noise per context; short cues reuse it.
const noiseBuffers = new WeakMap();
function noiseSource(context) {
  let buffer = noiseBuffers.get(context);
  if (!buffer) {
    const rate = context.sampleRate || sampleRate;
    buffer = context.createBuffer(1, rate, rate);
    const data = buffer.getChannelData(0);
    let seed = 0x6d2b79f5;
    for (let i = 0; i < data.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      data[i] = seed / 2147483648 - 1;
    }
    noiseBuffers.set(context, buffer);
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

function tone(context, destination, at, pitch, { endPitch = pitch, duration, level, attack = 0.012, wave = 'sine', filter = 'bandpass', q = .8 }) {
  const noisy = wave === 'noise';
  // Graceful fallback for limited Web Audio implementations.
  if (noisy && (!context.createBuffer || !context.createBiquadFilter)) return null;
  const oscillator = noisy ? noiseSource(context) : context.createOscillator();
  const envelope = context.createGain();
  let shaping;
  if (noisy) {
    shaping = context.createBiquadFilter();
    shaping.type = filter;
    shaping.Q.value = q;
    shaping.frequency.setValueAtTime(frequency(pitch), at);
    if (endPitch !== pitch) shaping.frequency.exponentialRampToValueAtTime(frequency(endPitch), at + duration * .8);
  } else {
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency(pitch), at);
    if (endPitch !== pitch) oscillator.frequency.exponentialRampToValueAtTime(frequency(endPitch), at + duration * .8);
  }
  envelope.gain.setValueAtTime(minVolume, at);
  envelope.gain.linearRampToValueAtTime(level, at + attack);
  envelope.gain.exponentialRampToValueAtTime(minVolume, at + duration);
  if (shaping) oscillator.connect(shaping).connect(envelope);
  else oscillator.connect(envelope);
  envelope.connect(destination);
  oscillator.start(at);
  oscillator.stop(at + duration);
  return { oscillator, envelope, shaping };
}

const jumpCue = [[60, { endPitch: 77, duration: 0.17, level: 0.22, wave: 'triangle' }]];
const interactCue = [
  [57, { endPitch: 52, duration: 0.095, level: 0.13, attack: 0.008, wave: 'sine' }],
  [76, { duration: 0.16, level: 0.08 }, 0.045],
];

const stepCue = [
  [46, { endPitch: 29, duration: 0.065, level: 0.042, attack: 0.006, wave: 'triangle' }],
  [66, { endPitch: 41, duration: 0.035, level: 0.012, attack: 0.005, wave: 'triangle' }],
];
const effects = { jump: jumpCue, interact: interactCue, step: stepCue };

function renderLoop(OfflineContext, { beat, beatsPerBar = 4, bars, accompaniment = [], melody = [], rhythm = [] }) {
  const barDuration = beatsPerBar * beat;
  const context = new OfflineContext(1, Math.round(barDuration * bars.length * sampleRate), sampleRate);
  const output = context.destination;
  bars.forEach((bar, index) => {
    const start = index * barDuration;
    function play(offset, pitch, part) {
      const at = start + (offset + (part.offset ?? 0)) * beat + (part.delay ?? 0);
      tone(context, output, at, pitch + (part.transpose ?? 0), { ...part, duration: part.duration * beat });
    }

    for (const part of accompaniment) {
      part.voices.forEach((voice, index) => play(index * (part.spread ?? 0), bar.chord[voice], part));
    }
    for (const [offset, pitch, noteDuration] of bar.melody ?? []) {
      // Older scores use [offset, pitch]; new scores may also provide duration.
      for (const part of melody) {
        play(offset, pitch, { ...part, duration: noteDuration ?? part.duration });
      }
    }
    for (const part of rhythm) {
      for (const [offset, pitch] of part.notes) play(offset, pitch, part);
    }
  });
  return context.startRendering();
}

// A score for several instruments (core/score.js) as a stereo loop.
async function renderBand(context, score) {
  const { left, right } = await renderScoreAside(score);
  const buffer = context.createBuffer(2, left.length, SCORE_RATE);
  buffer.getChannelData(0).set(left);
  buffer.getChannelData(1).set(right);
  return buffer;
}

export function createAudio(button, volumeSlider, volumeDisplay) {
  const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
  const OfflineContext = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  let muted = false;
  let volume = defaultVolume, ducked = false;
  // Headless gameplay has fixed default audio; legacy controls may opt in to preferences.
  if (button || volumeSlider) try {
    muted = localStorage.getItem(muteKey) === '1';
    const saved = volumeSlider ? localStorage.getItem(volumeKey) : null;
    if (saved != null && saved !== '' && Number.isFinite(Number(saved))) volume = Math.max(0, Math.min(100, Math.round(Number(saved))));
  } catch {
    // The sound control still works when storage is unavailable.
  }

  let context;
  let master;
  const buffers = new WeakMap();
  const bandScores = []; // a band's loop takes several MB: only the latest few stay
  const cues = new Set();
  const spatialGroups = new Set();
  let listener = null;
  let score;
  let track;
  let playing = false;
  let rendering = false;

  function syncButton() {
    if(!button)return;
    button.setAttribute('aria-pressed', String(muted));
    const label = t(muted ? 'sound.unmute' : 'sound.mute');
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  if (button) onLanguageChange(syncButton);

  function syncVolume() {
    if (volumeSlider) {
      volumeSlider.value = String(volume);
      volumeSlider.setAttribute('aria-valuetext', volume + '%');
    }
    if (volumeDisplay) volumeDisplay.textContent = volume + '%';
    if (master) master.gain.setTargetAtTime(muted ? minVolume : volume / 100, context.currentTime, .015);
  }
  function setVolume(value) {
    if (!Number.isFinite(Number(value))) return;
    volume = Math.max(0, Math.min(100, Math.round(Number(value))));
    syncVolume();
    try { localStorage.setItem(volumeKey, String(volume)); } catch {}
  }
  function setMusicDuck(active) {
    active = Boolean(active);
    if (ducked === active) return;
    ducked = active;
    if (track && !track.stopping) track.gain.gain.setTargetAtTime(musicVolume * (ducked ? musicDuckRatio : 1), context.currentTime, .06);
  }
  function unlock() {
    if (!AudioContext || muted) return;
    let opening;
    try {
      if (!context) {
        opening = new AudioContext();
        const gain = opening.createGain();
        gain.gain.value = volume / 100;
        gain.connect(opening.destination);
        opening.addEventListener('statechange', syncMusic);
        context = opening;
        master = gain;
      }
      if (context.state === 'running') syncMusic();
      else context.resume().then(syncMusic, () => {});
    } catch {
      if (!context) opening?.close?.().catch(() => {});
      if(button)button.hidden = true;
    }
  }

  function stopMusic() {
    if (!track || track.stopping) return;
    // Hold the slot through the fade so a replacement starts after this track ends.
    track.stopping = true;
    const now = context.currentTime;
    if (context.state === 'running') {
      track.gain.gain.setTargetAtTime(minVolume, now, 0.01);
      track.source.stop(now + 0.06);
    } else {
      track.source.stop(now);
    }
  }

  async function renderMusic(requested) {
    if (!isBandScore(requested)) {
      buffers.set(requested, await renderLoop(OfflineContext, requested));
      return;
    }
    buffers.set(requested, await renderBand(context, requested));
    bandScores.push(requested);
    if (bandScores.length > maxBandLoops) buffers.delete(bandScores.shift());
  }

  function startMusic(buffer) {
    const gain = context.createGain();
    const source = context.createBufferSource();
    gain.gain.value = musicVolume * (ducked ? musicDuckRatio : 1);
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain).connect(master);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      track = null;
      syncMusic();
    };
    source.start();
    track = { source, gain, stopping: false };
  }

  function canPlayMusic() {
    return playing && !muted && score && context?.state === 'running';
  }

  function syncMusic() {
    if (!playing || muted || !score) {
      stopMusic();
      return;
    }
    if (!canPlayMusic() || track || (!OfflineContext && !isBandScore(score))) return;

    const buffer = buffers.get(score);
    if (buffer) {
      startMusic(buffer);
      return;
    }
    if (rendering) return;

    // Defer node setup and render one loop at a time when switching areas.
    const requested = score;
    rendering = true;
    setTimeout(async () => {
      try {
        if (canPlayMusic() && score === requested) {
          await renderMusic(requested);
        }
      } catch {
        // Background music is optional when offline audio rendering fails.
      } finally {
        rendering = false;
        if (score !== requested || buffers.has(requested)) syncMusic();
      }
    }, 0);
  }

  function setPlaying(active) {
    playing = active;
    if (!active) { stopCues(); stopNarration(); setMusicDuck(false); globalThis.speechSynthesis?.cancel?.(); }
    syncMusic();
  }

  function setScore(next) {
    if (score === next) return;
    stopMusic();
    stopCues();
    setMusicDuck(false);
    score = next;
    syncMusic();
  }

  // The group gain and stereo pan are shared by all notes in one effect.
  // Existing effects without a source remain centered and unchanged.
  function setListener(position, right) {
    listener = position ? {x:position.x,y:position.y,z:position.z,rightX:right?.x,rightZ:right?.z} : null;
    for (const group of spatialGroups) {
      const mix = spatialMix(listener, group.source);
      if(Math.abs(mix.gain-group.mix.gain)>.005 || mix.gain===0&&group.mix.gain!==0){
        group.gain.gain.setTargetAtTime(mix.gain,context.currentTime,.04);
        group.mix.gain=mix.gain;
      }
      if(group.pan&&Math.abs(mix.pan-group.mix.pan)>.01){
        group.pan.pan.setTargetAtTime(mix.pan,context.currentTime,.04);
        group.mix.pan=mix.pan;
      }
    }
  }

  function releaseSpatial(group) {
    if(!group || group.remaining>0)return;
    spatialGroups.delete(group);
    group.gain.disconnect();
    group.pan?.disconnect();
  }

  function playCue(notes, source, scope = null) {
    if (muted || !master || context.state !== 'running') return false;
    const now = context.currentTime + 0.004;
    let group, destination=master;
    if(source){
      const mix=spatialMix(listener,source);
      if(mix.gain<=.001||spatialGroups.size>=24)return false;
      const gain=context.createGain(),pan=context.createStereoPanner?.();
      gain.gain.value=mix.gain;
      if(pan){pan.pan.value=mix.pan;gain.connect(pan).connect(master);}
      else gain.connect(master);
      group={source:{...source},gain,pan,mix,remaining:0};
      spatialGroups.add(group);destination=gain;
    }
    let played = false;
    for (const [pitch, note, offset = 0] of notes) {
      const cue = tone(context, destination, now + offset, pitch, note);
      if (!cue) continue;
      played = true;
      if(group){group.remaining++;cue.group=group;}
      cue.scope = scope;
      cues.add(cue);
      cue.oscillator.onended = () => releaseCue(cue);
    }
    if(group&&!played)releaseSpatial(group);
    return played;
  }

  function releaseCue(cue) {
    if(!cues.delete(cue))return;
    cue.oscillator.onended = null;
    cue.oscillator.disconnect();
    cue.envelope.disconnect();
    cue.shaping?.disconnect();
    if(cue.group){cue.group.remaining--;releaseSpatial(cue.group);}
  }

  function stopCues(scope) {
    for (const cue of cues) {
      if (scope !== undefined && cue.scope !== scope) continue;
      try {
        cue.oscillator.stop(context.currentTime);
      } catch {
        // A cue may have ended while entering the menu.
      }
      releaseCue(cue);
    }
  }

  // Ambient emitters use the same master, mute and pause rules as the
  // rest of the story. Each scene owns a scope it can silence on replay/leave
  // without interrupting unrelated tap reactions.
  function createAmbientChannel() {
    const scope = {};
    return {
      get active() { return playing && !muted && context?.state === 'running'; },
      play(notes, source) { return playing ? playCue(notes, source, scope) : false; },
      stop() { stopCues(scope); },
    };
  }

  function effect(name) {
    return playCue(effects[name] ?? interactCue);
  }

  if (AudioContext) {
    syncButton();
    if(button)button.hidden = false;
    syncVolume();
    volumeSlider?.addEventListener('input', () => setVolume(volumeSlider.value));
    button?.addEventListener('click', () => {
      muted = !muted;
      try {
        localStorage.setItem(muteKey, muted ? '1' : '0');
      } catch {
        // Keep the in-memory preference for this page.
      }
      syncButton();
      if (muted) { stopCues(); stopNarration(); globalThis.speechSynthesis?.cancel?.(); }
      syncVolume();
      unlock();
      syncMusic();
    });
  }

  // Speaks a short word with the browser's speech synthesis (ABC Land's letter names),
  // after `delay` seconds. Silent when muted, hidden, or without an English voice.
  let speechTimer = 0;
  globalThis.speechSynthesis?.getVoices?.(); // some browsers load their voices on first ask
  const voiceCode = v => v.lang?.toLowerCase().replace('_', '-') ?? '';
  const englishVoice = voices => voices.find(v => voiceCode(v) === 'en-us' && v.localService) ?? voices.find(v => voiceCode(v) === 'en-us') ?? voices.find(v => voiceCode(v).startsWith('en'));
  function speak(text, { lang = 'en', fallback, rate = .8, pitch = 1.15, delay = 0 } = {}) {
    const speech = globalThis.speechSynthesis, Utterance = globalThis.SpeechSynthesisUtterance;
    if (muted || !playing || !speech || !Utterance || typeof text !== 'string' || !text) return false;
    const voices = speech.getVoices?.() ?? [], code = voiceCode;
    const english = () => englishVoice(voices);
    // Old Android calls its Indonesian voice "in".
    const own = () => voices.find(v => code(v).startsWith(lang)) ?? (lang === 'id' ? voices.find(v => code(v).startsWith('in')) : undefined);
    let voice = lang === 'en' ? english() : own();
    if (!voice && fallback) { voice = english(); text = fallback; }
    if (!voice) return false;
    clearTimeout(speechTimer);
    speech.cancel();
    const say = () => {
      if (muted || !playing) return;
      const words = new Utterance(text);
      Object.assign(words, { voice, lang: voice.lang, rate, pitch, volume: Math.max(.2, volume / 100) });
      speech.speak(words);
    };
    if (delay > 0) speechTimer = setTimeout(say, delay * 1000); else say();
    return true;
  }

  // Reads English sentences aloud (core/narration.js) with the music turned down until
  // the last one ends. False when it cannot speak (yet): muted, not playing, no voice.
  let narrating = null; // the utterances; keeping them also keeps their events alive in Chrome
  function narrate(sentences, { rate = .9, pitch = 1.05 } = {}) {
    const speech = globalThis.speechSynthesis, Utterance = globalThis.SpeechSynthesisUtterance;
    if (muted || !playing || !speech || !Utterance || !sentences.length) return false;
    const voice = englishVoice(speech.getVoices?.() ?? []);
    if (!voice) return false;
    stopNarration();
    clearTimeout(speechTimer);
    if (speech.speaking || speech.pending) speech.cancel();
    const run = narrating = sentences.map(text => Object.assign(new Utterance(text), { voice, lang: voice.lang, rate, pitch, volume: Math.max(.2, volume / 100) }));
    const done = () => { if (narrating === run) { narrating = null; setMusicDuck(false); } };
    run.at(-1).onend = done;
    for (const words of run) words.onerror = done; // also when a letter's name interrupts it
    setMusicDuck(true);
    for (const words of run) speech.speak(words);
    return true;
  }
  function stopNarration() {
    if (!narrating) return;
    narrating = null;
    setMusicDuck(false);
    globalThis.speechSynthesis?.cancel?.();
  }

  return { unlock, narrate, stopNarration, setScore, setPlaying, effect, playCue, setVolume, setMusicDuck, setListener, speak, createAmbientChannel };
}

