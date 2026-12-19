// Costumes of the ABC Land cast. The same three friends appear in every scene (user,
// 2026-12-16): a little kid (the main and largest figure), a round robot on one wheel
// and a small three-eyed alien. Their bodies stay the same (characters.js); each
// scene's theme dresses them: the kid's clothes and extras, and extras on the robot
// and the alien. A new theme adds an entry here; `dress` adds meshes to the named
// joints or groups it is given (they move with them and are merged like other parts).
export const COSTUMES = Object.freeze({
  space: Object.freeze({
    kid: Object.freeze({
      name: 'Little astronaut',
      clothing: {
        top: { style: 'winter_jacket', color: '#f1f3f8' },
        bottom: { style: 'trousers', color: '#f1f3f8' },
        footwear: { style: 'boots', color: '#8d96aa' },
      },
      hair: { style: 'short', color: '#3a2a22' },
      // A clear bubble helmet with its collar and a light, an oxygen pack, a chest panel and a stripe.
      dress(THREE, { mesh, matte, box, round }, { head, chest }) {
        const orange = matte(0xf07a2e), grey = matte(0x9aa3b5);
        const glass = new THREE.MeshLambertMaterial({ color: 0xd8f0ff, emissive: 0x1d3c55, transparent: true, opacity: .28, depthWrite: false });
        mesh(new THREE.IcosahedronGeometry(1, 2), glass, 0, .06, .01, .27, .28, .27, head).name = 'Helmet glass';
        mesh(new THREE.TorusGeometry(.16, .045, 5, 14), grey, 0, -.17, 0, 1, 1, 1, head).rotation.x = Math.PI / 2;
        mesh(round, matte(0xffd24a), .12, .27, -.05, .035, .035, .035, head);
        mesh(box, matte(0xdfe3ec), 0, .02, -.2, .3, .36, .14, chest);
        for (const x of [-.08, .08]) mesh(new THREE.CylinderGeometry(.045, .045, .3, 8), orange, x, .03, -.29, 1, 1, 1, chest);
        mesh(box, matte(0x3d8ee8), .06, .03, .15, .1, .08, .03, chest);
        mesh(round, matte(0xe84a4a), -.06, .05, .16, .025, .025, .02, chest);
        mesh(box, orange, 0, -.12, .15, .3, .03, .02, chest);
      },
    }),
    // In space the robot and the alien come as they are.
    robot: Object.freeze({ name: 'Robot', dress() {} }),
    alien: Object.freeze({ name: 'Alien', dress() {} }),
  }),
  forest: Object.freeze({
    kid: Object.freeze({
      name: 'Little explorer',
      hop: .45,
      clothing: {
        top: { style: 'long_sleeve_shirt', color: '#efe2c4' },
        bottom: { style: 'shorts', color: '#8a6038' },
        footwear: { style: 'boots', color: '#6a4a30' },
      },
      hair: { style: 'short', color: '#3a2a22' },
      // A brimmed explorer hat with a leaf, a moss-green vest with pockets, a little
      // backpack and a glowing lantern in the left hand.
      dress(THREE, { mesh, matte, box, round }, { head, chest, leftHand }) {
        const hat = matte(0x9a7448), green = matte(0x5f8f48), pocket = matte(0x4c7a3a);
        mesh(new THREE.CylinderGeometry(.3, .3, .03, 14), hat, 0, .2, 0, 1, 1, 1, head);
        mesh(new THREE.CylinderGeometry(.16, .19, .15, 12), hat, 0, .28, 0, 1, 1, 1, head);
        mesh(new THREE.CylinderGeometry(.195, .195, .04, 12), matte(0x4c3a28), 0, .23, 0, 1, 1, 1, head);
        mesh(round, green, .17, .28, .02, .03, .09, .015, head).rotation.z = -.6;
        for (const side of [-1, 1]) {
          mesh(box, green, side * .085, -.02, .14, .13, .3, .035, chest);
          mesh(box, pocket, side * .085, -.09, .162, .08, .07, .015, chest);
        }
        mesh(box, green, 0, -.01, -.14, .3, .32, .035, chest);
        mesh(box, matte(0xa0703e), 0, .0, -.22, .24, .28, .13, chest);
        mesh(box, matte(0x7a5230), 0, .1, -.16, .25, .08, .02, chest);
        const glow = new THREE.MeshLambertMaterial({ color: 0xffe6a0, emissive: 0xc88a20, flatShading: true });
        mesh(new THREE.TorusGeometry(.05, .012, 3, 8, Math.PI), matte(0x4c3a28), 0, -.08, 0, 1, 1, 1, leftHand);
        mesh(new THREE.CylinderGeometry(.06, .06, .12, 6), glow, 0, -.2, 0, 1, 1, 1, leftHand);
        mesh(new THREE.ConeGeometry(.08, .06, 6), matte(0x4c3a28), 0, -.12, 0, 1, 1, 1, leftHand);
        mesh(new THREE.CylinderGeometry(.07, .07, .02, 6), matte(0x4c3a28), 0, -.27, 0, 1, 1, 1, leftHand);
      },
    }),
    // The robot wears a cap of moss with a sprout that grows when it is tapped, and its
    // antenna light glows yellow-green like a firefly.
    robot: Object.freeze({
      name: 'Robot',
      dress(THREE, { mesh, matte, facet }, { head, light }) {
        mesh(facet, matte(0x5f8f48), 0, .2, 0, .26, .09, .24, head);
        mesh(facet, matte(0x6ea052), -.1, .25, .08, .1, .05, .1, head);
        const sprout = new THREE.Group();
        sprout.name = 'Robot sprout';
        sprout.position.set(.12, .24, 0);
        head.add(sprout);
        mesh(new THREE.CylinderGeometry(.012, .016, .16, 4), matte(0x6ab04a), 0, .08, 0, 1, 1, 1, sprout);
        for (const side of [-1, 1]) mesh(new THREE.SphereGeometry(.05, 6, 3), matte(0x8ad05a), side * .05, .16, 0, 1, .35, .6, sprout).rotation.z = side * .5;
        light.color.set(0xeaff8a);
        light.emissive.set(0x7a9010);
        return {
          react(t) { sprout.scale.set(1, 1 + 1.4 * Math.sin(Math.PI * Math.max(0, Math.min(1, t))), 1); },
          glow: time => .7 + .3 * Math.sin(time * 1.6),
        };
      },
    }),
    // The alien wears a little crown of flowers.
    alien: Object.freeze({
      name: 'Alien',
      dress(THREE, { mesh, matte, round }, { body }) {
        const petals = [matte(0xff9ad8), matte(0xffe27a), matte(0xb98cff)];
        mesh(new THREE.TorusGeometry(.27, .03, 4, 14), matte(0x5f9a48), 0, .8, 0, 1, 1, 1, body).rotation.x = Math.PI / 2;
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2 + .3;
          mesh(round, petals[i % 3], Math.cos(a) * .27, .84, Math.sin(a) * .27, .07, .06, .07, body);
        }
      },
    }),
  }),
  farm: Object.freeze({
    kid: Object.freeze({
      name: 'Little farmer',
      hop: .45,
      clothing: {
        top: { style: 'long_sleeve_shirt', color: '#d8483c' },
        bottom: { style: 'trousers', color: '#3d6fb8' },
        footwear: { style: 'boots', color: '#4a9a4a' },
      },
      hair: { style: 'short', color: '#3a2a22' },
      // A wide straw hat, the bib and straps of blue overalls over a red shirt, and a
      // little basket of eggs in the left hand.
      dress(THREE, { mesh, matte, box, round }, { head, chest, leftHand }) {
        const straw = matte(0xe8c860), denim = matte(0x3d6fb8);
        mesh(new THREE.CylinderGeometry(.36, .36, .03, 14), straw, 0, .2, 0, 1, 1, 1, head);
        mesh(new THREE.CylinderGeometry(.16, .19, .14, 12), straw, 0, .27, 0, 1, 1, 1, head);
        mesh(new THREE.CylinderGeometry(.195, .195, .04, 12), matte(0xc8423a), 0, .23, 0, 1, 1, 1, head);
        mesh(box, denim, 0, -.07, .14, .24, .22, .035, chest);
        mesh(box, matte(0x2e5a9a), 0, -.05, .162, .1, .07, .015, chest);
        for (const side of [-1, 1]) {
          mesh(box, denim, side * .09, .08, .13, .05, .2, .03, chest);
          mesh(box, denim, side * .09, .02, -.14, .05, .3, .03, chest);
          mesh(round, matte(0xf2d060), side * .09, .03, .16, .02, .02, .01, chest);
        }
        mesh(new THREE.TorusGeometry(.08, .012, 3, 8, Math.PI), matte(0x8a6238), 0, -.1, 0, 1, 1, 1, leftHand);
        mesh(new THREE.CylinderGeometry(.11, .08, .1, 8), matte(0xb88a52), 0, -.2, 0, 1, 1, 1, leftHand);
        for (const [x, z] of [[-.04, 0], [.04, .03], [0, -.04]]) mesh(round, matte(0xfaf2e0), x, -.15, z, .035, .045, .035, leftHand);
      },
    }),
    // The robot wears a little straw hat and carries a watering can that sprinkles
    // when it is tapped.
    robot: Object.freeze({
      name: 'Robot',
      dress(THREE, { mesh, matte, box }, { head, body }) {
        const straw = matte(0xe8c860);
        mesh(new THREE.CylinderGeometry(.3, .3, .025, 12), straw, 0, .2, 0, 1, 1, 1, head);
        mesh(new THREE.CylinderGeometry(.14, .17, .12, 10), straw, 0, .26, 0, 1, 1, 1, head);
        const arm = body.getObjectByName('Robot right arm');
        const can = new THREE.Group();
        can.name = 'Watering can';
        can.position.set(.04, -.34, .05);
        arm.add(can);
        const green = matte(0x3fb85a);
        mesh(new THREE.CylinderGeometry(.08, .09, .14, 8), green, 0, 0, 0, 1, 1, 1, can);
        mesh(new THREE.CylinderGeometry(.015, .02, .18, 5), green, .1, .04, 0, 1, 1, 1, can).rotation.z = -.9;
        mesh(new THREE.CylinderGeometry(.035, .02, .03, 6), green, .17, .1, 0, 1, 1, 1, can).rotation.z = -.9;
        const water = new THREE.MeshBasicMaterial({ color: 0x9ad8ff, transparent: true, opacity: .85, depthWrite: false });
        const drops = Array.from({ length: 6 }, (_, i) => {
          const drop = mesh(box, water, .2, .1, 0, .025, .05, .025, can);
          drop.name = `Water drop ${i + 1}`;
          drop.visible = false;
          return drop;
        });
        return {
          react(t) {
            drops.forEach((drop, i) => {
              const p = ((t * 4 + i / drops.length) % 1);
              drop.visible = t > 0 && t < 1;
              drop.position.set(.2 + .25 * p, .1 - .5 * p * p, (i % 3 - 1) * .04);
            });
          },
        };
      },
    }),
    // The alien wears a red neckerchief.
    alien: Object.freeze({
      name: 'Alien',
      dress(THREE, { mesh, matte }, { body }) {
        const red = matte(0xd8483c);
        mesh(new THREE.TorusGeometry(.4, .05, 4, 14), red, 0, .74, 0, 1, 1, 1, body).rotation.x = Math.PI / 2;
        mesh(new THREE.ConeGeometry(.14, .22, 3), red, 0, .62, .4, 1, 1, .4, body).rotation.x = Math.PI;
        for (const x of [-.05, .05]) mesh(new THREE.SphereGeometry(.015, 4, 3), matte(0xffffff), x, .66, .43, 1, 1, 1, body);
      },
    }),
  }),
  snow: Object.freeze({
    kid: Object.freeze({
      name: 'Little skier',
      hop: .45,
      clothing: {
        top: { style: 'winter_jacket', color: '#3a8ee8' },
        bottom: { style: 'trousers', color: '#2a3a6a' },
        footwear: { style: 'boots', color: '#8a5a3a' },
      },
      hair: { style: 'short', color: '#3a2a22' },
      // A knitted hat with a pompom, a long striped scarf, mittens and a snowball in the left hand.
      dress(THREE, { mesh, matte, round, box }, { head, chest, leftHand, rightHand }) {
        const knit = matte(0xe8443a), stripe = matte(0xf4f0e6), scarf = matte(0xf2c230);
        mesh(new THREE.SphereGeometry(.22, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), knit, 0, .1, 0, 1, .9, 1, head);
        mesh(new THREE.CylinderGeometry(.225, .225, .07, 12), stripe, 0, .11, 0, 1, 1, 1, head);
        mesh(round, stripe, 0, .33, 0, .07, .07, .07, head);
        mesh(new THREE.TorusGeometry(.13, .05, 5, 12), scarf, 0, .2, 0, 1, 1, 1, chest).rotation.x = Math.PI / 2;
        mesh(box, scarf, .08, .02, .15, .09, .3, .04, chest).rotation.z = .12;
        for (const y of [-.04, .06]) mesh(box, knit, .085, y, .175, .1, .04, .02, chest).rotation.z = .12;
        for (const hand of [leftHand, rightHand]) mesh(round, knit, 0, -.06, 0, .06, .07, .06, hand);
        mesh(round, matte(0xfafcff), 0, -.15, .02, .07, .07, .07, leftHand);
      },
    }),
    // The robot wears fluffy earmuffs and a striped scarf.
    robot: Object.freeze({
      name: 'Robot',
      dress(THREE, { mesh, matte, round }, { head, body }) {
        const fluff = matte(0xff8ab0);
        for (const side of [-1, 1]) mesh(round, fluff, side * .3, 0, 0, .07, .1, .1, head);
        mesh(new THREE.TorusGeometry(.3, .015, 3, 14, Math.PI), matte(0x8a8a96), 0, 0, 0, 1, 1, 1, head);
        const scarf = [matte(0x3fb85a), matte(0xf4f0e6)];
        for (let k = 0; k < 8; k++) {
          const a = k / 8 * Math.PI * 2;
          mesh(round, scarf[k % 2], Math.sin(a) * .2, .36, Math.cos(a) * .18, .07, .05, .07, body);
        }
        mesh(new THREE.BoxGeometry(.08, .22, .03), scarf[0], .12, .26, .2, 1, 1, 1, body).rotation.z = .2;
      },
    }),
    // The alien wears a little knitted hat with a pompom on top of its cone.
    alien: Object.freeze({
      name: 'Alien',
      dress(THREE, { mesh, matte, round }, { body }) {
        mesh(new THREE.ConeGeometry(.2, .3, 10), matte(0x3a7ef0), 0, 1.25, 0, 1, 1, 1, body);
        mesh(new THREE.CylinderGeometry(.21, .21, .06, 10), matte(0xf4f0e6), 0, 1.12, 0, 1, 1, 1, body);
        mesh(round, matte(0xf4f0e6), 0, 1.42, 0, .06, .06, .06, body);
      },
    }),
  }),
  planet: Object.freeze({
    kid: Object.freeze({
      name: 'Little visitor',
      hop: .5,
      clothing: {
        top: { style: 'jacket', color: '#2ec4b0' },
        bottom: { style: 'trousers', color: '#7a5ad8' },
        footwear: { style: 'boots', color: '#f2f4fa' },
      },
      hair: { style: 'short', color: '#3a2a22' },
      // Space goggles pushed up on the head, a star badge and a bubble backpack.
      dress(THREE, { mesh, matte, round, box }, { head, chest }) {
        const strap = matte(0x3a3a50), lens = new THREE.MeshLambertMaterial({ color: 0x9af0ff, emissive: 0x2a7a8a, flatShading: true });
        mesh(new THREE.TorusGeometry(.205, .02, 3, 16), strap, 0, .14, 0, 1, 1, 1, head).rotation.x = Math.PI / 2 - .25;
        for (const x of [-.07, .07]) mesh(new THREE.CylinderGeometry(.055, .055, .04, 10), lens, x, .2, .17, 1, 1, 1, head).rotation.x = Math.PI / 2 - .5;
        mesh(new THREE.OctahedronGeometry(.05, 0), matte(0xfff06a), -.08, .06, .16, 1, 1, .4, chest);
        mesh(new THREE.SphereGeometry(.15, 10, 6), new THREE.MeshLambertMaterial({ color: 0xc8f4ff, emissive: 0x2a5a7a, flatShading: true }), 0, .02, -.22, 1, 1.1, .8, chest);
        mesh(round, matte(0xff8ad8), 0, .05, -.24, .05, .05, .05, chest);
        mesh(box, strap, 0, -.13, -.18, .22, .04, .06, chest);
        // Bouncy antenna boppers, to look a little like the alien friend.
        for (const side of [-1, 1]) {
          mesh(new THREE.CylinderGeometry(.012, .012, .26, 4), strap, side * .08, .36, 0, 1, 1, 1, head).rotation.z = -side * .25;
          mesh(new THREE.OctahedronGeometry(.06, 0), matte(side < 0 ? 0xff8ad8 : 0xfff06a), side * .115, .5, 0, 1, 1, 1, head);
        }
      },
    }),
    // The robot has a little ring orbiting round it, like a ringed planet; it whirls on a tap.
    robot: Object.freeze({
      name: 'Robot',
      dress(THREE, { mesh, matte, round }, { body }) {
        const orbit = new THREE.Group();
        orbit.name = 'Robot orbit ring';
        orbit.position.y = .1;
        orbit.rotation.x = .35;
        body.add(orbit);
        mesh(new THREE.TorusGeometry(.48, .022, 3, 24), matte(0xfff06a), 0, 0, 0, 1, 1, 1, orbit).rotation.x = Math.PI / 2;
        mesh(round, matte(0xff8ad8), .48, 0, 0, .05, .05, .05, orbit);
        return {
          react(t) { const k = Math.max(0, Math.min(1, t)); orbit.rotation.y = Math.PI * 2 * k * k * (3 - 2 * k); },
        };
      },
    }),
    // At home the alien wears a little propeller cap.
    alien: Object.freeze({
      name: 'Alien',
      dress(THREE, { mesh, matte, box }, { body }) {
        mesh(new THREE.SphereGeometry(.17, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), matte(0xff8ad8), 0, 1.2, 0, 1, .8, 1, body);
        mesh(new THREE.CylinderGeometry(.02, .02, .12, 4), matte(0x3a3a50), 0, 1.36, 0, 1, 1, 1, body);
        const propeller = new THREE.Group();
        propeller.name = 'Alien propeller';
        propeller.position.y = 1.43;
        body.add(propeller);
        for (const color of [0xfff06a, 0x7af0e0]) mesh(box, matte(color), 0, 0, 0, .34, .015, .06, propeller).rotation.y = color === 0xfff06a ? 0 : Math.PI / 2;
        return {
          react(t, time) { const k = Math.max(0, Math.min(1, t)); propeller.rotation.y = (time * 3 + Math.PI * 2 * k * k * (3 - 2 * k)) % (Math.PI * 2); },
        };
      },
    }),
  }),
  candy: Object.freeze({
    kid: Object.freeze({
      name: 'Little baker',
      hop: .9,
      clothing: {
        top: { style: 'long_sleeve_shirt', color: '#ff9ac8' },
        bottom: { style: 'trousers', color: '#6a4ad8' },
        footwear: { style: 'boots', color: '#e8343a' },
      },
      hair: { style: 'short', color: '#3a2a22' },
      // A puffy chef's hat, a white apron with a heart and a lollipop in the left hand.
      dress(THREE, { mesh, matte, round, box }, { head, chest, hips, leftHand }) {
        const white = matte(0xfffaf4);
        mesh(new THREE.CylinderGeometry(.17, .17, .16, 12), white, 0, .2, 0, 1, 1, 1, head);
        for (const [x, z] of [[0, 0], [-.1, .04], [.1, .04], [0, -.08]]) mesh(round, white, x, .36, z, .14, .12, .14, head);
        mesh(box, white, 0, -.02, .17, .26, .34, .03, chest);
        mesh(round, matte(0xff4a7a), 0, .02, .19, .05, .045, .02, chest);
        mesh(box, white, 0, -.05, .15, .3, .22, .03, hips);
        mesh(new THREE.CylinderGeometry(.015, .015, .34, 4), white, 0, -.12, 0, 1, 1, 1, leftHand);
        mesh(new THREE.CylinderGeometry(.11, .11, .04, 12), matte(0x5ab8ff), 0, -.32, 0, 1, 1, 1, leftHand).rotation.x = Math.PI / 2;
        mesh(new THREE.TorusGeometry(.06, .018, 3, 10), white, 0, -.32, .025, 1, 1, 1, leftHand);
      },
    }),
    // A swirl of whipped cream with a cherry on top; the cherry hops on a tap.
    robot: Object.freeze({
      name: 'Robot',
      dress(THREE, { mesh, matte, round }, { head }) {
        const cream = matte(0xfffaf4);
        for (const [y, r] of [[.2, .16], [.26, .11], [.31, .06]]) mesh(round, cream, 0, y, 0, r, .06, r, head);
        const cherry = new THREE.Group();
        cherry.name = 'Robot cherry';
        cherry.position.y = .37;
        head.add(cherry);
        mesh(round, matte(0xe8143a), 0, 0, 0, .08, .08, .08, cherry);
        mesh(new THREE.CylinderGeometry(.01, .01, .14, 4), matte(0x3a8a2a), .03, .1, 0, 1, 1, 1, cherry).rotation.z = -.3;
        return {
          react(t) { const k = Math.max(0, Math.min(1, t)); cherry.position.y = .37 + .2 * Math.sin(Math.PI * k); },
        };
      },
    }),
    // A sprinkle doughnut swim ring round its middle and a little striped candy cap.
    alien: Object.freeze({
      name: 'Alien',
      dress(THREE, { mesh, matte, box }, { body }) {
        mesh(new THREE.TorusGeometry(.5, .13, 6, 16), matte(0xff9ac8), 0, .45, 0, 1, 1, 1, body).rotation.x = Math.PI / 2;
        const bits = [0xffd23a, 0x5ab8ff, 0x6ae06a, 0xffffff].map(color => matte(color));
        for (let k = 0; k < 12; k++) {
          const a = k / 12 * Math.PI * 2;
          mesh(box, bits[k % 4], Math.cos(a) * .5, .57, Math.sin(a) * .5, .08, .025, .025, body).rotation.y = a * 1.7;
        }
        mesh(new THREE.ConeGeometry(.2, .28, 10), matte(0xff4a6a), 0, 1.25, 0, 1, 1, 1, body);
        mesh(new THREE.CylinderGeometry(.205, .205, .05, 10), matte(0xffffff), 0, 1.14, 0, 1, 1, 1, body);
      },
    }),
  }),
  // Scene 7, the pirate sea (user 2026-12-19): a little captain, a robot in a bandana
  // with a hook and a little flag, the alien in a bandana peeking from a barrel.
  pirate: Object.freeze({
    kid: Object.freeze({
      name: 'Little captain',
      hop: .8,
      clothing: {
        top: { style: 'long_sleeve_shirt', color: '#fbf6ec' },
        bottom: { style: 'trousers', color: '#3a4a8a' },
        footwear: { style: 'boots', color: '#3a2a22' },
      },
      hair: { style: 'short', color: '#3a2a22' },
      // A three-cornered captain's hat with a gold trim and a star, red stripes on the
      // shirt, a wide belt with a gold buckle and a toy spyglass in the left hand. No eye
      // patch, so the face stays friendly and clear.
      dress(THREE, { mesh, matte, box, round }, { head, chest, hips, leftHand }) {
        const black = matte(0x22222e), gold = matte(0xe8b83a), red = matte(0xe8343a);
        mesh(new THREE.CylinderGeometry(.17, .2, .14, 12), black, 0, .27, 0, 1, 1, 1, head);
        for (let k = 0; k < 3; k++) {
          const a = k / 3 * Math.PI * 2;
          const corner = mesh(box, black, Math.sin(a) * .15, .22, Math.cos(a) * .15, .3, .1, .05, head);
          corner.rotation.y = a;
          corner.rotation.x = -.5;
        }
        mesh(new THREE.TorusGeometry(.2, .015, 3, 14), gold, 0, .21, 0, 1, 1, 1, head).rotation.x = Math.PI / 2;
        mesh(round, matte(0xffd23a), 0, .3, .2, .045, .045, .015, head);
        for (const y of [.08, -.02, -.12]) mesh(box, red, 0, y, .02, .34, .035, .3, chest);
        mesh(box, matte(0x5a3420), 0, .04, 0, .32, .07, .26, hips);
        mesh(box, gold, 0, .04, .135, .08, .06, .015, hips);
        mesh(new THREE.CylinderGeometry(.035, .045, .36, 8), matte(0xc89a5a), 0, -.14, 0, 1, 1, 1, leftHand);
        mesh(new THREE.CylinderGeometry(.05, .05, .06, 8), gold, 0, -.33, 0, 1, 1, 1, leftHand);
      },
    }),
    robot: Object.freeze({
      name: 'Robot',
      dress(THREE, { mesh, matte, box, round }, { body, head }) {
        const red = matte(0xe8343a);
        mesh(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2.4), red, 0, .06, 0, .3, .24, .27, head);
        for (const [x, z] of [[-.08, .25], [.06, .26], [.17, .2]]) mesh(round, matte(0xffffff), x, .16, z, .025, .025, .01, head);
        mesh(new THREE.ConeGeometry(.06, .16, 4), red, -.03, .02, -.3, 1, 1, 1, head).rotation.x = -1.9;
        // A hook on the right arm and a little flag on the back of its head.
        mesh(new THREE.TorusGeometry(.06, .015, 4, 10, Math.PI * 1.3), matte(0xd8dce6), .37, -.24, 0, 1, 1, 1, body);
        const flag = new THREE.Group();
        flag.name = 'Robot flag';
        flag.position.set(-.16, .12, -.18);
        head.add(flag);
        mesh(new THREE.CylinderGeometry(.008, .008, .2, 4), matte(0x3d4252), 0, .05, 0, 1, 1, 1, flag);
        mesh(box, matte(0x2a68c8), .07, .1, 0, .13, .08, .01, flag);
        mesh(round, matte(0xffd23a), .07, .1, .006, .022, .022, .005, flag);
        return {
          react(t) { flag.rotation.y = .9 * Math.sin(Math.PI * 2 * Math.max(0, Math.min(1, t))); },
        };
      },
    }),
    alien: Object.freeze({
      name: 'Alien',
      dress(THREE, { mesh, matte, round }, { body }) {
        const purple = matte(0x8a3ac8);
        mesh(new THREE.CylinderGeometry(.25, .33, .14, 10), purple, 0, 1.0, 0, 1, 1, 1, body);
        for (const [x, z] of [[-.15, .24], [.1, .27], [.25, .1]]) mesh(round, matte(0xffffff), x, 1.02, z, .03, .03, .01, body);
        mesh(round, purple, -.05, .98, -.33, .07, .05, .1, body);
      },
    }),
  }),
  // Scene 8, the giant cake table (user 2026-12-19): a little chef in a tall hat with a red
  // neckerchief and a whisk, a robot in a striped apron with an oven mitt and a cupcake-case
  // cap, the alien peeking out of a cookie jar with crumbs on its cheeks.
  bakery: Object.freeze({
    kid: Object.freeze({
      name: 'Little chef',
      hop: .9,
      clothing: {
        top: { style: 'long_sleeve_shirt', color: '#fffaf2' },
        bottom: { style: 'trousers', color: '#3a3a4a' },
        footwear: { style: 'boots', color: '#5a3a2a' },
      },
      hair: { style: 'short', color: '#3a2a22' },
      // A tall pleated chef's hat, a red neckerchief, a dotted apron and a little whisk.
      dress(THREE, { mesh, matte, round, box }, { head, chest, hips, leftHand }) {
        const white = matte(0xffffff), red = matte(0xe8343a), dot = matte(0x5ab8ff);
        mesh(new THREE.CylinderGeometry(.19, .17, .22, 12), white, 0, .27, 0, 1, 1, 1, head);
        for (let k = 0; k < 6; k++) {
          const a = k / 6 * Math.PI * 2;
          mesh(round, white, Math.sin(a) * .12, .42, Math.cos(a) * .12, .13, .1, .13, head);
        }
        mesh(round, white, 0, .46, 0, .14, .1, .14, head);
        mesh(new THREE.TorusGeometry(.17, .02, 3, 12), matte(0xe8e4dc), 0, .16, 0, 1, 1, 1, head).rotation.x = Math.PI / 2;
        mesh(new THREE.ConeGeometry(.08, .14, 3), red, 0, .17, .15, 1, 1, 1, chest).rotation.x = Math.PI;
        mesh(new THREE.TorusGeometry(.13, .03, 3, 10), red, 0, .2, 0, 1, 1, 1, chest).rotation.x = Math.PI / 2;
        mesh(box, matte(0xfff4c8), 0, -.04, .17, .26, .3, .03, chest);
        for (const [x, y] of [[-.07, .04], [.06, -.06], [-.02, -.14], [.08, .06]]) mesh(round, dot, x, y, .19, .02, .02, .01, chest);
        mesh(box, matte(0xfff4c8), 0, -.08, .15, .3, .26, .03, hips);
        mesh(new THREE.CylinderGeometry(.015, .015, .2, 4), matte(0xc89a5a), 0, -.1, 0, 1, 1, 1, leftHand);
        mesh(new THREE.SphereGeometry(1, 8, 6), matte(0xd8dce6), 0, -.28, 0, .07, .11, .07, leftHand);
      },
    }),
    // A striped apron, an oven mitt on one claw and a paper cupcake case as a cap; the
    // mitt waves on a tap.
    robot: Object.freeze({
      name: 'Robot',
      dress(THREE, { mesh, matte, box }, { body, head }) {
        mesh(box, matte(0xffffff), 0, .02, .28, .34, .36, .03, body);
        for (const y of [-.1, .02, .14]) mesh(box, matte(0xff6a8a), 0, y, .3, .34, .04, .02, body);
        mesh(new THREE.CylinderGeometry(.2, .14, .14, 12, 1, true), matte(0xff9ac8), 0, .27, 0, 1, 1, 1, head);
        mesh(new THREE.CylinderGeometry(.14, .14, .02, 12), matte(0xff9ac8), 0, .2, 0, 1, 1, 1, head);
        const arm = body.children.find(child => child.name === 'Robot right arm');
        const mitt = new THREE.Group();
        mitt.name = 'Robot oven mitt';
        mitt.position.set(.02, -.28, 0);
        arm?.add(mitt);
        mesh(new THREE.SphereGeometry(1, 8, 6), matte(0xe8343a), 0, 0, 0, .08, .1, .06, mitt);
        mesh(new THREE.SphereGeometry(1, 6, 4), matte(0xe8343a), -.06, .03, 0, .03, .05, .03, mitt);
        return {
          react(t) { mitt.rotation.z = .8 * Math.sin(Math.PI * 2 * Math.max(0, Math.min(1, t))); },
        };
      },
    }),
    alien: Object.freeze({
      name: 'Alien',
      dress(THREE, { mesh, matte }, { body }) {
        for (const [x, y, z] of [[-.3, .55, .38], [.32, .5, .36], [.2, .7, .42]]) mesh(new THREE.IcosahedronGeometry(1, 0), matte(0xc89058), x, y, z, .05, .04, .04, body);
        mesh(new THREE.CylinderGeometry(.3, .32, .06, 12), matte(0xffd23a), 0, 1.02, 0, 1, 1, 1, body);
        mesh(new THREE.CylinderGeometry(.06, .06, .1, 6), matte(0xffd23a), 0, 1.1, 0, 1, 1, 1, body);
      },
    }),
  }),
});

export function costumeOf(theme, who) {
  const costume = COSTUMES[theme]?.[who];
  if (!costume) throw new RangeError(`No ${who} costume for the theme ${theme}`);
  return costume;
}
