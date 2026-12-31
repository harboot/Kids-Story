// Optional narration is a separate, explicitly downloaded offline cache.
import { siteUrl } from './site-url.js';
const CACHE = 'harboot-narration-v1';
const AUTO = 'kids-story-audio-auto';
const PACKS = 'kids-story-audio-packs';
export const NARRATION = Object.freeze({
  en: [
  {
    "scene": "under-the-sea",
    "file": "stories/little-mermaid/narration/en/little-mermaid-scene-01-en.mp3",
    "size": 374588,
    "revision": "e5eff6975535ddc04394dfb4073631bc303eb415"
  },
  {
    "scene": "treasures",
    "file": "stories/little-mermaid/narration/en/little-mermaid-scene-02-en.mp3",
    "size": 404396,
    "revision": "c8add5d2c66679e45b2277d9e703af348e72f0ae"
  },
  {
    "scene": "birthday",
    "file": "stories/little-mermaid/narration/en/little-mermaid-scene-03-en.mp3",
    "size": 385136,
    "revision": "868349c389ac95b000898a1619bda5e8bed5da1f"
  },
  {
    "scene": "storm",
    "file": "stories/little-mermaid/narration/en/little-mermaid-scene-04-en.mp3",
    "size": 395540,
    "revision": "f055feb8093ffb0f624b9f323bb96b7c5f7525ca"
  },
  {
    "scene": "beach",
    "file": "stories/little-mermaid/narration/en/little-mermaid-scene-05-en.mp3",
    "size": 359108,
    "revision": "cb5f7aa463810354beb8ea0f0db7600e1f6f56b2"
  },
  {
    "scene": "palace",
    "file": "stories/little-mermaid/narration/en/little-mermaid-scene-06-en.mp3",
    "size": 381716,
    "revision": "1828a3988350cd493ef1038922a2adb6fe039570"
  },
  {
    "scene": "cave",
    "file": "stories/little-mermaid/narration/en/little-mermaid-scene-07-en.mp3",
    "size": 416852,
    "revision": "c35b1c6c03ef12885f26021ba0de0896514c13b4"
  },
  {
    "scene": "garden",
    "file": "stories/little-mermaid/narration/en/little-mermaid-scene-08-en.mp3",
    "size": 383768,
    "revision": "2f118fe89fa151ce818e7491bfdb6d36fe89d4d4"
  },
  {
    "scene": "party",
    "file": "stories/little-mermaid/narration/en/little-mermaid-scene-09-en.mp3",
    "size": 392156,
    "revision": "f439df934cfa6ab037ee394bfbb233f700bf942a"
  },
  {
    "scene": "air",
    "file": "stories/little-mermaid/narration/en/little-mermaid-scene-10-en.mp3",
    "size": 397268,
    "revision": "bd1ad7bf32884892d3075f2f05d0c9802400de50"
  }
],
  id: [],
});
const storage = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch {} },
};
export const audioAuto = () => storage.get(AUTO) === 'true';
export const setAudioAuto = value => storage.set(AUTO, String(Boolean(value)));
function packs() { try { return JSON.parse(storage.get(PACKS) || '[]'); } catch { return []; } }
const url = item => siteUrl(item.file) + '?v=' + item.revision;
export const packBytes = language => (NARRATION[language] || []).reduce((sum, item) => sum + item.size, 0);
export async function downloadPack(language, progress = () => {}) {
  const items = NARRATION[language] || [];
  if (!items.length || !globalThis.caches) return false;
  const cache = await caches.open(CACHE);
  for (let i = 0; i < items.length; i++) {
    const key = url(items[i]);
    if (!await cache.match(key)) {
      const response = await fetch(key, { cache: 'no-store' });
      if (!response.ok || response.status === 206 || (await response.clone().arrayBuffer()).byteLength !== items[i].size) throw new Error('Audio download failed');
      await cache.put(key, response);
    }
    progress(i + 1, items.length);
  }
  storage.set(PACKS, JSON.stringify([...new Set([...packs(), language])]));
  return true;
}
export function updateDownloadedPacks() {
  if (audioAuto()) for (const lang of packs()) downloadPack(lang).catch(() => {});
}
/** Plays cached audio only. Absence, revoked playback permission and cache errors are silent. */
export function createWatchNarration() {
  let audio = null, objectUrl = null, generation = 0, playing = true;
  function stop() {
    generation++;
    if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); audio = null; }
    if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null; }
  }
  async function start(story, scene, language, clock) {
    stop();
    const ticket = generation;
    const item = story === 'little-mermaid' && (NARRATION[language] || []).find(entry => entry.scene === scene);
    if (!item || !globalThis.caches) return;
    try {
      const response = await (await caches.open(CACHE)).match(url(item));
      if (!response) return;
      const blob = await response.blob();
      if (ticket !== generation) return;
      objectUrl = URL.createObjectURL(blob);
      audio = new Audio(objectUrl);
      audio.muted = storage.get('kids-story-muted') === '1';
      audio.currentTime = Math.max(0, clock());
      if (playing) audio.play().catch(() => {});
    } catch { /* Narration is optional; captions still work. */ }
  }
  function sync(time) {
    if (audio && Number.isFinite(audio.duration) && Math.abs(audio.currentTime - time) > 0.4) audio.currentTime = Math.min(time, audio.duration);
  }
  function refreshMute() { if (audio) audio.muted = storage.get('kids-story-muted') === '1'; }
  function setPlaying(value) {
    playing = value;
    if (!audio) return;
    if (value) audio.play().catch(() => {});
    else audio.pause();
  }
  return { start, stop, sync, setPlaying, refreshMute };
}
