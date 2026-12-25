// Phones take the graphics memory (WebGL context) from a page in the background and
// normally give it back when the reader returns. Wait for it; if it stays away, reload
// (the URL keeps the story and scene). A second loss soon after a reload gives up instead
// of reloading forever.
export const RESTORE_WAIT = 4000;
export const RELOAD_GAP = 60 * 1000;
const RELOAD_KEY = 'kids-story-display-reload';

export function createDisplayRecovery({ onGiveUp, doc = globalThis.document, reload = () => globalThis.location.reload(),
  storage = () => globalThis.sessionStorage, now = () => Date.now(),
  later = (fn, ms) => setTimeout(fn, ms), cancel = id => clearTimeout(id) }) {
  let lost = false, timer = null;

  function stopWaiting() {
    if (timer !== null) cancel(timer);
    timer = null;
  }
  function expire() {
    timer = null;
    if (!lost || doc.hidden) return;
    try {
      const last = Number(storage().getItem(RELOAD_KEY)) || 0;
      if (now() - last < RELOAD_GAP) { onGiveUp(); return; }
      storage().setItem(RELOAD_KEY, String(now()));
    } catch { onGiveUp(); return; } // without a record a reload could repeat forever
    reload();
  }
  // The wait only runs while the page is looked at.
  function wait() {
    stopWaiting();
    if (lost && !doc.hidden) timer = later(expire, RESTORE_WAIT);
  }
  doc.addEventListener('visibilitychange', wait);

  return {
    get lost() { return lost; },
    contextLost() { lost = true; wait(); },
    contextRestored() { lost = false; stopWaiting(); },
  };
}
