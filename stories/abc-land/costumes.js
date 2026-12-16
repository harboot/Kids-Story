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
});

export function costumeOf(theme, who) {
  const costume = COSTUMES[theme]?.[who];
  if (!costume) throw new RangeError(`No ${who} costume for the theme ${theme}`);
  return costume;
}
