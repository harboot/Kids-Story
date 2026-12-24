// Languages of the app. UI words live in core/lang/<code>.js (same keys in each);
// English is the fallback. A new language is one entry here plus its word list.
import en from './lang/en.js';
import id from './lang/id.js';

export const LANGUAGES = Object.freeze([
  Object.freeze({ code: 'en', label: 'English' }),
  Object.freeze({ code: 'id', label: 'Bahasa Indonesia' }),
]);
export const WORDS = Object.freeze({ en, id });
export const DEFAULT_LANGUAGE = 'en';
export const LANGUAGE_KEY = 'kids-story-language';
// Off until every story is translated: readers get English and no language button.
// A link with ?lang=<code> still opens that language (to try a translation).
export const LANGUAGE_CHOICE = false;

let current = DEFAULT_LANGUAGE;
const listeners = new Set();

export const isLanguage = code => LANGUAGES.some(language => language.code === code);
export const getLanguage = () => current;

/** The word for `key` in the current language; `{name}` is filled from `values`. */
export function t(key, values = {}) {
  const text = WORDS[current]?.[key] ?? WORDS[DEFAULT_LANGUAGE][key] ?? key;
  return text.replace(/\{(\w+)\}/g, (all, name) => values[name] ?? all);
}

/** A language the device prefers that the app has, else English. */
export function deviceLanguage(languages = globalThis.navigator?.languages ?? []) {
  for (const tag of languages) {
    const code = String(tag).toLowerCase().split(/[-_]/)[0];
    if (isLanguage(code === 'in' ? 'id' : code)) return code === 'in' ? 'id' : code; // old Android says "in"
  }
  return DEFAULT_LANGUAGE;
}

export function setLanguage(code, { storage } = {}) {
  if (!isLanguage(code)) return false;
  try { (storage ?? globalThis.localStorage)?.setItem(LANGUAGE_KEY, code); } catch {}
  apply(code);
  return true;
}

function apply(code) {
  if (code === current) return;
  current = code;
  for (const listener of [...listeners]) listener(code);
}

export function onLanguageChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Picks the language at start: ?lang=, else (when readers may choose) the saved
 * choice, else the device's. Returns whether the language button is shown.
 */
export function initLanguage({ search = globalThis.location?.search ?? '', storage, languages, enabled = LANGUAGE_CHOICE } = {}) {
  const linked = new URLSearchParams(search).get('lang');
  let saved = null;
  try { saved = (storage ?? globalThis.localStorage)?.getItem(LANGUAGE_KEY); } catch {}
  apply(isLanguage(linked) ? linked
    : !enabled ? DEFAULT_LANGUAGE
      : isLanguage(saved) ? saved : deviceLanguage(languages));
  return enabled || isLanguage(linked);
}

/**
 * Writes the current words into the page: `data-i18n` sets the text, `data-i18n-label`
 * the aria-label (and the title, when the element has one).
 */
export function translatePage(root) {
  const each = (selector, change) => { for (const element of root?.querySelectorAll?.(selector) ?? []) change(element); };
  each('[data-i18n]', element => { element.textContent = t(element.getAttribute('data-i18n')); });
  each('[data-i18n-label]', element => {
    const words = t(element.getAttribute('data-i18n-label'));
    element.setAttribute('aria-label', words);
    if (element.hasAttribute('title')) element.setAttribute('title', words);
  });
  const html = root?.ownerDocument?.documentElement ?? root?.documentElement;
  if (html) html.lang = current;
}
