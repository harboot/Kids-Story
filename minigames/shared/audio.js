// Plays a mini game's sounds.js: mute and volume are the app's own, everything shares one
// limiter. Nothing is rendered or played before it is needed.
import { renderScoreAside, SCORE_RATE } from '../../core/score.js';
import { SOUND_RATE } from './synth.js';

const MUTED = 'kids-story-muted', VOLUME = 'kids-story-volume', MUSIC = .8;

/**
 * sounds: name to renderer (synth.js). tune: a score for core/score.js. room: renders the echo of
 * the place, or null. setup({ context, effects, gain, loop, buffer, slide }) adds a game's own loops.
 */
export function createGameAudio({ sounds, tune, room: renderRoom = null, setup = () => {}, onChange = () => {} }) {
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
  let muted = false, volume = .96, context = null, master, effects, music = null, rendering = null;
  try {
    muted = localStorage.getItem(MUTED) === '1';
    const saved = localStorage.getItem(VOLUME);
    if (saved !== null && saved !== '' && Number.isFinite(Number(saved))) volume = Math.min(1, Math.max(0, Number(saved) / 100));
  } catch { /* the button still works without storage */ }
  const samples = new Map(), buffers = new Map();

  // One sound per step, so the page keeps answering while they are made.
  async function prepare() {
    for (const [name, render] of Object.entries(sounds)) {
      if (samples.has(name) || buffers.has(name)) continue;
      samples.set(name, render());
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  }
  function buffer(name) {
    if (!buffers.has(name)) {
      if (!samples.has(name)) samples.set(name, sounds[name]());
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
  const slide = (param, value, time = .09) => context && param.setTargetAtTime(value, context.currentTime, time);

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
    if (renderRoom) try {
      const room = context.createConvolver(), echo = gain(.22);
      room.buffer = toBuffer(renderRoom(), SOUND_RATE, context.sampleRate);
      effects.connect(room).connect(echo).connect(limiter);
    } catch (error) {
      console.warn('Mini game reverb unavailable; using dry audio.', error);
    }
    setup({ context, effects, gain, loop, buffer, slide });
    music = { level: gain(0) };
    music.level.connect(limiter);
  }
  function startMusic() {
    if (rendering || !context) return;
    rendering = renderScoreAside(tune).then(({ left, right }) => {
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
        console.warn('Mini game audio could not be initialized.', error);
        context?.close().catch(() => {});
        context = null; // Silent, but playable. A later user tap can retry.
      }
    },
    toggle() { setMuted(!muted); if (!muted) this.unlock(); },
    play(name) {
      if (!ready() || !Object.hasOwn(sounds, name)) return false;
      const source = context.createBufferSource();
      source.buffer = buffer(name); source.connect(effects);
      source.onended = () => source.disconnect();
      source.start();
      return true;
    },
    /** A film's words and sounds stand above the tune. */
    duck(on) { if (context && rendering) slide(music.level.gain, on ? MUSIC * .55 : MUSIC, .3); },
    pause() { context?.suspend().catch(() => {}); },
    resume() { context?.resume().catch(() => {}); },
  };
}
