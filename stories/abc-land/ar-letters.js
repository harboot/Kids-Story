// The capital letters as chunky toy pieces, for the parade in AR. Each letter is a few
// extruded pieces that overlap in one colour and are merged into one mesh. Units: a letter
// is 1 high and stands on y = 0; x runs from 0 to its `width`, its front is +z. `feet`: where
// its two legs are (one number: both at the same spot), always under a stroke.
const T = .22; // thickness of a stroke
const S = .28; // width of a slanted stroke, measured level
export const LETTER_DEPTH = .2;
const BEVEL = .025;

const quad = (...points) => ({ points });
const box = (x, y, w, h) => quad([x, y], [x + w, y], [x + w, y + h], [x, y + h]);
const stem = (x, y = 0, h = 1) => box(x, y, T, h);
/** A slanted stroke with level ends, from its lower left corner to its upper left corner. */
const slant = (x0, y0, x1, y1, w = S) => quad([x0, y0], [x0 + w, y0], [x1 + w, y1], [x1, y1]);
/** Part of an oval band, from one angle to the other (degrees, counterclockwise). */
function band(cx, cy, rx, ry, from, to) {
  const steps = Math.ceil((to - from) / 15), at = (i, k) => {
    const a = (from + (to - from) * i / steps) * Math.PI / 180;
    return [cx + Math.cos(a) * (rx - k), cy + Math.sin(a) * (ry - k)];
  };
  const outer = Array.from({ length: steps + 1 }, (_, i) => at(i, 0)), inner = Array.from({ length: steps + 1 }, (_, i) => at(steps - i, T));
  return { points: [...outer, ...inner] };
}
/** A closed oval band. */
const ring = (cx, cy, rx, ry) => {
  const oval = k => Array.from({ length: 24 }, (_, i) => [cx + Math.cos(i * Math.PI / 12) * (rx - k), cy + Math.sin(i * Math.PI / 12) * (ry - k)]);
  return { points: oval(0), hole: oval(T).reverse() };
};
/** The round belly of B, D, P and R: flat on the left, round on the right. */
function belly(width, y0, y1) {
  const r = (y1 - y0) / 2, line = k => {
    const ry = r - k, rx = Math.min(r, width * .62) - k, x = width - k - rx, left = k ? T / 2 : 0;
    return [[left, y0 + k], ...Array.from({ length: 13 }, (_, i) => {
      const a = -Math.PI / 2 + Math.PI * i / 12;
      return [x + Math.cos(a) * rx, y0 + r + Math.sin(a) * ry];
    }), [left, y1 - k]];
  };
  return { points: line(0), hole: line(T).reverse() };
}
const MID = (1 - T) / 2, HALF = (1 + T) / 2; // where the middle bar of B, E, H and S starts and ends

export const LETTERS = Object.freeze({
  A: { width: .9, feet: [.14, .76], pieces: [slant(0, 0, .31, 1), slant(.62, 0, .31, 1), box(.2, .2, .5, .2)] },
  B: { width: .72, feet: [.2, .48], pieces: [stem(0), belly(.72, 0, HALF), belly(.67, MID, 1)] },
  C: { width: .8, feet: [.36, .56], pieces: [band(.46, .5, .46, .5, 48, 312)] },
  D: { width: .8, feet: [.18, .5], pieces: [stem(0), belly(.8, 0, 1)] },
  E: { width: .66, feet: [.16, .5], pieces: [stem(0), box(0, 0, .66, T), box(0, MID, .58, T), box(0, 1 - T, .66, T)] },
  F: { width: .64, feet: [.11], pieces: [stem(0), box(0, .36, .55, T), box(0, 1 - T, .64, T)] },
  G: { width: .88, feet: [.36, .58], pieces: [band(.46, .5, .46, .5, 48, 330), box(.66, .08, T, .44), box(.46, .34, .42, .2)] },
  H: { width: .78, feet: [.11, .67], pieces: [stem(0), stem(.56), box(0, MID, .78, T)] },
  I: { width: .24, feet: [.12], pieces: [box(0, 0, .24, 1)] },
  J: { width: .66, feet: [.24, .42], pieces: [stem(.44, .33, .67), band(.33, .33, .33, .33, 180, 360)] },
  K: { width: .82, feet: [.11, .67], pieces: [stem(0), slant(.1, .36, .52, 1, .3), slant(.52, 0, .2, .6, .3)] },
  L: { width: .64, feet: [.16, .48], pieces: [stem(0), box(0, 0, .64, T)] },
  M: { width: 1, feet: [.11, .89], pieces: [stem(0), stem(.78), slant(.37, .2, 0, 1, .26), slant(.37, .2, .74, 1, .26)] },
  N: { width: .82, feet: [.11, .7], pieces: [stem(0), stem(.6), slant(.54, 0, 0, 1)] },
  O: { width: .94, feet: [.37, .57], pieces: [ring(.47, .5, .47, .5)] },
  P: { width: .7, feet: [.11], pieces: [stem(0), belly(.7, .36, 1)] },
  Q: { width: .96, feet: [.37, .57], pieces: [ring(.47, .5, .47, .5), slant(.68, 0, .42, .36, .28)] },
  R: { width: .78, feet: [.11, .64], pieces: [stem(0), belly(.7, .36, 1), slant(.5, 0, .26, .5)] },
  S: { width: .74, feet: [.28, .46], pieces: [band(.37, 1 - HALF / 2, .37, HALF / 2, 25, 270), band(.37, HALF / 2, .37, HALF / 2, -155, 90)] },
  T: { width: .78, feet: [.39], pieces: [stem(.28), box(0, 1 - T, .78, T)] },
  U: { width: .8, feet: [.3, .5], pieces: [stem(0, .4, .6), stem(.58, .4, .6), band(.4, .4, .4, .4, 180, 360)] },
  V: { width: .88, feet: [.44], pieces: [slant(.3, 0, 0, 1), slant(.3, 0, .6, 1)] },
  W: { width: 1.2, feet: [.36, .84], pieces: [slant(.22, 0, 0, 1), slant(.22, 0, .46, 1), slant(.7, 0, .46, 1), slant(.7, 0, .92, 1)] },
  X: { width: .84, feet: [.15, .69], pieces: [slant(0, 0, .54, 1, .3), slant(.54, 0, 0, 1, .3)] },
  Y: { width: .84, feet: [.42], pieces: [stem(.31, 0, .5), slant(.28, .4, 0, 1), slant(.28, .4, .56, 1)] },
  Z: { width: .74, feet: [.18, .56], pieces: [box(0, 0, .74, T), box(0, 1 - T, .74, T), slant(0, .1, .44, .9, .3)] },
});

/** Adds the letter's pieces to `parent`, centred on x = 0, standing on y = 0. */
export function addLetter(THREE, kit, parent, letter, material) {
  const { width, pieces } = LETTERS[letter], path = points => points.map(([x, y]) => new THREE.Vector2(x, y));
  for (const { points, hole } of pieces) {
    const shape = new THREE.Shape(path(points));
    if (hole) shape.holes.push(new THREE.Path(path(hole)));
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: LETTER_DEPTH - BEVEL * 2, bevelEnabled: true, bevelSize: BEVEL, bevelThickness: BEVEL, bevelSegments: 1, bevelOffset: -BEVEL });
    kit.mesh(geometry, material, -width / 2, 0, BEVEL - LETTER_DEPTH / 2, 1, 1, 1, parent);
  }
  return width;
}
