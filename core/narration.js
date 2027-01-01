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
  },
  {
    "scene": "farm",
    "file": "stories/three-little-pigs/narration/en/three-little-pigs-scene-01-en.mp3",
    "size": 395828,
    "revision": "a1f409562820b8fe998a9e037a2a0d7843023e95"
  },
  {
    "scene": "straw",
    "file": "stories/three-little-pigs/narration/en/three-little-pigs-scene-02-en.mp3",
    "size": 400328,
    "revision": "f8fdb444c53087d462d274e4942827984a8d6f70"
  },
  {
    "scene": "sticks",
    "file": "stories/three-little-pigs/narration/en/three-little-pigs-scene-03-en.mp3",
    "size": 413648,
    "revision": "7586e4ada40e49b6f91d7340e9d451bef0ec0b96"
  },
  {
    "scene": "bricks",
    "file": "stories/three-little-pigs/narration/en/three-little-pigs-scene-04-en.mp3",
    "size": 407852,
    "revision": "1855cf2f44c21f028fe23c74132b879e6c4cab41"
  },
  {
    "scene": "huff",
    "file": "stories/three-little-pigs/narration/en/three-little-pigs-scene-05-en.mp3",
    "size": 411848,
    "revision": "f657f83775b50eff6f21394adb75bbbca29d4fb0"
  },
  {
    "scene": "puff",
    "file": "stories/three-little-pigs/narration/en/three-little-pigs-scene-06-en.mp3",
    "size": 406412,
    "revision": "bfee4302cf27580fe18772e8f367234f773defca"
  },
  {
    "scene": "chase",
    "file": "stories/three-little-pigs/narration/en/three-little-pigs-scene-07-en.mp3",
    "size": 403604,
    "revision": "dac63762b789d22ea98faa61c962ae3184ef1f71"
  },
  {
    "scene": "strong",
    "file": "stories/three-little-pigs/narration/en/three-little-pigs-scene-08-en.mp3",
    "size": 401012,
    "revision": "ce3af7d4ed37db2ee69995a30fbf84b7f20d087c"
  },
  {
    "scene": "chimney",
    "file": "stories/three-little-pigs/narration/en/three-little-pigs-scene-09-en.mp3",
    "size": 406736,
    "revision": "129732e5c6f0b06653d2eb9e5e4f1298586c4a0a"
  },
  {
    "scene": "dinner",
    "file": "stories/three-little-pigs/narration/en/three-little-pigs-scene-10-en.mp3",
    "size": 404288,
    "revision": "2bfe03573c7ac99b0d7f7cb911a3ebafb66a42ad"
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
export function createWatchNarration({ onMissing = () => {}, onClear = () => {}, onDucking = () => {}, getVolume = () => 1 } = {}) {
  let audio = null, objectUrl = null, generation = 0, playing = true, audible = false;
  const setDuck = value => onDucking(Boolean(value));
  function refreshVolume() {
    if (!audio) return;
    const value = Number(getVolume());
    audio.volume = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 1;
    audio.muted = audio.volume === 0;
    setDuck(audible && playing && !audio.muted);
  }
  function stop() {
    generation++;
    audible = false;
    setDuck(false);
    onClear();
    if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); audio = null; }
    if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null; }
  }
  async function start(story, scene, language, clock) {
    stop();
    const ticket = generation;
    const item = (NARRATION[language] || []).find(entry => entry.scene === scene && entry.file.startsWith('stories/' + story + '/'));
    if (!item) return;
    const missing = () => {
      if (ticket === generation && playing && storage.get('kids-story-muted') !== '1') onMissing();
    };
    if (!globalThis.caches) { missing(); return; }
    let response;
    try { response = await (await caches.open(CACHE)).match(url(item)); }
    catch { missing(); return; }
    if (!response) { missing(); return; }
    try {
      const blob = await response.blob();
      if (ticket !== generation) return;
      objectUrl = URL.createObjectURL(blob);
      audio = new Audio(objectUrl);
      const current = audio;
      current.addEventListener('playing', () => { if (audio === current) { audible = true; refreshVolume(); } });
      for (const event of ['pause','ended','error','waiting']) current.addEventListener(event, () => {
        if (audio === current) { audible = false; setDuck(false); }
      });
      refreshVolume();
      audio.currentTime = Math.max(0, clock());
      if (playing) audio.play().catch(() => {});
    } catch { /* Narration is optional; captions still work. */ }
  }
  function sync(time) {
    if (audio && Number.isFinite(audio.duration) && Math.abs(audio.currentTime - time) > 0.4) audio.currentTime = Math.min(time, audio.duration);
  }
  function refreshMute() { refreshVolume(); if (getVolume() === 0) onClear(); }
  function setPlaying(value) {
    playing = value;
    if (!value) { audible = false; setDuck(false); onClear(); }
    if (!audio) return;
    if (value) audio.play().catch(() => {});
    else audio.pause();
  }
  return { start, stop, sync, setPlaying, refreshMute, refreshVolume };
}
