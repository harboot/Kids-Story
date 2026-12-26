// The hint while AR looks for a surface: a circular phone scan, then a tap cue.
// It draws in the page's DOM overlay, never in the XR scene.
import { t } from '../i18n.js';

export const ADJUST_SEARCH_MS = 5000; // suggest another area of the floor
export const SLOW_SEARCH_MS = 10000; // suggest better lighting/texture

export function guideText(step, { character, moving = false } = {}) {
  if (step === 'search') return t('ar.search');
  if (step === 'adjust') return t('ar.adjust');
  if (step === 'slow') return t('ar.slow');
  if (step === 'tap') return moving ? t('ar.tapMove') : t('ar.tapPlace', { character: character ?? t('ar.character') });
  return '';
}

// `sync(status)` takes the placement status, or null when AR is not running.
// `onStep(step)` receives 'search', 'adjust', 'slow', 'tap' or null.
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
        if (['search', 'adjust', 'slow'].includes(step)) return; // keep the running search
        timer = setTimer(() => {
          timer = null;
          change('adjust');
          timer = setTimer(() => { timer = null; change('slow'); }, SLOW_SEARCH_MS - ADJUST_SEARCH_MS);
        }, ADJUST_SEARCH_MS);
        change('search');
        return;
      }
      stopTimer();
      change(status === 'ready' ? 'tap' : null);
    },
  };
}
