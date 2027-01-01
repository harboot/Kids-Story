import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { createPainter } from './painted.js';

// Rapunzel's braid outside the tower (scenes 2, 4 and 8) and the coil of it in her hand.
const GOLD = [0xe9b447, 0xf7cf68, 0xd9a03a];

/** A piece of a plait along y, `length` tall: strands that cross over each other, `rows` times. */
function addPlait(painter, lobe, length, rows, wide, { at = [0, 0, 0], turn = [0, 0, 0] } = {}) {
  const step = length / rows;
  for (let row = 0; row < rows; row++) for (const side of [-1, 1]) {
    const y = length / 2 - (row + (side > 0 ? .25 : .75)) * step;
    painter.add(lobe, GOLD[(row * 2 + (side > 0 ? 0 : 1)) % 3], { at: [at[0] + side * wide * .42, at[1] + y, at[2]], turn: [turn[0], turn[1], turn[2] + side * .62], scale: [wide * .6, step * .82, wide * .72] });
  }
}

/** A piece of plait along `curve` (any THREE.Curve), `rows` crossings long: on the floor, over a shoulder. */
export function addPlaitAlong(painter, lobe, curve, rows, wide) {
  const step = curve.getLength() / rows, point = curve.getPoint(0), way = curve.getPoint(0);
  for (let row = 0; row < rows; row++) for (const side of [-1, 1]) {
    const u = (row + (side > 0 ? .25 : .75)) / rows;
    curve.getPointAt(u, point);
    curve.getTangentAt(u, way);
    const yaw = Math.hypot(way.x, way.z) < .05 ? 0 : Math.atan2(way.x, way.z), pitch = Math.acos(Math.max(-1, Math.min(1, way.y)));
    painter.add(lobe, GOLD[(row * 2 + (side > 0 ? 0 : 1)) % 3], { at: [point.x + side * Math.cos(yaw) * wide * .42, point.y, point.z - side * Math.sin(yaw) * wide * .42], turn: [pitch, yaw, side * .62], scale: [wide * .6, step * .82, wide * .72] });
  }
}

export const hairMaterial = glow => ({ emissive: 0x4a3000, emissiveIntensity: glow });

/**
 * The braid hangs from her head over the window sill and down the tower. `setLength(metres)`
 * lets it down (0 is pulled up): it runs out over the sill behind its ribboned tip, and
 * ripples while it falls; `sway(angle)` swings the hanging part. Parent it to Rapunzel's
 * root at the window. `glow` scales the gold's own light, so it stays golden in the dusk.
 */
export function createBraid(THREE, kit, parent, { from, sill, ground, links = 30, glow = 1 }) {
  const lobe = new THREE.SphereGeometry(1, 7, 5), braid = addGroup(THREE, parent, 'Golden braid');
  // The short piece from her head to the sill never moves.
  const top = Math.hypot(sill[1] - from[1], sill[2] - from[2]);
  const neck = addGroup(THREE, braid, 'Braid over the sill', ...from), first = createPainter(THREE);
  neck.rotation.x = Math.atan2(-(sill[2] - from[2]), -(sill[1] - from[1]));
  addPlait(first, lobe, top + .1, 9, .11, { at: [0, -top / 2, 0] });
  const neckMesh = first.mesh('Plaited hair', neck, hairMaterial(glow));
  const hang = addGroup(THREE, braid, 'Hanging braid', ...sill);
  const drop = sill[1] - ground, step = drop / links, painter = createPainter(THREE);
  addPlait(painter, lobe, step * 1.04, 2, .115);
  const geometry = painter.geometry();
  const plaits = Array.from({ length: links }, () => {
    const link = addGroup(THREE, hang, 'Braid link'), plait = new THREE.Mesh(geometry, neckMesh.material);
    plait.name = 'Plaited hair';
    link.add(plait);
    return link;
  });
  // The ribboned end: a green bow above a soft brush of hair.
  const tip = addGroup(THREE, hang, 'Braid tip'), end = createPainter(THREE), green = 0x5f9a50;
  end.add(lobe, green, { at: [0, .05, 0], scale: [.11, .05, .11] });
  for (const side of [-1, 1]) {
    end.add(lobe, green, { at: [side * .12, .07, .06], turn: [0, 0, side * .5], scale: [.1, .055, .035] });
    end.add(lobe, 0x4c8040, { at: [side * .06, -.07, .09], turn: [0, 0, side * .35], scale: [.028, .11, .014] });
  }
  for (const [x, z, k] of [[0, 0, 1], [.045, .02, .8], [-.045, .01, .85], [0, -.045, .8]]) end.add(lobe, GOLD[k === 1 ? 1 : 0], { at: [x, -.1 * k, z], scale: [.055, .17 * k, .055] });
  end.mesh('Ribboned end', tip, { emissive: 0x2a2400, emissiveIntensity: glow });
  let fallen = -1, wobble = 0, ripple = 0;
  const api = {
    braid, hang, plaits, tip, length: drop,
    setLength(metres) {
      const length = Math.max(0, Math.min(drop, metres));
      if (length === fallen) return;
      fallen = length;
      // While it falls it swings out a little and a wave runs down it; then it hangs straight.
      wobble = length > .05 && length < drop - .05 ? Math.min(1, (drop - length) / drop * 3) * Math.min(1, length * 2) : 0;
      const wave = y => .13 * wobble * Math.sin(y * 1.5 + length * 1.3) * Math.min(1, -y / 1.5);
      tip.visible = length > .05;
      tip.position.set(wave(-length), -Math.max(step * .6, length), 0);
      plaits.forEach((plait, i) => {
        const y = -(i + .5) * step + drop - length;
        plait.visible = length > .05 && y < .02;
        plait.position.set(wave(Math.min(0, y)), y, 0);
      });
    },
    sway(angleX, angleZ = 0) {
      ripple = .05 * wobble * Math.sin(fallen * 2.4);
      hang.rotation.set(angleX + ripple, 0, angleZ + ripple * .6);
    },
  };
  api.setLength(drop);
  return api;
}

/** The coil of hair she holds before she lets it down: loops of the same plait. */
export function addBraidCoil(THREE, parent, glow = 1) {
  const coil = addGroup(THREE, parent, 'Braid coil', 0, -.05, .05), painter = createPainter(THREE), lobe = new THREE.SphereGeometry(1, 6, 4);
  for (let i = 0; i < 46; i++) {
    const a = i * .42, r = .15 + .035 * Math.sin(a * .33), side = i % 2 ? 1 : -1;
    painter.add(lobe, GOLD[i % 3], { at: [Math.cos(a) * (r + side * .02), -.06 + i * .0035, Math.sin(a) * (r + side * .02)], turn: [0, -a, 0], scale: [.036, .034, .062] });
  }
  painter.mesh('Coiled hair', coil, hairMaterial(glow));
  return coil;
}

/**
 * Climbing hand over hand: at `u` (0..1) of a climb in `pulls` hauls, how far up (0..1) the
 * climber is, in little surges, and which hand is higher (`haul` for a person's pose).
 */
export function handOverHand(u, pulls) {
  const k = Math.max(0, Math.min(1, u)), phase = k * pulls * Math.PI;
  return { up: smooth(Math.min(1, k * 12)) * (k - .75 * Math.sin(phase * 2) / (pulls * Math.PI * 2)), haul: k > 0 ? Math.cos(phase) * smooth(k * 14) : 0 };
}
