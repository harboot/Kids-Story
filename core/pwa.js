// Offline support: registers ./sw.js and offers a "New version" reload button when
// an updated worker is waiting. Skipped on localhost so development is never cached.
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
