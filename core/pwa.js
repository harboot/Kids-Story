// Offline support: registers ./sw.js and offers a "New version" reload button when
// an updated worker is waiting. Skipped on localhost so development is never cached.
//
// The browser only looks for a new sw.js when a page is opened (navigation), so an app
// that stays open or is resumed from the background would never see a new version.
// The page therefore asks for an update itself: when it becomes visible again, gains
// focus, comes back online, every UPDATE_CHECK_INTERVAL while visible, and from the
// "Check for updates" button in Choose Story.
export const UPDATE_CHECK_INTERVAL = 15 * 60 * 1000;
export const MIN_CHECK_GAP = 60 * 1000;
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '']);

export function shouldRegisterServiceWorker(location = globalThis.location, navigator = globalThis.navigator) {
  return Boolean(navigator?.serviceWorker) && location?.protocol === 'https:' && !LOCAL_HOSTS.has(location.hostname);
}

export async function registerServiceWorker({ root = document.body, url = './sw.js' } = {}) {
  if (!shouldRegisterServiceWorker()) return null;
  const { serviceWorker } = navigator;
  const hadController = Boolean(serviceWorker.controller);
  const registration = await serviceWorker.register(url, { updateViaCache: 'none' });
  const doc = root.ownerDocument ?? document;
  let button, reloading = false;
  const reload = () => { if (reloading) return; reloading = true; location.reload(); };
  // An open modal dialog (such as Choose Story) sits in the browser's top layer and
  // makes the rest of the page inert, so the button moves into the topmost open
  // modal dialog while there is one, and back to the page when it closes.
  const place = () => {
    if (!button) return;
    if (shouldReloadNow(doc)) return reload(); // Choose Story opened: a quiet moment to update
    const host = topModalDialog(doc) ?? root;
    if (button.parentNode !== host) host.append(button);
  };
  // The new worker activates by itself (sw.js). The page reloads at once when no story is
  // being watched (Choose Story open, or the tab hidden); during a scene it offers a button.
  const updated = () => {
    if (!hadController || reloading) return; // The first install needs no reload.
    if (shouldReloadNow(doc)) return reload();
    if (button) return;
    button = doc.createElement('button');
    button.type = 'button';
    button.className = 'update-ready';
    button.textContent = 'New version · Reload';
    button.onclick = reload;
    place();
    new MutationObserver(place).observe(doc.documentElement, { subtree: true, attributes: true, attributeFilter: ['open'] });
    doc.addEventListener('visibilitychange', place);
  };
  serviceWorker.addEventListener('controllerchange', updated);
  const checker = createUpdateChecker({ registration });
  watchForUpdates({ checker, doc, win: doc.defaultView ?? globalThis });
  setupUpdatePanel({ doc, checker, serviceWorker });
  // A worker from an older version may still be waiting for the old "skip-waiting" message.
  if (registration.waiting) registration.waiting.postMessage('skip-waiting');
  registration.addEventListener('updatefound', () => {
    const worker = registration.installing;
    worker?.addEventListener('statechange', () => { if (worker.state === 'installed' && registration.waiting === worker) worker.postMessage('skip-waiting'); });
  });
  return registration;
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
 * file), activates by itself and the page reloads or offers its button.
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

export const UPDATE_STATUS = {
  checking: 'Checking…',
  found: 'Downloading the new version…',
  current: 'Up to date',
  failed: 'Could not check. Are you online?',
  skipped: 'Up to date',
};

/** The small version line and "Check for updates" button at the bottom of Choose Story. */
export function setupUpdatePanel({ doc = globalThis.document, checker, serviceWorker } = {}) {
  const panel = doc.querySelector?.('#app-update');
  if (!panel) return null;
  const button = panel.querySelector('#check-update'), status = panel.querySelector('#update-status'), version = panel.querySelector('#app-version');
  panel.hidden = false;
  button.onclick = async () => {
    button.disabled = true;
    status.textContent = UPDATE_STATUS.checking;
    const result = await checker.check({ force: true });
    status.textContent = UPDATE_STATUS[result] ?? '';
    // A found version reloads the page by itself once it is ready (Choose Story is open).
    if (result !== 'found') button.disabled = false;
  };
  askVersion(serviceWorker?.controller).then(value => { if (value) version.textContent = `Version ${value.slice(0, 7)}`; });
  return panel;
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
