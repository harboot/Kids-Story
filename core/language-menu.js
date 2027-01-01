import { LANGUAGES, getLanguage, onLanguageChange, setLanguage, t } from './i18n.js';
import { audioAuto, setAudioAuto, packBytes, downloadPack, updateDownloadedPacks, hasMissingNarration } from './narration.js';

/** Homepage settings: language and optional offline narration. */
export function createLanguageMenu({ button, list, audioIndicator, select = setLanguage }) {
  if (!button || !list) return null;
  const document = list.ownerDocument;
  let indicatorRequest = 0;
  async function refreshAudioIndicator() {
    if (!audioIndicator) return;
    const request = ++indicatorRequest;
    const missing = await hasMissingNarration();
    if (request !== indicatorRequest) return;
    audioIndicator.hidden = !missing;
    if (missing) button.setAttribute('aria-describedby', audioIndicator.id);
    else button.removeAttribute('aria-describedby');
  }
  function open(value) {
    list.hidden = !value;
    button.setAttribute('aria-expanded', String(value));
    if (value) refreshAudioIndicator();
  }
  const title = document.createElement('h2');
  const heading = document.createElement('strong');
  const languages = document.createElement('div');
  languages.className = 'settings-languages';
  const options = LANGUAGES.map(({ code, label }) => {
    const option = document.createElement('button');
    option.type = 'button';
    option.textContent = label;
    option.setAttribute('aria-pressed', 'false');
    option.setAttribute('lang', code);
    option.addEventListener('click', () => { select(code); });
    return option;
  });
  languages.append(...options);
  const audioHeading = document.createElement('strong');
  audioHeading.className = 'settings-audio-heading';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const downloads = LANGUAGES.map(({ code, label }) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'settings-download';
    const name = document.createElement('span');
    name.className = 'settings-download-name';
    name.textContent = label;
    name.setAttribute('lang', code);
    const indicator = document.createElement('span');
    indicator.className = 'settings-download-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    indicator.textContent = '↓';
    const size = document.createElement('span');
    size.className = 'settings-download-size';
    item.append(name, indicator, size);
    item.disabled = !packBytes(code);
    item.addEventListener('click', async () => {
      item.disabled = true;
      status.textContent = t('settings.downloading');
      try {
        const downloaded = await downloadPack(code, (done, total) => { status.textContent = t('settings.progress', { done, total }); });
        if (!downloaded) throw new Error('Audio cache unavailable');
        status.textContent = t('settings.downloaded');
      } catch { status.textContent = t('settings.failed'); }
      item.disabled = !packBytes(code);
      refreshAudioIndicator();
    });
    return { item, code, label, size };
  });
  const autoLabel = document.createElement('label');
  const auto = document.createElement('input');
  const autoText = document.createElement('span');
  autoLabel.className = 'settings-auto';
  auto.type = 'checkbox';
  auto.checked = audioAuto();
  auto.addEventListener('change', () => {
    setAudioAuto(auto.checked);
    if (auto.checked) updateDownloadedPacks().then(refreshAudioIndicator);
  });
  autoLabel.append(auto, autoText);
  list.replaceChildren(title, heading, languages, audioHeading, ...downloads.map(x => x.item), autoLabel, status);
  const mark = () => {
    title.textContent = t('settings.title');
    heading.textContent = t('language.choose');
    audioHeading.textContent = t('settings.audio');
    autoText.textContent = t('settings.auto');
    options.forEach((option, index) => option.setAttribute('aria-pressed', String(LANGUAGES[index].code === getLanguage())));
    downloads.forEach(({ item, code, label, size }) => {
      const amount = (packBytes(code) / 1_000_000).toLocaleString(getLanguage(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      size.textContent = amount + ' MB';
      item.setAttribute('aria-label', t('settings.download', { language: label, size: amount }));
    });
  };
  mark();
  onLanguageChange(mark);
  button.hidden = false;
  open(false);
  button.addEventListener('click', () => open(list.hidden));
  list.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    open(false);
    button.focus?.();
  });
  refreshAudioIndicator();
  updateDownloadedPacks().then(refreshAudioIndicator);
  return { close: () => open(false), refreshAudioIndicator };
}
