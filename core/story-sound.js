// A story's sounds by name: `createCueSound(audio, SOUNDS)` returns play(key), which
// plays the cue SOUNDS[key] (core/audio-cues.js format) through the shell's audio, if
// there is one, and returns whether it played. An unknown key plays nothing and
// returns false; `knownSound(SOUNDS, key)` lets a test check every key a scene uses.
export function createCueSound(audio, sounds) {
  if (!sounds || typeof sounds !== 'object') throw new TypeError('A story sound needs its SOUNDS');
  return key => (Object.hasOwn(sounds, key) ? audio?.playCue?.(sounds[key]) ?? false : false);
}

export const knownSound = (sounds, key) => Object.hasOwn(sounds, key);
