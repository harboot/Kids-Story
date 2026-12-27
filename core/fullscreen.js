import { onLanguageChange, t } from './i18n.js';

/** The fullscreen button of the homepage: shown only where the browser can do it. */
export function createFullscreenButton(button, target, page = globalThis.document) {
  const enter = target?.requestFullscreen || target?.webkitRequestFullscreen;
  if (!button || !enter || !(page.fullscreenEnabled || page.webkitFullscreenEnabled)) return false;
  const full = () => Boolean(page.fullscreenElement || page.webkitFullscreenElement);
  const sync = () => {
    const label = t(full() ? 'fullscreen.exit' : 'fullscreen.enter');
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(full()));
    button.title = label;
  };
  button.addEventListener('click', async () => {
    try {
      if (full()) await (page.exitFullscreen || page.webkitExitFullscreen).call(page);
      else await enter.call(target);
    } catch (error) {
      console.warn('Fullscreen is unavailable.', error);
    }
  });
  sync();
  onLanguageChange(sync);
  for (const name of ['fullscreenchange', 'webkitfullscreenchange']) page.addEventListener(name, sync);
  button.hidden = false;
  return true;
}
