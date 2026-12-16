// A short announcement in the middle of the top of the screen (ABC Land: a big letter
// and "A found!"). It pops in, holds and fades by itself; showing another replaces it.
// The shell passes it to every scene as the `badge` service; without an element (in
// tests) it only remembers what it last showed.
export function createSceneBadge(element, { duration = 2.2 } = {}) {
  const mark = element?.querySelector?.('.scene-badge-mark'), words = element?.querySelector?.('.scene-badge-text');
  let timer = 0, last = null;
  function hide() {
    clearTimeout(timer);
    if (element) { element.hidden = true; element.classList.remove('showing'); }
  }
  return {
    get last() { return last; },
    /** show({ mark: 'A', text: 'A found!', color: '#e84a4a' }) */
    show({ mark: big = '', text = '', color = '#1d6f9e' } = {}) {
      last = { mark: big, text, color };
      if (!element) return false;
      clearTimeout(timer);
      if (mark) mark.textContent = big;
      if (words) words.textContent = text;
      element.style.setProperty('--badge-color', color);
      element.hidden = false;
      element.classList.remove('showing');
      void element.offsetWidth; // restart the pop-in
      element.classList.add('showing');
      timer = setTimeout(hide, duration * 1000);
      return true;
    },
    hide,
  };
}
