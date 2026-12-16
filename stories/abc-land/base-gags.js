import { createHitBox } from '../../core/story-scene.js';
import { smooth, span } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// The things round the base that are not letters still answer every tap with a
// short, friendly reaction (there are no wrong taps): dome doors open and the
// windows glow, the rover rolls out and back, the greenhouse plants bounce, Earth
// turns, the planet's rings shimmer, the flag waves, the antenna blinks and the top
// crate hops.
export function createBaseGags(THREE, base, sky, sound) {
  const gags = [];
  const add = (id, object, hit, duration, soundKey, apply) => {
    let progress = 0;
    const reaction = createTapReaction({ duration, apply(t) { progress = t; }, rest() { progress = 0; } });
    gags.push({ id, object, hit, reaction, onTap() { reaction.trigger(); sound(soundKey); }, apply: (time) => apply(progress, time) });
  };

  base.domes.forEach((dome, i) => {
    const glow = dome.glow.emissive.clone(), bright = new THREE.Color(0xffd27a);
    add(`dome-${i + 1}`, dome.house, createHitBox(THREE, dome.house, { y: .9, radius: 1.9 }), 2.4, 'domeDoor', t => {
      dome.door.rotation.y = -1.6 * pulse(span(t, [0, 1])) ** .7;
      dome.glow.emissive.copy(glow).lerp(bright, pulse(t));
    });
  });

  const roverHome = base.rover.position.clone();
  add('rover', base.rover, createHitBox(THREE, base.rover, { y: .8, radius: 1.5 }), 2.6, 'roverHum', t => {
    const out = 1.6 * Math.sin(Math.PI * smooth(t));
    base.rover.position.copy(roverHome);
    base.rover.translateX(out);
    for (const wheel of base.wheels) wheel.rotation.z = -out / .38;
    base.chassis.position.y = .03 * Math.sin(t * Math.PI * 8) * pulse(t);
  });

  add('greenhouse', base.greenhouse, createHitBox(THREE, base.greenhouse, { y: 1, radius: 2.2 }), 2.2, 'plantsGrow', t => {
    const k = pulse(t);
    base.plants.scale.set(1 + .15 * k, 1 + .5 * k, 1 + .15 * k);
  });

  add('earth', sky.earth, createHitBox(THREE, sky.earth, { radius: 9 }), 2.6, 'earthTurn', t => {
    sky.globe.rotation.y = Math.PI * 2 * smooth(t);
  });

  add('planet', sky.planet, createHitBox(THREE, sky.planet, { radius: 9 }), 2.6, 'ringShimmer', t => {
    sky.ring.rotation.set(.5 + .18 * pulse(t), Math.PI * 2 * smooth(t), .35);
  });

  add('flag', base.flag, createHitBox(THREE, base.flag, { y: 1.5, radius: .9 }), 2.4, 'flagFlap', (t, time) => {
    base.cloth.rotation.y = .5 * pulse(t) * Math.sin(time * 5);
  });

  const beacon = base.beacon, beaconIdle = beacon.emissive.clone(), beaconOn = new THREE.Color(0xff3030);
  add('antenna', base.antenna, createHitBox(THREE, base.antenna, { y: 2, radius: 1.1 }), 2.2, 'antennaBlink', t => {
    beacon.emissive.copy(beaconIdle).lerp(beaconOn, t > 0 && Math.floor(t * 8) % 2 === 0 ? 1 : 0);
  });

  add('crates', base.crates, createHitBox(THREE, base.crates, { y: .8, radius: 1.3 }), 2, 'crateHop', t => {
    const hop = pulse(span(t, [.05, .55])) + .4 * pulse(span(t, [.6, .9]));
    base.topCrate.position.y = .9 + .7 * hop;
    base.topCrate.rotation.y = .6 * pulse(span(t, [.05, .9]));
  });

  let time = 0;
  return {
    targets: gags.map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
    update(dt) {
      time += dt;
      for (const gag of gags) { gag.reaction.update(dt); gag.apply(time); }
    },
    reset() { time = 0; for (const gag of gags) gag.reaction.reset(); for (const gag of gags) gag.apply(0); },
  };
}
