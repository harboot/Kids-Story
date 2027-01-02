// The faucet game's sound: the shared player with three loops of water that follow the faucets.
import { createGameAudio } from '../shared/audio.js';
import { BATH_TIME, renderRoom, SOUNDS } from './sounds.js';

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

export function createFaucetAudio({ onChange } = {}) {
  let water = null;
  const audio = createGameAudio({ sounds: SOUNDS, tune: BATH_TIME, room: renderRoom, onChange, setup({ context, effects, gain, loop, buffer, slide }) {
    const tone = context.createBiquadFilter(), pan = context.createStereoPanner?.() ?? gain(1);
    tone.type = 'lowpass'; tone.Q.value = .3; tone.connect(pan).connect(effects);
    water = { slide, tone, pan, loops: {} };
    for (const name of ['stream', 'trickle', 'pour']) {
      const level = gain(0);
      level.connect(name === 'pour' ? effects : tone);
      water.loops[name] = { level, source: loop(buffer(name), level) };
    }
  } });
  return Object.assign(audio, {
    water(levels, height, spill = 0) {
      if (!water) return;
      const mix = waterMix(levels, height, spill), { slide } = water;
      for (const [name, { level, source }] of Object.entries(water.loops)) { slide(level.gain, mix[name]); slide(source.playbackRate, mix.pitch, .2); }
      slide(water.tone.frequency, mix.bright);
      if (water.pan.pan) slide(water.pan.pan, mix.pan);
    },
    quiet() { audio.water([0, 0, 0, 0], 0); },
  });
}
