// The eight animals, all facing the camera and made for this game. createAnimal returns a group with the parts
// that move on their own: head, jaw, cheeks, arms (or wings, ears on four-legged ones) and tail.
// `mouth` is where food is eaten, seen from the head.
const INK = 0x26343a, WHITE = 0xffffff, PINK = 0xf39aa0, MOUTH = 0x8c3f45;

export function createAnimal(THREE, make, kind) {
  const { ball, tube, ring, add, box } = make;
  const group = name => { const g = new THREE.Group(); g.name = name; return g; };
  const animal = group(kind), body = group('Body'), head = group('Head'), jaw = group('Jaw'), tail = group('Tail');
  animal.add(body); body.add(head, tail); head.add(jaw);
  const arms = [-1, 1].map(() => { const g = group('Arm'); body.add(g); return g; });
  const both = draw => [-1, 1].forEach(draw);
  const eyes = (x, y, z, r, turn = 0) => both(side => {
    ball(r, r * 1.25, r * .7, side * x, y, z, INK, head).rotation.y = side * turn;
    ball(r * .36, r * .42, r * .3, side * x - r * .25, y + r * .5, z + r * .55, WHITE, head);
  });
  // Cheeks puff up while chewing, so each keeps a mesh of its own.
  const cheeks = (x, y, z, r, color) => [-1, 1].map(side => { const m = ball(r, r * .8, r * .6, side * x, y, z, color, head); m.name = 'Cheek'; m.userData.r = r; return m; });
  const legs = (spots, r, h, color, hoof) => spots.forEach(([x, z]) => { tube(r, h, x, h / 2, z, color, body); tube(r * 1.12, h * .24, x, h * .12, z, hoof, body); });
  const cone = (r, h, x, y, z, color, parent, sides = 12) => add(new THREE.ConeGeometry(r, h, sides), color, x, y, z, parent);
  let mouth, puffs, size = 1, wide = 1;

  const KINDS = {
    rabbit() {
      const fur = 0xc9a27e, cream = 0xfff0dc; size = .86; wide = 1;
      ball(.86, 1.02, .8, 0, 1.02, 0, fur, body); ball(.6, .76, .4, 0, .98, .5, cream, body);
      both(side => { ball(.3, .2, .52, side * .46, .18, .5, cream, body); ball(.36, .5, .5, side * .66, .5, .05, fur, body); });
      ball(.3, .3, .3, 0, .62, -.82, WHITE, tail);
      head.position.set(0, 2.05, .12);
      ball(.8, .72, .7, 0, .28, 0, fur, head); ball(.42, .29, .28, 0, .1, .56, cream, head); ball(.11, .08, .07, 0, .26, .82, PINK, head);
      both(side => { const ear = group('Ear'); ear.position.set(side * .34, .82, -.08); ear.rotation.z = -side * .16; head.add(ear); ball(.2, .76, .14, 0, .62, 0, fur, ear); ball(.11, .56, .07, 0, .6, .1, PINK, ear); });
      eyes(.36, .44, .58, .125, .5); puffs = cheeks(.5, .1, .5, .17, 0xf3b5a2);
      for (const side of [-1, 1]) box(.09, .15, .05, side * .05, -.1, .76, WHITE, head);
      ball(.2, .1, .12, 0, -.1, .58, MOUTH, head); jaw.position.set(0, -.12, .4); ball(.27, .12, .27, 0, -.04, .12, cream, jaw);
      arms.forEach((arm, i) => { arm.position.set((i ? 1 : -1) * .66, 1.45, .34); ball(.17, .4, .19, 0, -.28, .12, fur, arm); ball(.16, .15, .16, 0, -.6, .17, cream, arm); });
      mouth = [0, -.08, .95];
    },
    chicken() {
      const red = 0xd9703f, gold = 0xf2b04c, leg = 0xf2953c; size = .98; wide = 1.05;
      ball(.95, .92, 1.02, 0, 1.2, -.1, red, body); ball(.74, .7, .6, 0, 1.12, .42, gold, body);
      both(side => { tube(.075, .5, side * .36, .25, .08, leg, body); for (const turn of [-.5, 0, .5]) ball(.07, .05, .25, side * .36 + .2 * Math.sin(turn), .05, .24, leg, body).rotation.y = turn; });
      for (const [x, lean, tone] of [[-.34, .42, 0x2f7f78], [-.12, .15, 0x3a9a8e], [.12, -.15, 0x3a9a8e], [.34, -.42, 0x2f7f78]]) { const f = ball(.17, .72, .24, x, 1.95, -.95, tone, tail); f.rotation.set(-.55, 0, lean); }
      head.position.set(0, 2, .3);
      ball(.5, .62, .5, 0, -.02, -.05, gold, head); ball(.56, .54, .52, 0, .42, .05, gold, head);
      for (const [y, z, r] of [[.98, .26, .17], [1.08, .02, .21], [.98, -.22, .17]]) ball(r * .6, r * 1.15, r, 0, y, z, 0xe4504a, head);
      eyes(.27, .55, .46, .11, .4); puffs = cheeks(.36, .32, .42, .12, 0xf58a6a);
      const beak = cone(.19, .44, 0, .36, .74, 0xf6a632, head, 10); beak.rotation.x = Math.PI / 2; beak.scale.z = .62;
      jaw.position.set(0, .27, .5); const under = cone(.15, .34, 0, -.02, .18, 0xe58f22, jaw, 10); under.rotation.x = Math.PI / 2; under.scale.z = .45;
      both(side => ball(.09, .18, .08, side * .09, .04, .52, 0xe4504a, head));
      arms.forEach((arm, i) => { const side = i ? 1 : -1; arm.position.set(side * .84, 1.6, -.08); ball(.2, .58, .68, side * .06, -.36, -.06, 0xb9562e, arm); ball(.14, .4, .5, side * .16, -.5, -.2, red, arm); });
      mouth = [0, .3, .95];
    },
    cow() {
      const hide = 0xfffaf2, patch = 0x5a4a48, muzzle = 0xf7b9ac; size = .98; wide = 1.3;
      ball(1.16, 1, 1.55, 0, 1.62, -.95, hide, body);
      for (const [x, y, z, r] of [[.78, 1.95, -.6, .52], [-.82, 1.7, -1.2, .56], [.3, 2.4, -1.5, .5], [-.55, 2.15, -.25, .4]]) ball(r, r * .8, r * 1.1, x, y, z, patch, body);
      legs([[-.62, -.05], [.62, -.05], [-.62, -1.9], [.62, -1.9]], .25, 1, hide, patch);
      const rope = tube(.05, 1.3, 0, 1.45, -2.5, hide, tail); rope.rotation.x = .2; ball(.14, .24, .14, 0, .8, -2.64, patch, tail);
      head.position.set(0, 2.3, .55);
      ball(.74, .76, .64, 0, .2, 0, hide, head); ball(.36, .42, .2, .4, .42, .42, patch, head); ball(.7, .42, .42, 0, -.24, .46, muzzle, head);
      both(side => { ball(.09, .07, .05, side * .24, -.12, .86, 0xc97f78, head); const horn = cone(.13, .46, side * .42, .98, -.02, 0xf3dfb0, head, 10); horn.rotation.z = -side * .4; });
      ball(.3, .22, .22, 0, .92, .2, patch, head);
      arms.forEach((arm, i) => { const side = i ? 1 : -1; body.remove(arm); head.add(arm); arm.position.set(side * .66, .55, -.02); const ear = ball(.38, .18, .12, side * .32, -.02, 0, side > 0 ? patch : hide, arm); ear.rotation.z = -side * .25; ball(.24, .1, .06, side * .32, -.02, .1, PINK, arm); });
      eyes(.37, .4, .58, .125, .35); puffs = cheeks(.52, -.16, .5, .22, 0xf3a79b);
      ball(.34, .1, .2, 0, -.48, .5, MOUTH, head); jaw.position.set(0, -.46, .2); ball(.5, .2, .42, 0, -.08, .24, muzzle, jaw);
      ball(.17, .2, .17, 0, 1.06, .72, 0xf2be52, body); ball(.06, .06, .06, 0, .87, .74, 0x8a5f3c, body);
      mouth = [0, -.46, 1];
    },
    cat() {
      const fur = 0xf0994a, dark = 0xd1732c, cream = 0xfff0dc; size = .98; wide = 1;
      ball(.82, 1, .76, 0, 1, 0, fur, body); ball(.54, .72, .36, 0, .95, .48, cream, body);
      both(side => { ball(.26, .17, .36, side * .36, .16, .6, cream, body); ball(.34, .5, .5, side * .62, .48, .08, fur, body); });
      for (const [y, r] of [[1.35, .74], [1, .8]]) both(side => { const band = ball(.1, .09, .4, side * r, y, -.1, dark, body); band.rotation.z = side * .3; });
      for (let i = 0; i < 9; i++) { const a = i / 8 * 2.5; ball(.17, .17, .17, .55 + .75 * Math.sin(a), .3 + .22 * i, -.5 + .1 * Math.sin(a * 2), i % 3 === 2 || i === 8 ? dark : fur, tail); }
      head.position.set(0, 2.1, .12);
      ball(.86, .74, .68, 0, .24, 0, fur, head); both(side => ball(.24, .19, .18, side * .16, .04, .6, cream, head)); ball(.1, .07, .07, 0, .18, .74, PINK, head);
      both(side => {
        const ear = cone(.34, .6, side * .52, .92, -.02, fur, head, 4); ear.rotation.set(0, Math.PI / 4, 0); ear.scale.z = .6; ear.rotation.z = -side * .28;
        const inner = cone(.2, .4, side * .52, .88, .12, PINK, head, 4); inner.scale.z = .4; inner.rotation.z = -side * .28;
        for (const lean of [-.14, .12]) { const hair = tube(.016, .62, side * .68, .06 + lean * .6, .58, 0xfff6ea, head); hair.rotation.z = Math.PI / 2 + side * lean; }
      });
      for (const [x, h] of [[-.2, .2], [0, .28], [.2, .2]]) ball(.06, h, .1, x, .8, .36, dark, head);
      eyes(.36, .38, .57, .135, .5); puffs = cheeks(.52, .06, .48, .16, 0xf7b38a);
      ball(.17, .09, .1, 0, -.12, .6, MOUTH, head); jaw.position.set(0, -.14, .4); ball(.24, .11, .24, 0, -.03, .14, cream, jaw);
      arms.forEach((arm, i) => { arm.position.set((i ? 1 : -1) * .6, 1.45, .32); ball(.17, .42, .18, 0, -.3, .1, fur, arm); ball(.17, .15, .17, 0, -.64, .16, cream, arm); });
      mouth = [0, -.1, .95];
    },
    duck() {
      const grey = 0xcfc4b4, brown = 0x8d5f45, green = 0x2f9a6b, leg = 0xf2953c; size = 1.06; wide = 1.05;
      ball(.92, .76, 1.12, 0, 1.02, -.2, grey, body); ball(.7, .64, .5, 0, 1.06, .44, brown, body);
      both(side => { tube(.08, .4, side * .34, .22, .02, leg, body); ball(.27, .05, .34, side * .36, .05, .2, leg, body); });
      ball(.4, .26, .5, 0, 1.38, -1.2, WHITE, tail).rotation.x = .5; for (const x of [-.12, .12]) ball(.1, .24, .12, x, 1.72, -1.3, 0x3b4650, tail).rotation.x = -.7;
      head.position.set(0, 1.72, .32);
      ring(.36, .09, 0, -.02, 0, WHITE, head).rotation.x = Math.PI / 2; ball(.36, .5, .36, 0, .26, 0, green, head); ball(.6, .56, .56, 0, .74, .06, green, head);
      eyes(.32, .86, .48, .115, .45); puffs = cheeks(.4, .62, .42, .13, 0x54b585);
      ball(.34, .1, .42, 0, .62, .72, 0xf6b632, head); ball(.24, .13, .2, 0, .7, .5, 0xf6b632, head); both(side => ball(.035, .03, .05, side * .1, .73, .86, 0xa86a1c, head));
      ball(.2, .05, .22, 0, .54, .62, MOUTH, head); jaw.position.set(0, .54, .4); ball(.29, .07, .36, 0, -.03, .28, 0xe59a22, jaw);
      arms.forEach((arm, i) => { const side = i ? 1 : -1; arm.position.set(side * .8, 1.36, -.12); ball(.18, .5, .8, side * .06, -.3, -.16, 0xb3a695, arm); ball(.12, .16, .5, side * .2, -.34, -.22, 0x3f78c4, arm); });
      mouth = [0, .55, 1.15];
    },
    sheep() {
      const wool = 0xfff8ec, shade = 0xf0e4d2, face = 0x6b5750; size = .98; wide = 1.3;
      ball(1, .86, 1.3, 0, 1.55, -.85, wool, body);
      for (let i = 0; i < 26; i++) { const y = 1 - 2 * (i + .5) / 26, a = i * 2.4, k = Math.sqrt(1 - y * y); ball(.42, .4, .42, .92 * k * Math.cos(a), 1.58 + .74 * y, -.85 + 1.16 * k * Math.sin(a), i % 3 ? wool : shade, body); }
      legs([[-.52, -.1], [.52, -.1], [-.52, -1.6], [.52, -1.6]], .19, .95, face, 0x463a36);
      ball(.3, .32, .3, 0, 1.75, -2.25, wool, tail);
      head.position.set(0, 2.1, .6);
      ball(.56, .68, .54, 0, .12, .05, face, head); ball(.44, .34, .36, 0, -.16, .36, 0x7d675f, head); ball(.13, .08, .06, 0, -.02, .7, 0x463a36, head);
      for (const [x, y, z, r] of [[0, .78, .1, .4], [-.36, .68, .06, .32], [.36, .68, .06, .32], [0, .62, .36, .26], [-.24, .88, -.14, .3], [.24, .88, -.14, .3]]) ball(r, r * .9, r, x, y, z, wool, head);
      arms.forEach((arm, i) => { const side = i ? 1 : -1; body.remove(arm); head.add(arm); arm.position.set(side * .5, .36, 0); ball(.36, .15, .12, side * .3, -.06, 0, face, arm).rotation.z = -side * .35; });
      both(side => ball(.17, .2, .08, side * .27, .24, .5, WHITE, head)); eyes(.26, .24, .55, .1, .35); puffs = cheeks(.38, -.14, .4, .16, 0x9a7d73);
      ball(.2, .08, .14, 0, -.36, .5, MOUTH, head); jaw.position.set(0, -.34, .24); ball(.3, .14, .28, 0, -.05, .18, 0x7d675f, jaw);
      mouth = [0, -.32, .9];
    },
    tortoise() {
      const skin = 0x9ccb6a, shell = 0x9a6b43, plate = 0xc9955c; size = 1.2; wide = 1.35;
      const dome = add(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), shell, 0, .62, -.55, body); dome.scale.set(1.24, 1.14, 1.36);
      ring(1.17, .15, 0, .62, -.55, plate, body).rotation.x = Math.PI / 2; body.children.at(-1).scale.y = 1.1; ball(1.1, .26, 1.2, 0, .56, -.55, 0xf0d9a0, body);
      const plates = [[0, 0]]; for (let i = 0; i < 6; i++) plates.push([.72, i / 6 * Math.PI * 2 + .5]); for (let i = 0; i < 9; i++) plates.push([1.25, i / 9 * Math.PI * 2]);
      for (const [tilt, a] of plates) { const s = Math.sin(tilt), c = Math.cos(tilt), p = tube(tilt ? .31 : .36, .1, 1.24 * s * Math.sin(a), .62 + 1.14 * c, -.55 + 1.36 * s * Math.cos(a), plate, body); p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(s * Math.sin(a) / 1.24, c / 1.14, s * Math.cos(a) / 1.36).normalize()); }
      for (const [x, z] of [[-.86, .3], [.86, .3], [-.86, -1.35], [.86, -1.35]]) { ball(.34, .42, .38, x, .36, z, skin, body); ball(.3, .08, .34, x, .08, z + .08, 0x86b357, body); }
      cone(.12, .4, 0, .5, -2, skin, tail).rotation.x = -Math.PI / 2;
      head.position.set(0, 1.25, .95);
      ball(.34, .56, .36, 0, -.3, -.15, skin, head).rotation.x = .5; ball(.62, .56, .58, 0, .32, .12, skin, head); ball(.42, .26, .26, 0, .14, .5, 0xaedb7c, head);
      both(side => ball(.035, .03, .03, side * .1, .24, .75, 0x6f9a48, head));
      eyes(.33, .5, .57, .125, .45); puffs = cheeks(.44, .2, .5, .14, 0xf0b27c);
      ball(.24, .07, .14, 0, 0, .58, MOUTH, head); jaw.position.set(0, .02, .3); ball(.32, .11, .3, 0, -.05, .18, 0xaedb7c, jaw);
      mouth = [0, 0, .98];
    },
    heron() {
      const down = 0xffffff, tip = 0x8fa9c0, leg = 0x5b6b73; size = .9; wide = 1;
      both(side => { tube(.07, 1.5, side * .26, .75, 0, leg, body); ball(.1, .1, .1, side * .26, .8, 0, leg, body); for (const turn of [-.5, 0, .5]) ball(.05, .04, .28, side * .26 + .2 * Math.sin(turn), .04, .2, leg, body).rotation.y = turn; });
      ball(.72, .72, 1, 0, 1.95, -.2, down, body); for (const x of [-.2, 0, .2]) ball(.13, .12, .6, x, 1.85, -1.15, tip, tail).rotation.x = -.35;
      for (let i = 0; i < 6; i++) { const k = i / 5; ball(.27 - .07 * k, .25, .27 - .07 * k, 0, 2.3 + 1.05 * k, .42 + .26 * Math.sin(k * 5), down, body); }
      head.position.set(0, 3.45, .2);
      ball(.48, .44, .48, 0, .14, .02, down, head); for (const [y, z] of [[.34, -.5], [.22, -.56]]) ball(.07, .07, .4, 0, y, z, 0x3d5266, head).rotation.x = .35;
      eyes(.27, .24, .37, .105, .5); puffs = cheeks(.32, .02, .32, .1, 0xffc9b8);
      const beak = cone(.15, .95, 0, .08, .86, 0xf6b632, head, 10); beak.rotation.x = Math.PI / 2; beak.scale.z = .7;
      jaw.position.set(0, .02, .4); const under = cone(.12, .8, 0, -.02, .42, 0xe59a22, jaw, 10); under.rotation.x = Math.PI / 2; under.scale.z = .5;
      arms.forEach((arm, i) => { const side = i ? 1 : -1; arm.position.set(side * .62, 2.3, -.15); ball(.15, .5, .78, side * .05, -.32, -.18, 0xe9f0f5, arm); ball(.1, .2, .5, side * .1, -.56, -.5, tip, arm); });
      mouth = [0, .02, 1.05];
    },
  };
  KINDS[kind]();
  animal.scale.setScalar(size);
  return Object.assign(animal, { kind, body, head, jaw, tail, arms, cheeks: puffs, mouth: new THREE.Vector3(...mouth), size, wide });
}

/** The four foods, each about one unit wide and standing on its own ground. */
export function createFood(THREE, make, name) {
  const { ball, tube, add } = make, food = new THREE.Group(); food.name = name;
  ({
    // A head of lettuce: pale ribs, curly leaves.
    greens() {
      ball(.34, .36, .34, 0, .42, 0, 0xc8ec8c, food); ball(.2, .14, .2, 0, .08, 0, 0xf4fae0, food);
      [[6, .3, .34, .5, 0xb4e673], [7, .42, .26, .8, 0x93d44f], [8, .54, .16, 1.15, 0x6cbf40]].forEach(([n, r, y, lean, color], row) => { for (let i = 0; i < n; i++) {
        const leaf = new THREE.Group(), blade = new THREE.Group(); leaf.rotation.y = (i + row * .5) / n * Math.PI * 2; blade.position.set(0, y, r * .7); blade.rotation.x = lean * .75; leaf.add(blade); food.add(leaf);
        ball(.26, .34, .06, 0, .22, 0, color, blade); ball(.03, .28, .035, 0, .16, .055, 0xe4f6c0, blade);
        for (const side of [-1, 1]) ball(.13, .13, .05, side * .17, .42, .02, color, blade);
      } });
    },
    // A wooden scoop's heap of golden grain.
    grain() {
      const heap = add(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xe0a52e, 0, .02, 0, food); heap.scale.set(.6, .6, .52);
      for (let i = 0; i < 64; i++) { const y = 1 - (i + .5) / 66, a = i * 2.39996, k = Math.sqrt(1 - y * y), seed = ball(.1, .07, .065, .6 * k * Math.cos(a), .04 + .6 * y, .52 * k * Math.sin(a), [0xffd34d, 0xf6bd3a, 0xffe07a][i % 3], food); seed.rotation.set(i, i * 2.1, i * .7); }
    },
    // A sheaf of long green grass with a red string.
    grass() {
      const blade = new THREE.ConeGeometry(.06, .92, 4).translate(0, .46, 0);
      for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = .25 * Math.sqrt(i / 46), m = add(blade, [0x3f9a3a, 0x2f8436, 0x5cb548][i % 3], r * Math.cos(a), .02, r * Math.sin(a) * .8, food); m.rotation.set(1.5 * r * Math.sin(a), 0, -2.1 * r * Math.cos(a)); m.scale.y = .85 + .3 * Math.abs(Math.sin(i * 5)); }
      const string = tube(.37, .13, 0, .34, 0, 0xe4504a, food); string.scale.z = .33; for (const side of [-1, 1]) ball(.13, .08, .05, side * .12, .36, .36, 0xe4504a, food).rotation.z = side * .5;
    },
    // A blue fish lying on its side to the viewer.
    fish() {
      const y = .4; ball(.56, .33, .22, -.08, y, 0, 0x4f9fe0, food); ball(.44, .2, .2, -.1, y - .1, .04, 0xd8effb, food);
      for (const side of [-1, 1]) { const fin = ball(.12, .28, .06, .56, y + side * .16, 0, 0x2f78bd, food); fin.rotation.z = -side * .75; }
      const top = ball(.24, .14, .05, -.05, y + .32, 0, 0x2f78bd, food); top.rotation.z = -.15; ball(.13, .08, .04, 0, y - .02, .22, 0x2f78bd, food).rotation.z = -.4;
      ball(.075, .085, .04, -.4, y + .08, .17, WHITE, food); ball(.045, .055, .03, -.41, y + .08, .2, INK, food); ball(.05, .03, .05, -.62, y - .04, .05, 0xf08f8f, food);
      for (const [x, dy] of [[-.14, .1], [.06, .12], [.22, .06]]) ball(.07, .09, .03, x, y + dy, .2, 0x7cc0f0, food);
    },
  })[name]();
  return food;
}
