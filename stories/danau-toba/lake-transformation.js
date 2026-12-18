import { hold, smooth, span } from '../../core/story-timeline.js';
import { createGoldenFish } from './golden-fish.js';
import { lakeLevel } from './lake-weather.js';

// Scene 8: Ibu leaps from the hillside at DIVE_START and enters the water at WATER_ENTRY.
export const DIVE_START = 6.2;
export const WATER_ENTRY = 7.05;
// The golden fish leaps once more near Samosir's hill, as if to say goodbye.
export const FAREWELL_LEAP = Object.freeze([8.7, 9.5]);

export function createLakeTransformation(THREE, scene, kit, [x, z]) {
  const { mesh, matte, round, facet } = kit;
  const fish = createGoldenFish(THREE, scene, kit, 'Mother as the golden fish');
  fish.scale.setScalar(.89);
  const wave = mesh(new THREE.RingGeometry(.87, 1, 24).rotateX(-Math.PI / 2),
    matte(0xc9e5da), x, lakeLevel + .024, z, 1, 1, 1);
  wave.name = 'Mother’s dive ripple';
  const drops = Array.from({ length: 14 }, (_, i) => {
    const gold = i % 3 === 0;
    const droplet = mesh(gold ? facet : round, matte(gold ? 0xffd16b : 0xc5e7df), x, lakeLevel, z, .057, .084, .055);
    droplet.name = 'Mother’s transformation splash';
    return droplet;
  });
  return {
    update(time) {
      const fx = x - 1.42, fz = z + 1.55;
      const farewell = span(time, FAREWELL_LEAP);
      const second = span(time, [FAREWELL_LEAP[0], FAREWELL_LEAP[0] + .84]);
      const splash = second > 0 && second < 1 ? second : span(time, [WATER_ENTRY, WATER_ENTRY + .84]);
      wave.visible = splash > 0 && splash < 1;
      wave.position.set(second > 0 && second < 1 ? fx : x, lakeLevel + .024, second > 0 && second < 1 ? fz : z);
      const radius = .14 + 1.13 * smooth(splash);
      wave.scale.set(radius, 1, radius);
      drops.forEach((drop, i) => {
        const step = smooth(span(time - i % 3 * .022, [WATER_ENTRY - .05, WATER_ENTRY + .75]));
        const a = i * 2.4;
        drop.visible = step > 0 && step < 1;
        drop.position.set(x + Math.cos(a) * step * (.63 + i % 3 * .14),
          lakeLevel + Math.sin(Math.PI * step) * (.55 + i % 4 * .22),
          z + Math.sin(a) * step * (.61 + i % 3 * .13));
      });
      const swim = smooth(span(time, [WATER_ENTRY + .16, WATER_ENTRY + 1.43]));
      const leap = hold(time, [WATER_ENTRY + .15, WATER_ENTRY + .54], .31);
      fish.visible = time > WATER_ENTRY + .15 && time < WATER_ENTRY + 1.46;
      fish.position.set(x - 1.42 * swim, lakeLevel - .17 + 1.00 * leap - .62 * smooth(span(swim, [.52, 1])),
        z + 1.55 * swim);
      fish.rotation.y = 2.27;
      fish.rotation.z = -.33 + .68 * smooth(span(swim, [.05, .68]));
      if (farewell > 0 && farewell < 1) {
        fish.visible = true;
        fish.position.set(fx - .5 * farewell, lakeLevel - .17 + 1.1 * Math.sin(Math.PI * farewell), fz + .3 * farewell);
        fish.rotation.z = -.6 + 1.2 * farewell;
      }
    },
  };
}
