import { LANGUAGES, getLanguage, onLanguageChange, setLanguage } from './i18n.js';

/** The language button on Choose Story and its list of languages. */
export function createLanguageMenu({ button, list, shown = true, select = setLanguage }) {
  if (!button || !list) return null;
  const document = list.ownerDocument;
  function open(value) {
    list.hidden = !value;
    button.setAttribute('aria-expanded', String(value));
  }
  const options = LANGUAGES.map(({ code, label }) => {
    const option = document.createElement('button');
    option.type = 'button';
    option.textContent = label;
    option.setAttribute('role', 'menuitemradio');
    option.setAttribute('lang', code);
    option.addEventListener('click', () => { open(false); select(code); button.focus?.(); });
    return option;
  });
  const mark = () => options.forEach((option, index) =>
    option.setAttribute('aria-checked', String(LANGUAGES[index].code === getLanguage())));
  list.replaceChildren(...options);
  mark();
  onLanguageChange(mark);
  button.hidden = !shown;
  open(false);
  button.addEventListener('click', () => open(list.hidden));
  // Escape closes the list, not Choose Story.
  list.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    open(false);
    button.focus?.();
  });
  return { close: () => open(false) };
}
