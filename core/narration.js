// Reads a scene's story text aloud while its opening plays, with the device's own voice
// (audio.narrate in core/audio.js). English only. On trial: a page opened with ?voice=1.
// The shell calls start() with the opening, update(dt) every frame and stop() on leaving.
export const isNarrationOn = search => new URLSearchParams(search).get('voice') === '1';

/** One utterance per sentence: natural pauses, and long texts are not cut off by Chrome. */
export const sentences = text => text.replace(/([.!?]['"’”]?)\s+(?=['"‘“]?[A-Z])/g, '$1\n').split('\n').map(s => s.trim()).filter(Boolean);

// iPhones only let a page speak later when it first spoke during a tap: say nothing, silently.
export function primeSpeech() {
  const speech = globalThis.speechSynthesis, Utterance = globalThis.SpeechSynthesisUtterance;
  if (!speech || !Utterance) return;
  try { speech.speak(Object.assign(new Utterance(' '), { volume: 0 })); } catch { /* the story works without a voice */ }
}

const TRY_FOR = 4; // seconds: some devices list their voices late

export function createNarration(audio, { enabled = true } = {}) {
  let waiting = null, waited = 0, left = 0;
  function stop() {
    waiting = null;
    left = 0;
    audio.stopNarration();
  }
  return {
    get waiting() { return waiting !== null; },
    start(text) {
      stop();
      if (!enabled || !text) return;
      waiting = text;
      waited = 0;
    },
    stop,
    update(dt) {
      if (waiting !== null) {
        if (audio.narrate(sentences(waiting))) {
          left = waiting.split(/\s+/).length + 6; // far slower than any voice reads
          waiting = null;
        } else if ((waited += dt) >= TRY_FOR) waiting = null;
      } else if (left > 0 && (left -= dt) <= 0) stop(); // a voice that never reports its end
    },
  };
}
