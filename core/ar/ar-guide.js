// The hint while AR looks for a surface: a phone over a floor, then a finger on the ring.
// It draws in the page's DOM overlay, never in the XR scene.
export const SLOW_SEARCH_MS = 10000; // no surface yet: suggest a better place

export function guideText(step, { character = 'your character', moving = false } = {}) {
  if (step === 'search') return 'Point your phone at the floor and move it slowly from side to side.';
  if (step === 'slow') return 'Still looking… Try a brighter spot, or a floor with a pattern.';
  if (step === 'tap') return moving ? 'Tap to move here.' : `Tap to place ${character}.`;
  return '';
}

// `sync(status)` takes the placement status, or null when AR is not running.
// `onStep(step)` receives 'search', 'slow' (still searching after a while), 'tap' or null.
export function createARGuide({ onStep, setTimer = (run, ms) => setTimeout(run, ms), clearTimer = id => clearTimeout(id) }) {
  let step = null, timer = null;
  function change(next) {
    if (step === next) return;
    step = next;
    onStep(next);
  }
  function stopTimer() {
    if (timer !== null) clearTimer(timer);
    timer = null;
  }
  return {
    get step() { return step; },
    sync(status) {
      if (status === 'scanning') {
        if (step === 'search' || step === 'slow') return; // keep the running search
        timer = setTimer(() => { timer = null; change('slow'); }, SLOW_SEARCH_MS);
        change('search');
        return;
      }
      stopTimer();
      change(status === 'ready' ? 'tap' : null);
    },
  };
}
