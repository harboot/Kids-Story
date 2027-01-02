// Plays sounds.js: mute and volume are the app's own, water follows the faucets, everything
// shares one tiled room and a limiter. Nothing is rendered or played before it is needed.
import { renderScoreAside, SCORE_RATE } from '../../core/score.js';
import { BATH_TIME, renderRoom, SOUND_RATE, SOUNDS } from './sounds.js';

const MUTED = 'kids-story-muted', VOLUME = 'kids-story-volume', MUSIC = .8;

/** How loud each loop is, and how bright the water, for faucet levels (0 to 3) and a spill (0 to 1). */
export function waterMix(levels, water, spill = 0) {
  const open = levels.filter(Boolean), full = open.reduce((sum, level) => sum + [0, .05, .45, 1][level], 0);
  const thin = open.reduce((sum, level) => sum + [0, .8, .6, .2][level], 0);
  const places = levels.reduce((sum, level, i) => sum + level * (i - 1.5), 0), total = levels.reduce((sum, level) => sum + level, 0);
  return {
    stream: Math.min(.5, .34 * Math.sqrt(full)), trickle: Math.min(.7, .6 * Math.sqrt(thin)), pour: .55 * spill,
    pan: total ? places / total * .36 : 0,
    bright: 2200 + 1500 * Math.min(3, full), // a wider stream is brighter
    pitch: .9 + .28 * water, // and a fuller sink sounds higher
  };
}

export function createFaucetAudio({ onChange = () => {} } = {}) {
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
  let muted = false, volume = .96, context = null, master, effects, music = null, water = null, rendering = null;
  try {
    muted = localStorage.getItem(MUTED) === '1';
    const saved = localStorage.getItem(VOLUME);
    if (saved !== null && saved !== '' && Number.isFinite(Number(saved))) volume = Math.min(1, Math.max(0, Number(saved) / 100));
  } catch { /* the button still works without storage */ }
  const samples = new Map(), buffers = new Map();

  // One sound per step, so the page keeps answering while they are made.
  async function prepare() {
    for (const [name, render] of Object.entries(SOUNDS)) {
      if (samples.has(name) || buffers.has(name)) continue;
      samples.set(name, render());
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  }
  function buffer(name) {
    if (!buffers.has(name)) {
      if (!samples.has(name)) samples.set(name, SOUNDS[name]());
      buffers.set(name, toBuffer(samples.get(name), SOUND_RATE));
      samples.delete(name);
    }
    return buffers.get(name);
  }
  function toBuffer(channels, rate, outputRate = rate) {
    const length = Math.max(1, Math.round(channels[0].length * outputRate / rate));
    const result = context.createBuffer(2, length, outputRate);
    channels.forEach((channel, i) => {
      const out = result.getChannelData(i);
      if (outputRate === rate) { out.set(channel); return; }
      // Preserve the impulse's duration and reflection timings at the device rate.
      for (let frame = 0; frame < length; frame++) {
        const at = Math.min(channel.length - 1, frame * rate / outputRate);
        const lower = Math.floor(at), upper = Math.min(channel.length - 1, lower + 1);
        out[frame] = channel[lower] + (channel[upper] - channel[lower]) * (at - lower);
      }
    });
    return result;
  }
  const gain = value => { const node = context.createGain(); node.gain.value = value; return node; };
  const loop = (source, target) => { const node = context.createBufferSource(); node.buffer = source; node.loop = true; node.connect(target); node.start(); return node; };
  const slide = (param, value, time = .09) => param.setTargetAtTime(value, context.currentTime, time);

  function open() {
    context = new Context();
    master = gain(muted ? 0 : volume);
    // Several sounds at once never crackle.
    const limiter = context.createDynamicsCompressor();
    Object.entries({ threshold: -8, knee: 6, ratio: 12, attack: .003, release: .2 }).forEach(([key, value]) => { limiter[key].value = value; });
    limiter.connect(master).connect(context.destination);
    effects = gain(1); effects.connect(limiter);
    // Unlike BufferSource, ConvolverNode requires an impulse at the context's
    // actual sample rate (often 44.1 or 48 kHz, not our 32 kHz source).
    // The dry mix stays connected even if a device cannot provide reverb.
    try {
      const room = context.createConvolver(), echo = gain(.22);
      room.buffer = toBuffer(renderRoom(), SOUND_RATE, context.sampleRate);
      effects.connect(room).connect(echo).connect(limiter);
    } catch (error) {
      console.warn('Faucet room reverb unavailable; using dry audio.', error);
    }
    const tone = context.createBiquadFilter(), pan = context.createStereoPanner?.() ?? gain(1);
    tone.type = 'lowpass'; tone.Q.value = .3; tone.connect(pan).connect(effects);
    water = { tone, pan, loops: {} };
    for (const name of ['stream', 'trickle', 'pour']) {
      const level = gain(0);
      level.connect(name === 'pour' ? effects : tone);
      water.loops[name] = { level, source: loop(buffer(name), level) };
    }
    music = { level: gain(0) };
    music.level.connect(limiter);
  }
  function startMusic() {
    if (rendering || !context) return;
    rendering = renderScoreAside(BATH_TIME).then(({ left, right }) => {
      loop(toBuffer([left, right], SCORE_RATE), music.level);
      slide(music.level.gain, MUSIC, .8);
    }).catch(() => {}); // the game works without its tune
  }
  const ready = () => context && !muted && context.state === 'running';
  function setMuted(next) {
    muted = next;
    try { localStorage.setItem(MUTED, muted ? '1' : '0'); } catch { /* only for this page */ }
    if (context) slide(master.gain, muted ? 0 : volume, .03);
    onChange(muted);
  }
  return {
    get muted() { return muted; },
    prepare,
    /** Call from a tap: browsers allow sound only then. */
    unlock() {
      if (!Context) return;
      try {
        if (!context) open();
        context.resume().catch(() => {});
        startMusic();
      } catch (error) {
        console.warn('Faucet audio could not be initialized.', error);
        context?.close().catch(() => {});
        context = null; // Silent, but playable. A later user tap can retry.
      }
    },
    toggle() { setMuted(!muted); if (!muted) this.unlock(); },
    play(name) {
      if (!ready() || !Object.hasOwn(SOUNDS, name)) return false;
      const source = context.createBufferSource();
      source.buffer = buffer(name); source.connect(effects);
      source.onended = () => source.disconnect();
      source.start();
      return true;
    },
    water(levels, height, spill = 0) {
      if (!context) return;
      const mix = waterMix(levels, height, spill);
      for (const [name, { level, source }] of Object.entries(water.loops)) { slide(level.gain, mix[name]); slide(source.playbackRate, mix.pitch, .2); }
      slide(water.tone.frequency, mix.bright);
      if (water.pan.pan) slide(water.pan.pan, mix.pan);
    },
    quiet() { this.water([0, 0, 0, 0], 0); },
    /** A film's words and sounds stand above the tune. */
    duck(on) { if (context && rendering) slide(music.level.gain, on ? MUSIC * .55 : MUSIC, .3); },
    pause() { context?.suspend().catch(() => {}); },
    resume() { context?.resume().catch(() => {}); },
  };
}
