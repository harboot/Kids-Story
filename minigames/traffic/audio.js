// Traffic Helper's sound: the shared player with two engine loops that follow the cars.
import { createGameAudio } from '../shared/audio.js';
import { LOOPS, SOUNDS, TOWN_DRIVE } from './sounds.js';

/** How loud driving and waiting engines are, and their pitch, for the cars in view. */
export function engineMix(cars) {
  let moving = 0, still = 0, speed = 0;
  for (const car of cars) {
    if (car.gone || Math.abs(car.s) > 20) continue;
    if (car.v > .5) { moving++; speed += car.v; } else still++;
  }
  return { engine: Math.min(.34, .16 * Math.sqrt(moving)), idle: Math.min(.3, .15 * Math.sqrt(still)), pitch: .78 + .05 * (moving ? speed / moving : 0) };
}
export function createTrafficAudio({ onChange } = {}) {
  let engines = null;
  const audio = createGameAudio({ sounds: SOUNDS, tune: TOWN_DRIVE, onChange, setup({ effects, gain, loop, buffer, slide }) {
    engines = { slide, loops: {} };
    for (const name of LOOPS) { const level = gain(0); level.connect(effects); engines.loops[name] = { level, source: loop(buffer(name), level) }; }
  } });
  return Object.assign(audio, {
    traffic(cars) {
      if (!engines) return;
      const mix = engineMix(cars), { slide, loops } = engines;
      for (const name of LOOPS) slide(loops[name].level.gain, mix[name], .15);
      slide(loops.engine.source.playbackRate, mix.pitch, .25);
    },
    horn(car) { return audio.play('horn' + (1 + car.id % 3)); },
    quiet() { audio.traffic([]); },
  });
}
