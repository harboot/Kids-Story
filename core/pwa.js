// Check and install offline releases before opening the story picker.
import { onLanguageChange, t } from './i18n.js';

export const UPDATE_CHECK_INTERVAL = 15 * 60 * 1000;
export const MIN_CHECK_GAP = 60 * 1000;
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '']);

export function shouldRegisterServiceWorker(location = globalThis.location, navigator = globalThis.navigator) {
  return Boolean(navigator?.serviceWorker) && location?.protocol === 'https:' && !LOCAL_HOSTS.has(location.hostname);
}

function waitForInstall(worker, signal) {
  if (!worker) return Promise.resolve();
  return new Promise(resolve => {
    const done = () => {
      worker.removeEventListener('statechange', changed);
      signal.removeEventListener('abort', done);
      resolve();
    };
    const changed = () => {
      if (worker.state === 'activated' || worker.state === 'redundant') done();
    };
    worker.addEventListener('statechange', changed);
    signal.addEventListener('abort', done, { once: true });
    if (signal.aborted) done();
    else changed();
  });
}

export async function registerServiceWorker({ root = document.body, url = './sw.js' } = {}) {
  if (!shouldRegisterServiceWorker()) return null;
  const { serviceWorker } = navigator;
  const initialController = serviceWorker.controller;
  const doc = root.ownerDocument;
  const controller = new AbortController();
  let starting = true, available = false, reloading = false;
  const reloadIfQuiet = () => {
    if (reloading || !available || (!starting && !shouldReloadNow(doc))) return;
    reloading = true;
    location.reload();
  };
  serviceWorker.addEventListener('controllerchange', () => {
    if (!initialController || serviceWorker.controller === initialController) return;
    available = true;
    reloadIfQuiet();
  });
  new MutationObserver(reloadIfQuiet).observe(doc.documentElement, {
    subtree: true, attributes: true, attributeFilter: ['open'],
  });
  doc.addEventListener('visibilitychange', reloadIfQuiet);

  const screen = doc.querySelector('#startup-update');
  const status = screen?.querySelector('[role="status"]');
  const progress = screen?.querySelector('progress');
  const showDownload = () => {
    if (status) status.textContent = t('startup.downloading');
  };
  serviceWorker.addEventListener('message', event => {
    if (event.data?.type !== 'story-download' || !progress) return;
    const { completed, total } = event.data;
    showDownload();
    progress.max = total;
    progress.value = completed;
    if (status) status.textContent = t('startup.downloaded', { completed, total, percent: Math.floor(100 * completed / total) });
  }, { signal: controller.signal });

  // A slow or offline connection must still let readers open the cached stories.
  const deadline = new Promise(resolve => {
    const timer = setTimeout(() => { controller.abort(); resolve(null); }, 45000);
    controller.signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  });
  const prepare = async () => {
    const registration = await serviceWorker.register(url, { updateViaCache: 'none' });
    const checker = createUpdateChecker({ registration });
    watchForUpdates({ checker, doc, win: doc.defaultView });
    await checker.check({ force: true });
    const worker = registration.installing ?? registration.waiting
      ?? (registration.active?.state === 'activating' ? registration.active : null);
    if (worker && !controller.signal.aborted) {
      showDownload();
      if (registration.waiting === worker) worker.postMessage('skip-waiting');
      await waitForInstall(worker, controller.signal);
    }
    return registration;
  };
  try {
    const registration = await Promise.race([prepare(), deadline]);
    if (initialController && serviceWorker.controller && serviceWorker.controller !== initialController) {
      available = true;
      reloadIfQuiet();
      // Stop startup while the new document is loading.
      if (available) await new Promise(() => {});
    }
    const version = doc.querySelector('#app-version');
    if (version) askVersion(serviceWorker.controller ?? registration?.active).then(value => {
      if (!value) return;
      const show = () => { version.textContent = t('app.version', { version: /^\d+\.\d+$/.test(value) ? value : value.slice(0, 7) }); };
      show();
      onLanguageChange(show);
    });
    return registration;
  } finally {
    starting = false;
    controller.abort();
  }
}

/** True when nothing is being watched, so reloading for a new version interrupts no one. */
export function shouldReloadNow(doc = globalThis.document) {
  return doc?.visibilityState === 'hidden' || Boolean(topModalDialog(doc));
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
 * file), activates by itself and the page reloads when idle.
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
