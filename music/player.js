// Plays one song and says which second is heard. The sound is the only clock of the picture:
// play, pause, seek and replay all go through here (user, 2027-01-01).
import { clamp } from '../core/math.js';

/** Browsers report the sound's place in small steps. This runs evenly between them and is pulled back to the sound. */
export function createSmoothClock({ jump = .12, pull = .08 } = {}) {
  let value = 0;
  return {
    set(next) { value = next; return value; },
    follow(heard, dt) {
      const next = value + dt, error = heard - next;
      // Far off: the sound wins at once. Otherwise correct a little, never backwards.
      value = Math.abs(error) > jump ? heard : Math.max(value, next + error * pull);
      return value;
    },
  };
}

/**
 * `clip` is what is seen, in the song's seconds: it may start before the song (`song.from`) and end after it
 * (`song.to`). `effects` gives the sounds for that: [{ from, rate, samples }]. `createContext` makes the audio
 * context; it is made at the first press, as browsers ask. Loading never plays anything.
 */
export function createPlayer({ clip, song = clip, effects = () => [], createContext, fade = .2, onChange = () => {} }) {
  const clock = createSmoothClock();
  let bytes = null, buffer = null, context = null, sources = [], extra = null, state = 'loading', place = clip.from, startedAt = 0, startedFrom = clip.from, turn = 0;
  const set = next => { if (next !== state) { state = next; onChange(state); } };
  function silence() {
    for (const source of sources) { try { source.stop(); } catch {} source.disconnect(); }
    sources = [];
  }
  /** Lays a sound on the film's time, heard `from` to `to`; its own first second is at `origin`. */
  function lay(sound, origin, from, to) {
    if (place >= to) return;
    const level = context.createGain(), source = context.createBufferSource(), first = Math.max(place, from), begin = startedAt + first - place, end = startedAt + to - place;
    source.buffer = sound;
    source.connect(level).connect(context.destination);
    level.gain.setValueAtTime(1, Math.max(begin, end - fade));
    level.gain.linearRampToValueAtTime(0, end);
    source.start(begin, first - origin, to - first);
    sources.push(source);
  }
  const heard = () => clamp(startedFrom + Math.max(0, context.currentTime - startedAt - (context.outputLatency || context.baseLatency || 0)), startedFrom, clip.to);
  async function play() {
    if (!bytes && !buffer || state === 'playing' || state === 'starting') return;
    const mine = ++turn;
    set('starting');
    try {
      context ??= createContext();
      if (context.state !== 'running') await context.resume();
      if (!buffer) { buffer = await context.decodeAudioData(bytes); bytes = null; }
    } catch { if (mine === turn) set('failed'); return; }
    if (mine !== turn) return; // paused or moved while it was being prepared
    if (place >= clip.to - .05) place = clip.from;
    silence();
    startedAt = context.currentTime + .04;
    startedFrom = place;
    extra ??= effects().map(({ from, rate, samples }) => {
      const sound = context.createBuffer(1, samples.length, rate);
      sound.getChannelData(0).set(samples);
      return { sound, from, to: from + samples.length / rate };
    });
    lay(buffer, 0, song.from, song.to);
    for (const { sound, from, to } of extra) lay(sound, from, from, to);
    clock.set(place);
    set('playing');
  }
  function pause() {
    if (state === 'starting') { turn++; set('paused'); return; }
    if (state !== 'playing') return;
    place = clock.set(heard());
    silence();
    set('paused');
  }
  return {
    get state() { return state; },
    /** The song's bytes have arrived. */
    ready(data) { bytes = data; if (state === 'loading') set('ready'); },
    fail(reason) { set(reason); },
    play, pause,
    /** Goes to a second of the song and keeps playing if it was. */
    async seek(to) {
      const going = state === 'playing' || state === 'starting';
      turn++;
      silence();
      place = clock.set(clamp(to, clip.from, clip.to));
      if (state !== 'ready' && state !== 'loading') set('paused');
      if (going) await play();
    },
    /** The second of the song to draw now. */
    time(dt) {
      if (state !== 'playing') return place;
      if (context.state !== 'running') return place; // a phone call, a locked screen
      place = Math.min(clip.to, clock.follow(heard(), dt));
      if (heard() >= clip.to) { place = clock.set(clip.to); silence(); set('ended'); }
      return place;
    },
  };
}
