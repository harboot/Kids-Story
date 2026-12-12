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
  let button;
  const offer = worker => {
    if (!worker || !hadController) return; // The first install needs no reload.
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'update-ready hud-button';
      button.textContent = 'New version · Reload';
      root.append(button);
    }
    button.onclick = () => { button.disabled = true; worker.postMessage('skip-waiting'); };
  };
  if (registration.waiting) offer(registration.waiting);
  registration.addEventListener('updatefound', () => {
    const worker = registration.installing;
    worker?.addEventListener('statechange', () => { if (worker.state === 'installed') offer(worker); });
  });
  let reloading = false;
  serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    location.reload();
  });
  return registration;
}
