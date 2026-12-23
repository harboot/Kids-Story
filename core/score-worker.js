import { renderScore } from './score.js';

// Renders one score for core/score.js outside the page's own thread.
globalThis.onmessage = ({ data }) => {
  try {
    const { left, right } = renderScore(data);
    globalThis.postMessage({ left, right }, [left.buffer, right.buffer]);
  } catch (error) {
    globalThis.postMessage({ error: String(error?.message ?? error) });
  }
};
