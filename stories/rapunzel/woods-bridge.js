import { addGroup, paintCanvasTexture } from '../../core/geometry.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { createPainter } from './painted.js';

// The clear stream of scene 3 and the humped stone bridge over it.
const STONES = [0x8d877b, 0x9a9486, 0xa8a192, 0xb6af9e];

// Lily pads of scene 3: x, off the middle, with a flower?
const WOOD_LILIES = [[-5.6, .5, 1], [-6.3, -.3, 0], [-5.9, .1, 0], [5.2, -.6, 0], [6.1, .4, 1], [6.6, .15, 0], [-9.4, .2, 0], [9.8, -.4, 1]];

/** Water from x0 to x1 along `streamZ(x)`: deep in the middle, pale at the banks (`tint`). `flow(time)` moves its ripples. */
export function addStream(THREE, scene, kit, { streamZ, width, x0, x1, bridge = true, tint = [0xb9d6c4, 0x86c3cb, 0x5ba6bd], lilies = WOOD_LILIES, day = 1 }) {
  const lean = x => Math.atan2(streamZ(x + .2) - streamZ(x - .2), .4);
  /** The point `d` off the middle of the stream at x, square to its flow. */
  const beside = (x, d) => [x - Math.sin(lean(x)) * d, streamZ(x) + Math.cos(lean(x)) * d];
  const shade = hex => [16, 8, 0].reduce((sum, bit) => sum + (Math.round((hex >> bit & 255) * day) << bit), 0);
  const stream = addGroup(THREE, scene, 'Stream'), steps = 96, across = [-.54, -.38, -.16, .12, .36, .54];
  const points = [], colors = [], uvs = [], index = [], tone = new THREE.Color();
  for (let i = 0; i <= steps; i++) {
    const x = x0 + (x1 - x0) * i / steps, along = lean(x);
    across.forEach((v, k) => {
      const edge = 1 + .07 * Math.sin(x * 1.9 + k), d = v * width * edge;
      points.push(x - Math.sin(along) * d, .018, streamZ(x) + Math.cos(along) * d);
      tone.set(tint[Math.abs(v) > .5 ? 0 : Math.abs(v) > .3 ? 1 : 2]);
      colors.push(tone.r, tone.g, tone.b);
      uvs.push(x / 3, (v + .5) * .9);
    });
  }
  const n = across.length;
  for (let i = 0; i < steps; i++) for (let k = 0; k < n - 1; k++) {
    const a = i * n + k;
    index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const ripples = paintCanvasTexture(THREE, globalThis.document, 128, 128, (ink, w, h) => {
    ink.fillStyle = '#e4eef0';
    ink.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = hash2(i, 2) * w, y = hash2(3, i) * h, long = 10 + hash2(i, 6) * 26;
      ink.strokeStyle = i % 3 ? 'rgba(255,255,255,.75)' : 'rgba(150,190,200,.5)';
      ink.lineWidth = 1 + hash2(i, 9) * 1.6;
      for (const ox of [0, -w]) { ink.beginPath(); ink.moveTo(x + ox, y); ink.quadraticCurveTo(x + ox + long / 2, y - 3, x + ox + long, y); ink.stroke(); }
    }
  });
  if (ripples) ripples.wrapS = ripples.wrapT = THREE.RepeatWrapping;
  const water = new THREE.Mesh(geometry, new THREE.MeshPhongMaterial({ vertexColors: true, map: ripples, side: THREE.DoubleSide, shininess: 70, specular: 0x8aa0a0 }));
  water.name = 'Water';
  water.receiveShadow = true;
  stream.add(water);
  // Glints, foam at the bridge, lily pads, and stones along both banks.
  const glints = Array.from({ length: 26 }, (_, i) => {
    const glint = kit.mesh(kit.box, kit.glint ??= new THREE.MeshBasicMaterial({ color: 0xf4fdff }), 0, .032, 0, .4 + .3 * hash2(i, 4), .006, .025, stream);
    glint.name = 'Glint';
    return { glint, lane: (hash2(4, i) - .5) * width * .8, at: i / 26 };
  });
  const banks = createPainter(THREE), rock = new THREE.IcosahedronGeometry(1, 0), ball = new THREE.IcosahedronGeometry(1, 1), blade = new THREE.ConeGeometry(1, 1, 4);
  if (bridge) for (let i = 0; i < 8; i++) banks.add(ball, 0xf2fbfc, { at: [(i % 2 ? 1 : -1) * (.97 + (i % 4) * .12), .025, streamZ(0) - .9 + (i >> 1) * .55], scale: [.17, .025, .1] });
  for (const [at, off, flower] of lilies) {
    const [x, z] = beside(at, off);
    banks.add(new THREE.CircleGeometry(1, 11, .25, 5.8), shade(0x5f9a4a), { at: [x, .036, z], turn: [-Math.PI / 2, 0, x], scale: [.25, .25, 1] });
    if (flower) for (let k = 0; k < 7; k++) banks.add(ball, shade(k ? 0xf8cfe0 : 0xf6d465), { at: [x + (k ? Math.cos(k * 1.05) * .05 : 0), .07, z + (k ? Math.sin(k * 1.05) * .05 : 0)], turn: [0, -k * 1.05, .5], scale: k ? [.05, .02, .028] : [.022, .03, .022] });
  }
  if (bridge) for (let i = 0; i < 4; i++) banks.add(ball, STONES[i], { at: [-11.5 + (i % 2) * .2, .05, streamZ(-11.5) - .95 + i * .62], turn: [0, i, 0], scale: [.3, .1, .25] });
  for (let i = 0; i < 190; i++) {
    const at = -24 + i * .255, side = i % 2 ? 1 : -1, h = hash2(i, 12), [x, z] = beside(at, side * (width * .53 + h * .22));
    if (bridge && Math.abs(at) < 1.1) continue;
    const size = .05 + .13 * h * hash2(12, i) + (i % 9 === 0 ? .1 : 0);
    banks.add(rock, shade(pickTone([...STONES, 0xc6bfae], h)), { at: [x, size * .3, z], turn: [h, h * 6, 0], scale: [size * 1.3, size * .8, size] });
    if (i % 7 === 2) for (let k = 0; k < 6; k++) banks.add(blade, shade(pickTone([0x5f8a44, 0x71994c, 0x86a958], hash2(i, k))), { at: [x + (k - 2.5) * .05, .24 + .05 * (k % 3), z + side * (.14 + .04 * (k % 2))], turn: [.1 * (k % 3 - 1), k, (k - 2.5) * .07], scale: [.018, .5 + .12 * (k % 3), .018] });
    if (i % 21 === 2) for (const k of [-1, 1]) banks.add(ball, shade(0x6a4630), { at: [x + k * .07, .62 + k * .04, z + side * .16], scale: [.024, .09, .024] });
  }
  banks.mesh('Stream banks', stream, { side: THREE.DoubleSide, flatShading: true }).receiveShadow = true;
  const flow = time => {
    if (ripples) ripples.offset.x = -time * .11;
    for (const { glint, lane, at } of glints) {
      const u = (at + time * .012) % 1, x = -22 + 44 * u;
      const [gx, gz] = beside(x, lane);
      glint.position.set(gx, .032, gz);
      glint.rotation.y = -lean(x);
      glint.scale.z = .025 * (.35 + .65 * Math.abs(Math.sin(time * 1.6 + at * 40)));
    }
  };
  flow(0);
  return { stream, flow };
}

/** The bridge along z: coursed walls round one low arch, a worn deck and mossy parapets. */
export function addBridge(THREE, scene, { from, to, width, z, height }) {
  const bridge = addGroup(THREE, scene, 'Stone bridge'), painter = createPainter(THREE), box = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 1);
  const half = width / 2, slices = 30, step = (to - from) / slices, reach = 1.18, top = .58;
  const arch = at => { const k = (at - z) / reach; return Math.abs(k) < 1 ? top * Math.sqrt(1 - k * k) - .04 : -.1; };
  for (let i = 0; i < slices; i++) {
    const mid = from + (i + .5) * step, deck = Math.max(.03, height(mid)), slope = Math.atan2(height(mid + step / 2) - height(mid - step / 2), step), h = hash2(i, 31);
    // The deck: two worn slabs side by side in each row.
    for (const side of [-1, 1]) painter.add(box, pickTone([0xa9a08c, 0xb5ab95, 0xc0b69f], hash2(i, side + 3)), { at: [side * half * .42, deck - .07, mid], turn: [-slope, 0, 0], scale: [half * .82, .14, step * .95] });
    painter.add(box, 0x7d776c, { at: [0, deck - .1, mid], turn: [-slope, 0, 0], scale: [width, .13, step * 1.06] });
    for (const side of [-1, 1]) {
      // The outer wall, in courses, from the arch up to the deck.
      for (let y = Math.max(-.1, arch(mid)), row = 0; y < deck - .02; y += .19, row++) {
        const up = Math.min(deck, y + .18), tone = hash2(i >> 1, row * 3 + side);
        painter.add(box, pickTone(STONES, tone), { at: [side * (half - .1 + tone * .03), (y + up) / 2, mid], scale: [.24, up - y, step * (i % 2 ? .96 : 1.02)] });
      }
      if (i % 2 === 0) {
        const long = step * 2, at = mid + step / 2, parapet = Math.max(.03, height(at)), lean = -Math.atan2(height(at + step) - height(at - step), long);
        painter.add(box, pickTone(STONES, h), { at: [side * (half - .09), parapet + .17, at], turn: [lean, 0, 0], scale: [.2, .34, long * .96] });
        painter.add(box, 0xbfb7a5, { at: [side * (half - .09), parapet + .38, at], turn: [lean, 0, 0], scale: [.27, .1, long * .98] });
        if (i % 6 === (side > 0 ? 0 : 4)) painter.add(ball, 0x6d8d50, { at: [side * (half - .09), parapet + .44, at], turn: [lean, 0, 0], scale: [.13, .035, .17] });
      }
    }
  }
  // Wedge stones round the arch on both faces, and the vault between them.
  for (let i = 0; i < 13; i++) {
    const a = (i / 12 - .5) * Math.PI, y = Math.cos(a) * (top + .05) - .03, at = z + Math.sin(a) * (reach + .07);
    for (const side of [-1, 1]) painter.add(box, i === 6 ? 0xd0c8b4 : i % 2 ? 0xbfb7a5 : 0xaaa290, { at: [side * (half + .03), y, at], turn: [a * .8, 0, 0], scale: [.1, i === 6 ? .3 : .22, .26] });
    painter.add(box, 0x6c675e, { at: [0, y - .02, at], turn: [a * .8, 0, 0], scale: [width - .1, .1, .36] });
  }
  for (const side of [-1, 1]) for (const end of [from + .1, to - .1]) {
    painter.add(box, 0xa8a192, { at: [side * (half - .06), .32, end], scale: [.32, .66, .32] });
    painter.add(box, 0xc6beac, { at: [side * (half - .06), .68, end], scale: [.4, .1, .4] });
    painter.add(ball, 0x6d8d50, { at: [side * (half - .06), .74, end], scale: [.17, .04, .16] });
  }
  painter.mesh('Bridge stones', bridge, { flatShading: true }).receiveShadow = true;
  return bridge;
}
