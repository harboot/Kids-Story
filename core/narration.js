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
  },
  {
    "scene": "garden",
    "file": "stories/rapunzel/narration/en/rapunzel-scene-01-en.mp3",
    "size": 466208,
    "revision": "07dc9bbbea9cfe4ac668dacbe493b35203cdef3f"
  },
  {
    "scene": "tower",
    "file": "stories/rapunzel/narration/en/rapunzel-scene-02-en.mp3",
    "size": 470060,
    "revision": "831b61fe85f409603cf59fc503beb909a2d7fde2"
  },
  {
    "scene": "song",
    "file": "stories/rapunzel/narration/en/rapunzel-scene-03-en.mp3",
    "size": 394316,
    "revision": "4160babdd531190a582a883df84b1c45e45077e8"
  },
  {
    "scene": "climb",
    "file": "stories/rapunzel/narration/en/rapunzel-scene-04-en.mp3",
    "size": 442628,
    "revision": "eaed54e1d672105b64b91951eb60d01044fd5135"
  },
  {
    "scene": "friend",
    "file": "stories/rapunzel/narration/en/rapunzel-scene-05-en.mp3",
    "size": 440324,
    "revision": "d621cc93cd693424fd7b66bd6bc7b90e3ada3d55"
  },
  {
    "scene": "snip",
    "file": "stories/rapunzel/narration/en/rapunzel-scene-06-en.mp3",
    "size": 429704,
    "revision": "3e7642779642b1f73ba4116154e73ad9266b929d"
  },
  {
    "scene": "away",
    "file": "stories/rapunzel/narration/en/rapunzel-scene-07-en.mp3",
    "size": 471104,
    "revision": "cdcb9d50baea5b36325f358c8daa0e03fb46545a"
  },
  {
    "scene": "fall",
    "file": "stories/rapunzel/narration/en/rapunzel-scene-08-en.mp3",
    "size": 461348,
    "revision": "91620535cca442f3c02d106f86633fc68f977f9f"
  },
  {
    "scene": "found",
    "file": "stories/rapunzel/narration/en/rapunzel-scene-09-en.mp3",
    "size": 464660,
    "revision": "b65cba869403d31521d82caee7b9aa68e4ac53b2"
  },
  {
    "scene": "home",
    "file": "stories/rapunzel/narration/en/rapunzel-scene-10-en.mp3",
    "size": 489752,
    "revision": "899dc47b4881b03be59231e6fb16bae209f47eb1"
  },
  {
    "scene": "workshop",
    "file": "stories/pinocchio/narration/en/pinocchio-scene-01-en.mp3",
    "size": 414800,
    "revision": "8e0f6669412f430933701821f3395d94005c60e4"
  },
  {
    "scene": "alive",
    "file": "stories/pinocchio/narration/en/pinocchio-scene-02-en.mp3",
    "size": 410264,
    "revision": "accfbc84c4e845383b3648b18c8ea51c86bdc314"
  },
  {
    "scene": "square",
    "file": "stories/pinocchio/narration/en/pinocchio-scene-03-en.mp3",
    "size": 388808,
    "revision": "b374e6a60bb26a2017684c04de3d732a643ac224"
  },
  {
    "scene": "show",
    "file": "stories/pinocchio/narration/en/pinocchio-scene-04-en.mp3",
    "size": 413252,
    "revision": "ea0cfa7157b683df1a651a7697c9bf3bbc7e1820"
  },
  {
    "scene": "treehouse",
    "file": "stories/pinocchio/narration/en/pinocchio-scene-05-en.mp3",
    "size": 400724,
    "revision": "cea55a00ef9f7a973f248413a57ccb72204c02ec"
  },
  {
    "scene": "playtime",
    "file": "stories/pinocchio/narration/en/pinocchio-scene-06-en.mp3",
    "size": 407996,
    "revision": "13248332dfee9aaf77c6585faeabbc7aa318c839"
  },
  {
    "scene": "shore",
    "file": "stories/pinocchio/narration/en/pinocchio-scene-07-en.mp3",
    "size": 421964,
    "revision": "105d235a3e7f090e0654a29daf377e0ff3e9f4f1"
  },
  {
    "scene": "belly",
    "file": "stories/pinocchio/narration/en/pinocchio-scene-08-en.mp3",
    "size": 397088,
    "revision": "2ed7965a3cefc33f19c547f43822b824701f5d84"
  },
  {
    "scene": "swim",
    "file": "stories/pinocchio/narration/en/pinocchio-scene-09-en.mp3",
    "size": 433232,
    "revision": "893f9b0a6d535b7b652e9f53b33cceffe81bbcc9"
  },
  {
    "scene": "home",
    "file": "stories/pinocchio/narration/en/pinocchio-scene-10-en.mp3",
    "size": 439388,
    "revision": "8c439af4a86f37ec5c8f58b60dfd3211727b92b3"
  },
  {
    "scene": "farm",
    "file": "stories/jack-and-the-beanstalk/narration/en/jack-and-the-beanstalk-scene-01-en.mp3",
    "size": 477584,
    "revision": "e598ea9f790628258af24f19ad03b44d2122e26b"
  },
  {
    "scene": "magic-beans",
    "file": "stories/jack-and-the-beanstalk/narration/en/jack-and-the-beanstalk-scene-02-en.mp3",
    "size": 460448,
    "revision": "e79eeeab01b36bc49a0da4327fab82135b118538"
  },
  {
    "scene": "beanstalk",
    "file": "stories/jack-and-the-beanstalk/narration/en/jack-and-the-beanstalk-scene-03-en.mp3",
    "size": 515240,
    "revision": "87da7fdaedfad6d3420b8bfa7a94a8c899a8ad8a"
  },
  {
    "scene": "above-clouds",
    "file": "stories/jack-and-the-beanstalk/narration/en/jack-and-the-beanstalk-scene-04-en.mp3",
    "size": 501596,
    "revision": "8710632f9de6ffb0683b888f332525fae6b61bcb"
  },
  {
    "scene": "giant-kitchen",
    "file": "stories/jack-and-the-beanstalk/narration/en/jack-and-the-beanstalk-scene-05-en.mp3",
    "size": 497636,
    "revision": "a5f88d0b049bc4b52da04529c9e1a0120474713b"
  },
  {
    "scene": "singing-harp",
    "file": "stories/jack-and-the-beanstalk/narration/en/jack-and-the-beanstalk-scene-06-en.mp3",
    "size": 477764,
    "revision": "777c7be214fa08db063e47ce8932749f7401ba2a"
  },
  {
    "scene": "cloud-run",
    "file": "stories/jack-and-the-beanstalk/narration/en/jack-and-the-beanstalk-scene-07-en.mp3",
    "size": 483236,
    "revision": "facde95a2788da50078436c2580048425ee37ad8"
  },
  {
    "scene": "down-beanstalk",
    "file": "stories/jack-and-the-beanstalk/narration/en/jack-and-the-beanstalk-scene-08-en.mp3",
    "size": 473228,
    "revision": "d225451a9edb5a9820aba7d0104c4c27785e197e"
  },
  {
    "scene": "falling-beanstalk",
    "file": "stories/jack-and-the-beanstalk/narration/en/jack-and-the-beanstalk-scene-09-en.mp3",
    "size": 446228,
    "revision": "e095e50f94aac07142cddf639d2ddd54637d74cd"
  },
  {
    "scene": "happy-home",
    "file": "stories/jack-and-the-beanstalk/narration/en/jack-and-the-beanstalk-scene-10-en.mp3",
    "size": 480536,
    "revision": "6c913c40d55b4da01ba6c20dc396938e9f2baedb"
  },
  {
    "scene": "hatch",
    "file": "stories/ugly-duckling/narration/en/ugly-duckling-scene-01-en.mp3",
    "size": 480716,
    "revision": "805fdc39bf3ef1276c70b24ae21893841d4755bf"
  },
  {
    "scene": "swim",
    "file": "stories/ugly-duckling/narration/en/ugly-duckling-scene-02-en.mp3",
    "size": 503540,
    "revision": "ce1b5048d9ee45746b6766a3b6b678459c97e5b2"
  },
  {
    "scene": "yard",
    "file": "stories/ugly-duckling/narration/en/ugly-duckling-scene-03-en.mp3",
    "size": 519884,
    "revision": "d31845907922272e803a0e5e8b5c0a94d2cead05"
  },
  {
    "scene": "marsh",
    "file": "stories/ugly-duckling/narration/en/ugly-duckling-scene-04-en.mp3",
    "size": 513620,
    "revision": "4e1ab63d23e24637f7b79bcee0b7bca4eb783baf"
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
// Check the exact versioned cache keys without downloading any audio.
export async function hasMissingNarration() {
  const items = Object.values(NARRATION).flat();
  if (!items.length) return false;
  if (!globalThis.caches) return true;
  try {
    const cache = await caches.open(CACHE);
    const keys = new Set((await cache.keys()).map(request => request.url));
    return items.some(item => !keys.has(url(item)));
  } catch { return true; }
}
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
  return Promise.all(audioAuto() ? packs().map(lang => downloadPack(lang).catch(() => {})) : []);
}
/** Plays cached audio only. Absence, revoked playback permission and cache errors are silent. */
export function createWatchNarration({ onMissing = () => {}, onClear = () => {}, onDucking = () => {}, getVolume = () => 1 } = {}) {
  let audio = null, objectUrl = null, generation = 0, playing = true, audible = false;
  let missingNotified = false; // one reminder per app session, across all scenes and stories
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
      if (!missingNotified && ticket === generation && playing && storage.get('kids-story-muted') !== '1') {
        missingNotified = true;
        onMissing();
      }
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
