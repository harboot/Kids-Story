import { addGroup } from '../../core/geometry.js';
import { shapesOf } from './props.js';

// Neil's model planes of balsa wood and coloured paper (our own designs). The nose points along
// +z; a model is about 1.5 wide. `n` picks its kind and colours.
const COLOURS = [[0xe8503a, 0xffe6b8], [0xffc42e, 0x2f6ac4], [0x3f9ad8, 0xffffff], [0x5fb85a, 0xffd23a], [0xf08ab0, 0xfff4dc], [0xffffff, 0xd8452e], [0x9a7af0, 0xffd23a], [0xff9a3a, 0x3f7a6a]];
const KINDS = ['sporty', 'biplane', 'triplane', 'glider', 'seaplane', 'twin'];

/**
 * Builds model `n` into `parent`. With `parts` its body, wings, tail and propeller are named
 * groups, returned in the order in which they are glued together.
 */
export function createModelPlane(THREE, kit, parent, n, { parts = false } = {}) {
  const [main, trim] = COLOURS[n % COLOURS.length], kind = KINDS[n % KINDS.length], WOOD = 0xe0b878, DARK = 0x5a4030;
  const groups = ['body', 'wings', 'tail', 'propeller'].map(name => (parts ? addGroup(THREE, parent, `Model part ${name}`) : parent)), [body, wings, tail, nose] = groups.map(shapesOf(THREE, kit));
  const along = (own, tint, x, y, z, front, back, length) => { own.pipe(tint, x, y, z, front, back, length, 8).rotation.x = Math.PI / 2; };
  const wing = (y, z, w, d, tint = main) => { wings.box(tint, 0, y, z, w, .04, d); for (const s of [-1, 1]) { wings.box(trim, s * (w / 2 - .12), y + .004, z, .12, .044, d + .01); wings.ball(tint, s * w / 2, y, z, .05, .02, d / 2); } };
  const propeller = (x, y, z) => { nose.ball(trim, x, y, z, .05); const blade = nose.box(WOOD, x, y, z + .02, .05, .4, .02); blade.rotation.z = n; };
  if (kind === 'glider') { along(body, WOOD, 0, 0, 0, .04, .025, 1.4); body.ball(main, 0, .02, .5, .1, .1, .22); wing(.07, .16, 2, .26); }
  else { along(body, main, 0, 0, .1, .12, .13, .8); along(body, main, 0, .01, -.5, .13, .05, .5); body.ball(DARK, 0, .1, .08, .09, .05, .13); if (kind !== 'twin') propeller(0, 0, .53); }
  if (kind === 'sporty') { wing(-.06, .16, 1.5, .34); for (const s of [-1, 1]) { body.ball(trim, s * .3, -.2, .25, .05, .08, .13); body.ball(DARK, s * .3, -.25, .25, .04, .07, .07); } }
  if (kind === 'biplane' || kind === 'triplane') { const tall = kind === 'triplane' ? [-.12, .12, .36] : [-.1, .3]; for (const y of tall) wing(y, .18, 1.4, .3, y > .1 && y < .2 ? trim : main); for (const x of [-.5, .5]) for (const z of [.08, .28]) wings.box(WOOD, x, (tall[0] + tall.at(-1)) / 2, z, .025, tall.at(-1) - tall[0], .025); for (const s of [-1, 1]) body.ball(DARK, s * .2, -.25, .28, .035, .08, .08); }
  if (kind === 'seaplane') { wing(.18, .16, 1.6, .34); for (const s of [-1, 1]) { body.ball(trim, s * .32, -.24, .12, .08, .07, .42); for (const z of [0, .24]) body.box(WOOD, s * .3, -.08, z, .025, .28, .025); } }
  if (kind === 'twin') { wing(.02, .14, 1.8, .34); body.ball(0xbfe8f8, 0, .02, .5, .11, .11, .14); for (const s of [-1, 1]) { along(wings, trim, s * .45, .03, .24, .07, .06, .4); propeller(s * .45, .03, .46); } }
  tail.box(main, 0, .03, -.66, .56, .03, .18); tail.box(trim, 0, .16, -.68, .03, .26, .18);
  return groups;
}

/** A model that hangs from the ceiling on a thread of length `thread`; returns its swinging group. */
export function hangModelPlane(THREE, kit, parent, n, thread) {
  const swing = addGroup(THREE, parent, 'Model plane'), body = addGroup(THREE, swing, 'Model body', 0, -thread, 0);
  shapesOf(THREE, kit)(swing).pipe(0xf4efe2, 0, -thread / 2, 0, .008, .008, thread, 4);
  createModelPlane(THREE, kit, body, n);
  return { swing, body };
}
