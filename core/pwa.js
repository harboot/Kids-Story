// Install offline releases in the background for returning readers.
import { onLanguageChange, t } from './i18n.js';

export const UPDATE_CHECK_INTERVAL = 15 * 60 * 1000;
export const MIN_CHECK_GAP = 60 * 1000;
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '']);

export function shouldRegisterServiceWorker(location = globalThis.location, navigator = globalThis.navigator) {
  return Boolean(navigator?.serviceWorker) && location?.protocol === 'https:' && !LOCAL_HOSTS.has(location.hostname);
}

// Returns immediately for an already-controlled page, and exposes a live
// registration getter for the preloader. A first install waits for a complete
// release (or a genuine failure, where online reading remains possible).
export function registerServiceWorker({ root = document.body, url = './sw.js',
  nav = globalThis.navigator, loc = globalThis.location,
  observe = (doc, fn) => new MutationObserver(fn).observe(doc.documentElement, {
    subtree: true, attributes: true, attributeFilter: ['open'],
  }), activate = askActivation, activationRetryMs = 5000 } = {}) {
  const doc = root.ownerDocument;
  const screen = doc.querySelector('#startup-update');
  const status = screen?.querySelector(':scope > [role="status"]');
  const progress = screen?.querySelector('progress');
  const choices = [...screen?.querySelectorAll?.('.startup-enter') ?? [screen?.querySelector('#startup-enter')]].filter(Boolean);
  const picker = doc.querySelector('#story-picker');
  const menuProgress = doc.querySelector('#update-progress');
  const menuText = menuProgress?.querySelector('[role="status"]');
  const menuBar = menuProgress?.querySelector('progress');
  const version = doc.querySelector('#app-version');
  const serviceWorker = nav?.serviceWorker;
  const initialController = serviceWorker?.controller;
  const cached = Boolean(initialController);
  let registration = null, watched = null, entered = false, hasEntered = false, locked = false, reloading = false;
  let changedController = false, requested = null, activateTimer = null, retryTimer = null, versionText = null;
  let phase = 'checking', completed = 0, total = 0;
  let resolveReady, released = false;
  const ready = new Promise(resolve => { resolveReady = resolve; });
  function release() { if (!released) { released = true; resolveReady(); } }
  function render() {
    // Only network downloads are counted; before and after them files are being prepared.
    const percent = completed < total ? Math.floor(100 * completed / total) : null;
    const downloading = phase === 'downloading';
    if (status) {
      status.removeAttribute('data-i18n');
      status.textContent = downloading ? (percent === null ? t('startup.downloading') : t('startup.downloaded', {completed,total,percent}))
        : t(phase === 'waiting' ? 'update.ready' : phase === 'applying' ? 'update.applying'
          : phase === 'failed' ? (cached ? 'update.failed' : 'startup.onlineOnly')
          : phase === 'checking' ? 'startup.checking' : 'startup.ready');
    }
    for (const bar of [progress, menuBar]) if (bar) {
      bar.hidden = !downloading;
      if (downloading && percent !== null) { bar.max = total; bar.value = completed; }
      else bar.removeAttribute('value');
    }
    if (menuProgress) menuProgress.hidden = !['downloading','waiting','applying','failed'].includes(phase);
    if (menuText) menuText.textContent = downloading
      ? (percent === null ? t('update.downloading') : t('update.percent', {percent}))
      : t(phase === 'applying' ? 'update.applying' : phase === 'failed' ? (cached ? 'update.failed' : 'startup.onlineOnly') : 'update.ready');
    if (version && versionText) version.textContent = t('app.version', { version: /^\d+\.\d+$/.test(versionText) ? versionText : versionText.slice(0, 7) });
  }
  function setPhase(next) { phase = next; render(); }
  function lock(value) {
    locked = value;
    for (const button of choices) button.disabled = value;
    if (picker) picker.inert = value;
  }
  picker?.addEventListener('cancel', event => { if (locked) event.preventDefault(); });
  const safe = () => shouldReloadNow(doc, { entered });
  function reloadIfSafe() {
    if (reloading || !changedController || !safe()) return false;
    reloading = true; clearTimeout(retryTimer); lock(true); setPhase('applying');
    // A reload from a returned homepage or the library must not open the old
    // scene via its URL. Preserve a fresh incoming deep link before first entry.
    if (hasEntered) {
      try {
        const target = new URL(loc.href);
        target.searchParams.delete('story'); target.searchParams.delete('scene');
        doc.defaultView?.history.replaceState(doc.defaultView.history.state, '', target);
      } catch {}
    }
    loc.reload();
    return true;
  }
  function showVersion(worker) {
    askVersion(worker).then(value => { if (value) { versionText = value; render(); } }).catch(() => {});
  }
  // The waiting worker can defer (e.g. another app tab is still open, or its
  // install/activation state is in transition). Recheck the gate automatically
  // while the homepage or library is safe, not only on the next user's click.
  function retryActivation() {
    if (retryTimer !== null || !safe() || changedController || reloading) return;
    retryTimer = setTimeout(() => { retryTimer = null; maybeActivate(); }, activationRetryMs);
  }
  async function maybeActivate() {
    if (reloadIfSafe() || reloading || !cached || changedController) return;
    if (!safe()) {
      // Stop a deferred retry the moment the app becomes hidden or enters play.
      clearTimeout(retryTimer); retryTimer = null;
      return;
    }
    const waiting = registration?.waiting ?? (watched?.state === 'installed' ? watched : null);
    if (!waiting || requested === waiting) return;
    clearTimeout(retryTimer); retryTimer = null;
    requested = waiting;
    lock(true);
    setPhase('applying');
    let answer;
    try { answer = await activate(waiting); } catch { answer = 'deferred'; }
    if (changedController || reloading) return;
    if (answer !== 'activating') {
      requested = null; lock(false); setPhase('waiting');
      retryActivation();
      return;
    }
    // Do not strand the UI if activation itself fails. Live-release routing
    // protects a document even if a late controllerchange races this timeout.
    activateTimer = setTimeout(() => {
      if (!changedController && !reloading) { requested = null; lock(false); setPhase('waiting'); retryActivation(); }
    }, 10000);
  }
  function onWorker() {
    const worker = registration?.installing ?? registration?.waiting;
    if (!worker || worker === watched) return;
    watched = worker;
    completed = total = 0;
    setPhase(worker.state === 'installed' ? 'waiting' : 'downloading');
    try { worker.postMessage('download-status'); } catch {}
    function stateChanged() {
      if (watched !== worker) return;
      if (worker.state === 'installed') {
        if (!locked) setPhase('waiting');
        // waiting may be assigned just after the state event.
        queueMicrotask(maybeActivate);
      } else if (worker.state === 'redundant') {
        if (!changedController && !reloading) {
          if (requested === worker) { requested = null; lock(false); }
          setPhase('failed'); release();
        }
      } else if (worker.state === 'activated' && !cached) {
        if (phase !== 'failed') setPhase('ready');
        showVersion(worker); release();
      }
    }
    worker.addEventListener('statechange', stateChanged);
    stateChanged();
  }
  const session = {
    ready,
    get registration() { return registration; },
    beginReading() {
      if (!released || locked || reloading) return false;
      entered = hasEntered = true;
      clearTimeout(retryTimer); retryTimer = null;
      // The click has committed to leaving the welcome screen, even before its
      // hidden attribute is changed in the next microtask.
      return true;
    },
    returnHome() {
      // The welcome screen is visible again; it is safe even after prior play.
      entered = false;
      maybeActivate();
    },
  };
  onLanguageChange(render);
  if (!shouldRegisterServiceWorker(loc, nav)) { setPhase('failed'); release(); return session; }
  if (cached) { release(); showVersion(initialController); }
  serviceWorker.addEventListener('message', event => {
    if (event.data?.type !== 'story-download') return;
    if (event.source && watched && event.source !== watched && event.source !== registration?.installing && event.source !== registration?.waiting) return;
    const data = event.data;
    if (Number.isFinite(data.completed) && Number.isFinite(data.total) && data.total > 0) {
      completed = Math.max(0, Math.min(data.completed, data.total)); total = data.total;
    }
    if (data.status === 'failed') { if (cached) lock(false); setPhase('failed'); release(); }
    else if (data.status === 'ready') { if (!locked) setPhase('waiting'); maybeActivate(); }
    else if (!locked) setPhase('downloading');
  });
  serviceWorker.addEventListener('controllerchange', () => {
    const controller = serviceWorker.controller;
    if (!controller) return;
    clearTimeout(activateTimer);
    clearTimeout(retryTimer); retryTimer = null;
    if (!cached) { setPhase('ready'); showVersion(controller); release(); return; }
    if (controller === initialController) return;
    changedController = true;
    setPhase('waiting');
    if (!reloadIfSafe()) lock(false); // old document stays pinned to its own release
  });
  observe(doc, () => { maybeActivate(); });
  doc.addEventListener('visibilitychange', maybeActivate);
  doc.defaultView?.addEventListener('focus', maybeActivate);
  render();
  // A failed registration cannot strand a first-time reader. An actual
  // installation, once registered, has no arbitrary 45-second deadline.
  const registrationTimer = setTimeout(() => {
    if (!registration) { setPhase('failed'); release(); }
  }, 45000);
  (async () => {
    try {
      registration = await serviceWorker.register(url, { updateViaCache: 'none' });
      clearTimeout(registrationTimer);
      registration.addEventListener('updatefound', onWorker);
      onWorker();
      if (!cached && registration.active) {
        const active = registration.active;
        const onActive = () => {
          if (active.state === 'activated') {
            if (!registration.installing && !registration.waiting) setPhase('ready');
            showVersion(active); release();
          }
        };
        active.addEventListener('statechange', onActive); onActive();
      }
      const checker = createUpdateChecker({ registration });
      const check = async options => {
        if (registration.installing || registration.waiting) {
          onWorker(); maybeActivate(); return 'found';
        }
        const result = await checker.check(options);
        onWorker();
        if (registration.waiting) maybeActivate();
        else if (!registration.installing && !changedController && !requested && (cached || released)) {
          if (result === 'current') setPhase('ready');
          else if (result === 'failed' && phase === 'checking') setPhase(cached ? 'ready' : 'failed');
        }
        return result;
      };
      watchForUpdates({ checker: { check }, doc, win: doc.defaultView });
      // register() already starts an install on first use; don't duplicate it.
      if (cached && !registration.installing && !registration.waiting) await check({ force: true });
      else if (registration.waiting) maybeActivate();
      else if (!cached && !registration.active && !registration.installing) { setPhase('failed'); release(); }
    } catch {
      clearTimeout(registrationTimer); setPhase('failed'); release();
    }
  })();
  return session;
}

/** Only the opening or the library is safe; a hidden story is still in use. */
export function shouldReloadNow(doc = globalThis.document, { entered = false } = {}) {
  if (doc?.visibilityState === 'hidden') return false;
  const welcome = doc?.querySelector?.('#startup-update');
  if (!entered && welcome && !welcome.hidden) return true;
  const modal = topModalDialog(doc);
  return modal?.id === 'story-picker' && !doc?.querySelector?.('#story')?.hasAttribute('data-ar')
    && doc?.querySelector?.('#story')?.dataset?.state !== 'loading';
}

/** Ask the waiting worker to verify the single-window activation gate. */
export function askActivation(worker, timeout = 2000) {
  if (!worker || typeof MessageChannel === 'undefined') return Promise.resolve('deferred');
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const finish = value => { clearTimeout(timer); channel.port1.close(); resolve(value); };
    const timer = setTimeout(() => finish('deferred'), timeout);
    channel.port1.onmessage = event => finish(event.data === 'activating' ? 'activating' : 'deferred');
    try { worker.postMessage('skip-waiting', [channel.port2]); } catch { finish('deferred'); }
  });
}

/** The open modal dialog that is on top (the last one opened with showModal), if any. */
export function topModalDialog(doc = globalThis.document) {
  const open = [...(doc?.querySelectorAll?.('dialog[open]') ?? [])].filter(dialog => {
    try { return dialog.matches(':modal'); } catch { return true; } // older browsers: treat any open dialog as modal
  });
  return open.at(-1) ?? null;
}

/**
 * Asks the browser to fetch sw.js again. A new worker then installs (downloads every
 * file), waits to activate until the page is safe.
 * Resolves to 'found' (a new version is downloading or ready), 'current', 'failed'
 * (offline) or 'skipped' (checked less than minGap ago; force skips the wait).
 */
export function createUpdateChecker({ registration, now = () => Date.now(), minGap = MIN_CHECK_GAP } = {}) {
  let last = now(), pending = null; // registering has just checked
  const check = ({ force = false } = {}) => {
    if (pending) return pending;
    if (!force && now() - last < minGap) return Promise.resolve('skipped');
    last = now();
    pending = (async () => {
      try { await registration.update(); } catch { return 'failed'; }
      return registration.installing || registration.waiting ? 'found' : 'current';
    })().finally(() => { pending = null; });
    return pending;
  };
  return { check };
}

/** Checks for an update whenever the app is looked at again, and regularly while it is. */
export function watchForUpdates({ checker, doc = globalThis.document, win = globalThis, interval = UPDATE_CHECK_INTERVAL,
  every = (fn, ms) => win.setInterval(fn, ms), stop = id => win.clearInterval(id) } = {}) {
  const onVisible = () => { if (doc.visibilityState !== 'hidden') checker.check(); };
  const onPageShow = event => { if (event?.persisted) onVisible(); }; // restored from the back-forward cache
  doc.addEventListener('visibilitychange', onVisible);
  win.addEventListener?.('focus', onVisible);
  win.addEventListener?.('online', onVisible);
  win.addEventListener?.('pageshow', onPageShow);
  const timer = every(onVisible, interval);
  return () => {
    doc.removeEventListener('visibilitychange', onVisible);
    win.removeEventListener?.('focus', onVisible);
    win.removeEventListener?.('online', onVisible);
    win.removeEventListener?.('pageshow', onPageShow);
    stop(timer);
  };
}

/** Asks the active worker for its release version (null if it does not answer). */
export function askVersion(worker, timeout = 2000) {
  if (!worker || typeof MessageChannel === 'undefined') return Promise.resolve(null);
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const finish = value => { clearTimeout(timer); channel.port1.close(); resolve(value); };
    const timer = setTimeout(() => finish(null), timeout);
    channel.port1.onmessage = event => finish(typeof event.data === 'string' ? event.data : null);
    worker.postMessage('version', [channel.port2]);
  });
}
