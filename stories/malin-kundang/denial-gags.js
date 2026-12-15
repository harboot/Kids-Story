import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, hold } from '../../core/story-timeline.js';

export function createDenialGags(THREE, scene, kit, sound) {
  const { mesh, matte, box, round, facet } = kit;
  const ink = matte(0x483c48), sand = matte(0xe3c997);
  const jar = addGroup(THREE, scene, 'Shy octopus jar', -3.42, 0, .88);
  const clay = matte(0xb66d56);
  mesh(round, clay, 0, .25, 0, .32, .29, .31, jar);
  mesh(round, ink, 0, .526, 0, .183, .027, .183, jar);
  mesh(new THREE.TorusGeometry(.189, .026, 6, 14), clay, 0, .55, 0, 1, 1, 1, jar).rotation.x = Math.PI / 2;
  const octopus = addGroup(THREE, jar, 'Shy octopus', 0, .38, 0);
  const lilac = matte(0xac76b0);
  mesh(round, lilac, 0, .13, 0, .175, .174, .148, octopus);
  for (const side of [-1, 1]) {
    mesh(round, matte(0xffede4), side * .068, .143, .128, .052, .062, .028, octopus);
    mesh(round, ink, side * .07, .14, .153, .021, .029, .012, octopus);
  }
  const arms = [-1, 1].map(side => {
    const arm = addGroup(THREE, octopus, 'Octopus arm', side * .096, .034, .055);
    mesh(round, lilac, side * .102, .016, 0, .144, .035, .04, arm);
    return arm;
  });

  const broom = addGroup(THREE, scene, 'Runaway broom', 2.66, 0, -.91);
  const whisk = addGroup(THREE, broom, 'Broom dancer', 0, .12, 0);
  mesh(box, matte(0x946745), 0, .45, 0, .052, .94, .057, whisk);
  mesh(facet, matte(0xb68b52), 0, -.012, 0, .198, .13, .101, whisk);
  mesh(box, matte(0x98704b), 0, .07, 0, .199, .035, .093, whisk);
  const dust = addGroup(THREE, broom, 'Broom dust');
  for (let i = 0; i < 7; i++) {
    mesh(facet, sand, -.4 + i * .14, .05 + .046 * (i % 3), -.046 * (i % 2), .05, .058, .046, dust);
  }

  const buoy = addGroup(THREE, scene, 'Sleepy buoy', -2.1, -.06, 2.99);
  const bobber = addGroup(THREE, buoy, 'Yawning buoy');
  mesh(round, matte(0xcf755a), 0, .13, 0, .26, .29, .25, bobber);
  mesh(new THREE.CylinderGeometry(.245, .25, .081, 12), matte(0xf0daba), 0, .171, 0, 1, 1, 1, bobber);
  for (const x of [-.078, .078]) mesh(box, ink, x, .22, .228, .066, .022, .017, bobber).rotation.z = x;
  const mouth = addGroup(THREE, bobber, 'Buoy yawn', 0, .121, .231);
  mesh(round, ink, 0, 0, 0, .052, .068, .026, mouth);
  const bubbles = Array.from({ length: 4 }, (_, i) => {
    const bubble = addGroup(THREE, buoy, 'Buoy snore bubble', 0, .23, .24);
    const r = .045 + i * .018;
    mesh(round, matte(0xc1e1dd), 0, 0, 0, r, r, r, bubble);
    return bubble;
  });

  const actions = [
    ['octopus-jar', jar, .42, 'octopusPeek', (t, w) => {
      octopus.visible = w > .02;
      octopus.position.y = .38 + .63 * w;
      arms.forEach((arm, i) => { arm.rotation.z = (i ? 1 : -1) * w * (.54 + .35 * Math.sin(t * 8)); });
    }],
    ['runaway-broom', broom, .58, 'broomShuffle', (t, w) => {
      whisk.position.x = .52 * w * Math.sin(t * 6);
      whisk.position.y = .12 + .14 * w * Math.sin(t * 10) ** 2;
      whisk.rotation.z = .36 * w * Math.sin(t * 6);
      dust.visible = w > .02;
      dust.position.x = -.29 * w * Math.sin(t * 6);
      dust.scale.setScalar(.49 + .61 * w);
    }],
    ['sleepy-buoy', buoy, .26, 'buoyYawn', (t, w) => {
      bobber.position.y = .16 * w * Math.sin(t * 7);
      bobber.rotation.z = .55 * w * Math.sin(t * 6);
      mouth.scale.y = .22 + w;
      bubbles.forEach((bubble, i) => {
        const rise = Math.max(0, Math.min(1, (t - .5 - i * .18) / 1.22));
        bubble.visible = w > .07 && rise > 0 && rise < 1;
        bubble.position.set(.31 * rise + .09 * Math.sin(rise * 4 + i), .24 + .71 * rise, .25);
        bubble.scale.setScalar(Math.sin(Math.PI * rise));
      });
    }],
  ].map(([id, object, y, cue, pose]) => ({
    id, object, cue, pose, clock: createActionClock(2.55), hit: createHitBox(THREE, object, { y, radius: .42 }),
  }));
  return {
    targets: actions.map(({ id, object, cue, clock, hit }) => ({
      id, object, hit, onTap() { if (!clock.active) { clock.start(); sound(cue); } },
    })),
    update(dt) {
      for (const { clock, pose } of actions) {
        const t = clock.update(dt);
        pose(t, hold(t, [0, 1.98], .44));
      }
    },
    reset() {
      for (const { clock, pose } of actions) { clock.reset(); pose(0, 0); }
    },
  };
}
