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
});

export function costumeOf(theme, who) {
  const costume = COSTUMES[theme]?.[who];
  if (!costume) throw new RangeError(`No ${who} costume for the theme ${theme}`);
  return costume;
}
