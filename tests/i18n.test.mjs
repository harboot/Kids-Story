import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LANGUAGES, WORDS, LANGUAGE_KEY, getLanguage, initLanguage, onLanguageChange, setLanguage, t } from '../core/i18n.js';
import { createLanguageMenu } from '../core/language-menu.js';

const storage = (saved = null) => {
  const items = new Map(saved ? [[LANGUAGE_KEY, saved]] : []);
  return { getItem: key => items.get(key) ?? null, setItem: (key, value) => items.set(key, value) };
};
const reset = () => initLanguage({ search: '', storage: storage(), enabled: false });
const names = text => (text.match(/\{\w+\}/g) ?? []).sort();

test('every language has the same words with the same placeholders', () => {
  for (const { code } of LANGUAGES) {
    assert.deepEqual(Object.keys(WORDS[code]).sort(), Object.keys(WORDS.en).sort(), code);
    for (const [key, text] of Object.entries(WORDS[code])) {
      assert.ok(text.trim(), `${code} ${key}`);
      assert.deepEqual(names(text), names(WORDS.en[key]), `${code} ${key}`);
    }
  }
});

test('every data-i18n key in the page is a known word, and its English matches the page', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const keys = [...html.matchAll(/data-i18n(?:-label)?="([^"]+)"/g)].map(match => match[1]);
  assert.ok(keys.length > 30);
  for (const key of keys) {
    assert.ok(key in WORDS.en, key);
    assert.ok(html.includes(WORDS.en[key]), key);
  }
});

test('readers start in English; a link or a saved choice changes it', () => {
  assert.equal(initLanguage({ search: '', storage: storage('id'), enabled: false }), false);
  assert.equal(getLanguage(), 'en');
  assert.equal(initLanguage({ search: '?lang=id', storage: storage(), enabled: false }), true);
  assert.equal(getLanguage(), 'id');
  assert.equal(t('ar.tapPlace', { character: 'Malin' }), 'Ketuk untuk menaruh Malin.');
  initLanguage({ search: '', storage: storage(), enabled: true });
  assert.equal(getLanguage(), 'en');
  initLanguage({ search: '', storage: storage('id'), enabled: true });
  assert.equal(getLanguage(), 'id');
  reset();
});

test('choosing a language saves it, tells listeners and marks it in the menu', () => {
  const element = () => ({ attributes: {}, listeners: {}, hidden: false,
    setAttribute(name, value) { this.attributes[name] = value; },
    addEventListener(name, run) { this.listeners[name] = run; }, focus() {} });
  const button = element(), list = Object.assign(element(), { children: [], replaceChildren(...items) { this.children = items; },
    ownerDocument: { createElement: element } });
  const saved = storage(), seen = [];
  const stop = onLanguageChange(code => seen.push(code));
  createLanguageMenu({ button, list, select: code => setLanguage(code, { storage: saved }) });
  assert.equal(list.hidden, true);
  button.listeners.click();
  assert.equal(list.hidden, false);
  list.children[1].listeners.click();
  assert.equal(list.hidden, true);
  assert.equal(saved.getItem(LANGUAGE_KEY), 'id');
  assert.deepEqual(seen, ['id']);
  assert.equal(list.children[1].attributes['aria-checked'], 'true');
  assert.equal(setLanguage('xx'), false);
  stop();
  reset();
});
