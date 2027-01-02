import { createSparkles } from '../../core/effects/sparkles.js';
import { getLanguage, t } from '../../core/i18n.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, smooth, span } from '../../core/story-timeline.js';
import { LETTER_COLORS, LETTER_NAMES, LETTER_NAMES_ID, markId } from './letter-objects.js';

// What happens when a letter is tapped: its outline draws itself in the letter's
// colour along the thing's shape, stars burst, the badge shows "A found!", a chime
// plays and the voice says the letter's name, and the thing itself reacts. Every tap
// plays it all again; nothing is counted or saved (user, 2026-12-16).
export const REVEAL = Object.freeze({ end: 2.6, draw: [0, .8], fade: [2, 2.6], speakAt: .5 });

const hex = color => `#${color.toString(16).padStart(6, '0')}`;

/** One glowing stroke: a thin bar from (x1, y1) that grows towards (x2, y2). */
function createStroke(THREE, parent, material, [x1, y1, x2, y2], z, width) {
  const geometry = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
  const bar = new THREE.Mesh(geometry, material);
  bar.name = 'Letter outline';
  bar.position.set(x1, y1, z);
  bar.rotation.z = Math.atan2(-(x2 - x1), y2 - y1);
  bar.visible = false;
  parent.add(bar);
  return { bar, length: Math.hypot(x2 - x1, y2 - y1), width };
}

export function createLetterReveal(THREE, scene, letters, { sound, audio, badge, onFound = () => {} } = {}) {
  const sparkles = createSparkles(THREE, scene, { count: 96, name: 'Letter sparkles', fog: false });
  const center = new THREE.Vector3();
  const targets = letters.map(item => {
    const color = LETTER_COLORS[item.letter];
    const material = new THREE.MeshBasicMaterial({ color, fog: false });
    const width = .11 * Math.max(1, item.distance / 10) * (item.width ?? 1);
    const strokes = item.strokes.map(segment => createStroke(THREE, item.group, material, segment, item.front, width));
    const total = strokes.reduce((sum, s) => sum + s.length, 0);
    const clock = createActionClock(REVEAL.end);
    const radius = item.hitRadius ?? 3.2;
    const hit = createHitBox(THREE, item.group, { radius, y: item.center[1], name: `Letter ${item.letter} hit area` });
    hit.position.x = item.center[0];
    const state = { item, color, strokes, total, clock, film: -1 };

    function draw(t) {
      const drawn = smooth(span(t, REVEAL.draw)) * total, thin = 1 - smooth(span(t, REVEAL.fade));
      let before = 0;
      for (const s of strokes) {
        const part = Math.max(0, Math.min(1, (drawn - before) / s.length));
        before += s.length;
        s.bar.visible = t >= 0 && part > 0 && thin > 0;
        s.bar.scale.set(s.width * thin, Math.max(.001, s.length * part), s.width * thin);
      }
    }
    function onTap() {
      show();
      speak();
    }
    function speak() {
      const name = LETTER_NAMES[item.letter];
      // Without an Indonesian voice on the device, the English one says the English name.
      if (getLanguage() === 'id') audio?.speak?.(LETTER_NAMES_ID[item.letter], { lang: 'id', fallback: name, delay: REVEAL.speakAt });
      else audio?.speak?.(name, { delay: REVEAL.speakAt });
    }
    /** All but the voice: device speech is not used in a film (docs/WATCH.md). */
    function show() {
      clock.start();
      sound?.('found');
      badge?.show?.({ mark: item.letter, text: t('letters.found', { mark: item.letter }), color: hex(color) });
      item.group.localToWorld(center.set(item.center[0], item.center[1], item.front));
      const k = Math.max(1, item.distance / 10);
      sparkles.emit(center, { amount: 24, sphere: 1.4 * k, size: .16 * k, life: 1.3, tint: color });
      onFound(item.letter);
    }
    return { state, draw, show, target: { id: markId(item.letter), object: item.group, hit, onTap } };
  });

  const find = letter => targets.find(t => t.state.item.letter === letter);
  return {
    /** A film finds a letter, without the voice. */
    show: letter => find(letter).show(),
    /** A film's own outline: `t` seconds drawn, and lit for as long as the film says (-1 = off). */
    trace(letter, t) { find(letter).state.film = t; },
    targets: targets.map(t => t.target),
    /** Seconds into each letter's reveal (-1 when idle), for the things' own reactions. */
    time: letter => find(letter).state.clock.t,
    update(dt) {
      for (const t of targets) { const now = t.state.clock.update(dt); t.draw(t.state.film >= 0 ? Math.min(t.state.film, REVEAL.fade[0]) : now); }
      sparkles.update(dt);
    },
    reset() {
      for (const t of targets) { t.state.clock.reset(); t.state.film = -1; t.draw(-1); }
      sparkles.clear();
    },
  };
}
