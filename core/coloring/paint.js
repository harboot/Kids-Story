// The child's paint: one palette number per pixel of the page (0 is bare paper). There is one
// round brush, and a stroke stays inside the part of the character where it began.
import { FEATURE } from './drawing.js';

// In the palette's rows of eight, with the eraser, Undo and Clear All closing the third.
export const PALETTE = Object.freeze([
  { id: 'red', color: '#e8414b' }, { id: 'maroon', color: '#8e2435' }, { id: 'orange', color: '#ff9330' }, { id: 'yellow', color: '#ffd93b' },
  { id: 'cream', color: '#ffeea6' }, { id: 'lime', color: '#a6d93f' }, { id: 'green', color: '#3fae52' }, { id: 'forest', color: '#1f6b43' },
  { id: 'mint', color: '#a8ebc9' }, { id: 'aqua', color: '#33c9c5' }, { id: 'sky', color: '#7cc8f8' }, { id: 'blue', color: '#3d7be0' },
  { id: 'navy', color: '#2b3f8c' }, { id: 'lavender', color: '#c3a6f2' }, { id: 'purple', color: '#9a5fd6' }, { id: 'magenta', color: '#d63a8e' },
  { id: 'pink', color: '#ff8dbb' }, { id: 'peach', color: '#f6c49c' }, { id: 'brown', color: '#8a5636' }, { id: 'gray', color: '#9aa3ad' },
  { id: 'black', color: '#2e2b33' },
].map(Object.freeze));
export const ERASER = 0;
export const UNDO_STEPS = 30;
/** The brush's width on a phone in CSS pixels, the same on every drawing (user, 2026-12-27). */
export const BRUSH = 24;
const BRUSH_SCREEN = 390; // a phone's short side; a larger screen gets a brush as much wider (user, 2026-12-28)
export const brushWidth = (width, height) => BRUSH * Math.max(1, Math.min(width, height) / BRUSH_SCREEN);
/** RGB bytes of a palette number; bare paper is white. */
export const paintColor = number => number === ERASER ? [255, 255, 255] : [1, 3, 5].map(i => parseInt(PALETTE[number - 1].color.slice(i, i + 2), 16));

export function createPaint({ width, height, part }, { radius = width * .0485, paint = new Uint8Array(width * height) } = {}) {
  let stroke = null, area = null; // the area the stroke has touched so far
  const before = new Uint8Array(paint.length), history = []; // what each step changed: its rectangle as it was
  const rows = ({ x, y, width: w, height: h }, copy) => { for (let row = 0; row < h; row++) copy((y + row) * width + x, row * w, w); };
  function remember(rect) {
    if (!rect) return;
    let changed = false;
    const was = new Uint8Array(rect.width * rect.height);
    rows(rect, (at, to, long) => {
      was.set(before.subarray(at, at + long), to);
      for (let i = 0; !changed && i < long; i++) changed = before[at + i] !== paint[at + i];
    });
    if (!changed) return;
    history.push({ ...rect, was });
    if (history.length > UNDO_STEPS) history.shift();
  }
  function end() {
    if (!stroke) return;
    stroke = null;
    remember(area);
    area = null;
  }
  const partAt = (x, y) => {
    const px = Math.floor(x), py = Math.floor(y);
    const value = px < 0 || py < 0 || px >= width || py >= height ? 0 : part[py * width + px];
    return value === FEATURE ? 0 : value;
  };
  /** The part under the finger, or the nearest one the brush touches. */
  function partNear(x, y) {
    for (let r = 0; r <= radius; r += 2) for (let i = 0, n = Math.max(1, Math.ceil(r * 3)); i < n; i++) {
      const found = partAt(x + r * Math.cos(i / n * Math.PI * 2), y + r * Math.sin(i / n * Math.PI * 2));
      if (found) return found;
    }
    return 0;
  }
  /** Paints from the last point to (x, y); returns the changed rectangle or null. */
  function draw(x, y) {
    if (!stroke) return null;
    let { x: fromX, y: fromY } = stroke;
    if (!stroke.part) { // began beside the character: it takes the first part it reaches
      const steps = Math.max(1, Math.ceil(Math.hypot(x - fromX, y - fromY) / radius));
      for (let i = 0; i <= steps && !stroke.part; i++) {
        const px = stroke.x + (x - stroke.x) * i / steps, py = stroke.y + (y - stroke.y) * i / steps;
        stroke.part = partNear(px, py);
        fromX = px; fromY = py;
      }
    }
    stroke.x = x; stroke.y = y;
    if (!stroke.part) return null;
    const left = Math.max(0, Math.floor(Math.min(fromX, x) - radius)), right = Math.min(width, Math.ceil(Math.max(fromX, x) + radius));
    const top = Math.max(0, Math.floor(Math.min(fromY, y) - radius)), bottom = Math.min(height, Math.ceil(Math.max(fromY, y) + radius));
    if (right <= left || bottom <= top) return null;
    const dx = x - fromX, dy = y - fromY, long = dx * dx + dy * dy, reach = radius * radius;
    for (let py = top; py < bottom; py++) for (let px = left; px < right; px++) {
      const at = py * width + px;
      if (part[at] !== stroke.part) continue;
      const qx = px + .5 - fromX, qy = py + .5 - fromY, k = long ? Math.max(0, Math.min(1, (qx * dx + qy * dy) / long)) : 0;
      if ((qx - dx * k) ** 2 + (qy - dy * k) ** 2 <= reach) paint[at] = stroke.color;
    }
    const x0 = Math.min(left, area?.x ?? left), y0 = Math.min(top, area?.y ?? top);
    area = { x: x0, y: y0, width: Math.max(right, area ? area.x + area.width : 0) - x0, height: Math.max(bottom, area ? area.y + area.height : 0) - y0 };
    return { x: left, y: top, width: right - left, height: bottom - top };
  }
  return {
    paint,
    /** In page pixels: the screen sets it from the size the picture is shown at. */
    get radius() { return radius; },
    set radius(value) { radius = value; },
    begin(x, y, color) { end(); before.set(paint); stroke = { x, y, color, part: 0 }; return draw(x, y); },
    move: draw,
    end,
    /** Forgets the stroke under way, as if it never started; returns the changed rectangle or null. */
    cancel() {
      if (!stroke) return null;
      stroke = null;
      const touched = area;
      area = null;
      if (touched) rows(touched, (at, _, long) => paint.set(before.subarray(at, at + long), at));
      return touched;
    },
    clear() { end(); before.set(paint); paint.fill(ERASER); remember({ x: 0, y: 0, width, height }); },
    /** Takes back the last stroke or "clear all"; returns the changed rectangle or null. */
    undo() {
      end();
      const step = history.pop();
      if (!step) return null;
      rows(step, (at, from, long) => paint.set(step.was.subarray(from, from + long), at));
      return { x: step.x, y: step.y, width: step.width, height: step.height };
    },
    get canUndo() { return history.length > 0; },
    get empty() { return paint.every(number => number === ERASER); },
  };
}

/** For each part, the palette color that covers most of its painted pixels, or null where it is bare. */
export function partColors({ part }, paint, count) {
  const seen = Array.from({ length: count }, () => new Uint32Array(PALETTE.length + 1));
  for (let i = 0; i < part.length; i++) if (part[i] > 0 && part[i] <= count && paint[i] !== ERASER) seen[part[i] - 1][paint[i]]++;
  return seen.map(of => {
    const most = of.reduce((best, n, number) => (n > of[best] ? number : best), 0);
    return most ? parseInt(PALETTE[most - 1].color.slice(1), 16) : null;
  });
}

/** Writes a rectangle of the paint as RGBA: paper and colors inside the character, clear outside. */
export function writePixels(pixels, { width, height, part }, paint, area = { x: 0, y: 0, width, height }) {
  const colors = [ERASER, ...PALETTE.map((_, i) => i + 1)].map(paintColor);
  for (let y = area.y; y < area.y + area.height; y++) for (let x = area.x; x < area.x + area.width; x++) {
    const at = y * width + x, [r, g, b] = colors[paint[at]];
    pixels[at * 4] = r; pixels[at * 4 + 1] = g; pixels[at * 4 + 2] = b;
    pixels[at * 4 + 3] = part[at] ? 255 : 0;
  }
}
