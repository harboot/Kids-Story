import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction, shapesOf } from './props.js';

// Flat paint on the panel, every layer a little in front of the one below, so that none of
// them flicker. x and y are on the panel, z is the layer.
function createPaint(THREE) {
  const paints = new Map();
  const paint = (tint, opacity = 1) => {
    const key = `${tint}/${opacity}`;
    if (!paints.has(key)) paints.set(key, new THREE.MeshLambertMaterial({ color: tint, ...(opacity < 1 ? { transparent: true, opacity, depthWrite: false } : {}) }));
    return paints.get(key);
  };
  const add = (parent, geometry, tint, z, opacity) => { const mesh = new THREE.Mesh(geometry, paint(tint, opacity)); mesh.position.z = z; parent.add(mesh); return mesh; };
  /** An oval of radius (rx, ry), turned by `turn`. */
  const oval = (parent, tint, x, y, z, rx, ry = rx, turn = 0, opacity) => { const mesh = add(parent, new THREE.CircleGeometry(1, 28), tint, z, opacity); mesh.position.x = x; mesh.position.y = y; mesh.scale.set(rx, ry, 1); mesh.rotation.z = turn; return mesh; };
  /** A filled outline through `points` [[x, y], ...]. */
  const fill = (parent, tint, z, points, opacity) => add(parent, new THREE.ShapeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))), tint, z, opacity);
  /** A brush line of width `width` along `points`, thinner at both ends. */
  const line = (parent, tint, z, width, points) => {
    const side = points.map(([x, y], i) => {
      const [ax, ay] = points[Math.max(0, i - 1)], [bx, by] = points[Math.min(points.length - 1, i + 1)], long = Math.hypot(bx - ax, by - ay) || 1;
      const w = width / 2 * (i === 0 || i === points.length - 1 ? .45 : 1), nx = -(by - ay) / long * w, ny = (bx - ax) / long * w;
      return [[x + nx, y + ny], [x - nx, y - ny]];
    });
    return fill(parent, tint, z, [...side.map(pair => pair[0]), ...side.map(pair => pair[1]).reverse()]);
  };
  return { oval, fill, line };
}
const smooth = k => { const u = Math.max(0, Math.min(1, k)); return u * u * (3 - 2 * u); };
const SKIN = 0xf4cbaa, SHADE = 0xdfa888, BROWN = 0x5a3420, LIGHT = 0x8a5a34, LIP = 0xc4585f, DRESS = 0x35503f, FOLD = 0x243a2d, GOLD = 0xd6ac4c;

/**
 * The portrait on its easel, our own simple picture of a lady with folded hands before
 * mountains, a river and a bridge. It faces +z. `painted` 0..1 paints her in part by part
 * and `smile` 0..1 widens her smile. Once painted she is alive: she breathes, blinks and
 * looks toward her painter; a tap makes her smile and wink.
 */
export function createPortrait(THREE, parent, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const object = addGroup(THREE, parent, 'Portrait', x, 0, z, yaw), own = shapesOf(THREE, kit), o = own(object), { oval, fill, line } = createPaint(THREE);
  for (const s of [-1, 1]) o.box(0x8a5a38, s * .75, 1.35, -.16, .1, 2.8, .1).rotation.z = s * .11;
  o.box(0x8a5a38, 0, 1.3, -.72, .1, 2.8, .1).rotation.x = .42; o.box(0x8a5a38, 0, .59, .03, 1.8, .09, .2);
  const panel = addGroup(THREE, object, 'Portrait panel', 0, 1.82, 0), p = own(panel);
  // The gold frame round the canvas, with a knob in each corner.
  p.box(0x8a6428, 0, 0, -.045, 1.72, 2.22, .07);
  for (const s of [-1, 1]) { p.box(0xc89a3a, 0, s * 1.095, .02, 1.86, .15, .09); p.box(0xc89a3a, s * .855, 0, .02, .15, 2.04, .09); for (const t of [-1, 1]) p.ball(0xf0d070, s * .855, t * 1.095, .075, .06, .06, .03); }
  fill(panel, 0xf1e2c0, .004, [[-.78, -1.02], [.78, -1.02], [.78, 1.02], [-.78, 1.02]]);
  // The first brown lines of the drawing, which the paint covers later.
  const ring = (cx, cy, rx, ry) => Array.from({ length: 25 }, (_, i) => [cx + rx * Math.sin(i / 24 * Math.PI * 2), cy + ry * Math.cos(i / 24 * Math.PI * 2)]);
  line(panel, 0xb09878, .006, .016, ring(0, .36, .23, .29)); line(panel, 0xb09878, .006, .016, [[-.54, -.8], [-.42, -.3], [-.12, -.02], [.12, -.02], [.42, -.3], [.54, -.8]]); line(panel, 0xb09878, .006, .016, ring(0, -.66, .22, .11));

  const head = addGroup(THREE, panel, 'Painted head', 0, .05, 0);
  const pieces = [];
  /** One part of the picture, painted in its turn. Its middle is (cx, cy); `build` draws in panel positions. */
  const piece = (into, name, cx, cy, build) => {
    const oy = into === head ? head.position.y : 0, group = addGroup(THREE, into, name, cx, cy - oy, 0), inner = addGroup(THREE, group, `${name} paint`, -cx, -cy, 0);
    build(inner); pieces.push(group); return group;
  };
  piece(panel, 'Painted sky', 0, .55, g => [[0x86b4d8, .72, 1.02], [0xa8cbdc, .5, .72], [0xd4dec8, .3, .5], [0xf2e0b4, -.1, .3]].forEach(([tint, low, high]) => fill(g, tint, .008, [[-.78, low], [.78, low], [.78, high], [-.78, high]])));
  piece(panel, 'Painted mountains', 0, .22, g => {
    fill(g, 0x8ea6b4, .011, [[-.78, -.05], [-.78, .38], [-.6, .58], [-.46, .4], [-.3, .5], [-.1, .22], [.2, .34], [.42, .62], [.55, .45], [.66, .54], [.78, .4], [.78, -.05]]);
    fill(g, 0x6f8c88, .013, [[-.78, -.1], [-.78, .18], [-.5, .3], [-.28, .12], [0, .18], [.3, .1], [.56, .28], [.78, .16], [.78, -.1]]);
  });
  piece(panel, 'Painted land', 0, -.45, g => {
    fill(g, 0x8a9a5c, .015, [[-.78, -1.02], [-.78, .04], [-.45, .1], [-.1, -.02], [.3, .02], [.55, .08], [.78, 0], [.78, -1.02]]);
    fill(g, 0x6c7c46, .017, [[-.78, -1.02], [-.78, -.3], [-.4, -.18], [0, -.34], [.45, -.2], [.78, -.32], [.78, -1.02]]);
    line(g, 0xbfe0ee, .019, .075, [[.78, .0], [.55, -.03], [.42, -.09], [.56, -.15], [.7, -.19], [.6, -.26], [.4, -.3]]);
    line(g, 0xbfe0ee, .019, .05, [[-.78, -.07], [-.58, -.09], [-.45, -.15], [-.62, -.21]]);
    line(g, 0xc8a478, .021, .035, [[.38, -.08], [.48, -.04], [.6, -.035], [.72, -.075]]); for (const bx of [.45, .55, .65]) line(g, 0xc8a478, .021, .022, [[bx, -.05], [bx, -.11]]);
    for (const [tx, ty, k] of [[-.68, .1, 1], [-.56, .06, .75], [.68, .13, .9]]) oval(g, 0x3f5a38, tx, ty, .022, .035 * k, .12 * k);
  });
  piece(panel, 'Painted ledge', 0, -.42, g => {
    fill(g, 0xc8b496, .024, [[-.78, -.47], [.78, -.47], [.78, -.4], [-.78, -.4]]);
    for (const s of [-1, 1]) { fill(g, 0xb49c80, .025, [[s * .7, -.4], [s * .78, -.4], [s * .78, .5], [s * .7, .5]]); oval(g, 0xd8c4a4, s * .74, -.37, .027, .065, .035); }
  });
  const dress = piece(panel, 'Painted dress', 0, -.55, g => {
    fill(g, DRESS, .03, [[-.64, -1.02], [-.57, -.56], [-.4, -.22], [-.17, -.05], [.17, -.05], [.4, -.22], [.57, -.56], [.64, -1.02]]);
    for (const s of [-1, 1]) {
      oval(g, 0x9a7a3a, s * .39, -.6, .033, .13, .31, s * .42); line(g, 0xc8a456, .035, .018, [[s * .33, -.38], [s * .42, -.54], [s * .5, -.72]]); line(g, 0x6a5424, .035, .014, [[s * .29, -.46], [s * .37, -.6], [s * .44, -.82]]);
      for (const dx of [.06, .15, .23]) line(g, FOLD, .032, .014, [[s * dx * .8, -.2], [s * dx, -.45], [s * (dx + .03), -.66]]);
      line(g, FOLD, .032, .02, [[s * .5, -.66], [s * .55, -.85], [s * .56, -1.0]]);
    }
    line(g, GOLD, .037, .034, [[-.22, -.08], [-.13, -.17], [0, -.2], [.13, -.17], [.22, -.08]]);
    for (let i = -3; i <= 3; i++) oval(g, 0x8a3a3a, i * .055, -.2 + i * i * .0115 - .028, .039, .009);
  });
  piece(head, 'Painted hair', 0, .2, g => {
    fill(g, BROWN, .04, [[0, .73], [-.19, .69], [-.3, .53], [-.31, .33], [-.36, .17], [-.32, .04], [-.39, -.1], [-.25, -.14], [-.17, .02], [-.1, .12], [.1, .12], [.17, .02], [.25, -.14], [.39, -.1], [.32, .04], [.36, .17], [.31, .33], [.3, .53], [.19, .69]]);
    for (const s of [-1, 1]) { line(g, LIGHT, .042, .016, [[s * .26, .46], [s * .3, .28], [s * .26, .14], [s * .33, -.03]]); line(g, LIGHT, .042, .012, [[s * .21, .3], [s * .18, .16], [s * .25, .02], [s * .24, -.09]]); }
  });
  piece(panel, 'Painted neck', 0, -.02, g => {
    fill(g, SHADE, .044, [[-.085, .14], [.085, .14], [.095, -.04], [-.095, -.04]]);
    fill(g, SKIN, .046, [[-.075, .11], [.075, .11], [.09, -.03], [.2, -.085], [.12, -.155], [0, -.18], [-.12, -.155], [-.2, -.085], [-.09, -.03]]);
    line(g, GOLD, .048, .008, [[-.085, -.02], [-.04, -.085], [0, -.1], [.04, -.085], [.085, -.02]]); oval(g, 0xa8303a, 0, -.118, .05, .017, .022);
  });
  piece(panel, 'Painted hands', 0, -.7, g => {
    for (const s of [-1, 1]) oval(g, 0xc8a456, s * .235, -.7, .052, .075, .055, s * .5);
    oval(g, SHADE, .07, -.665, .054, .15, .065, -.22); for (let i = 0; i < 4; i++) line(g, SHADE, .056, .03, [[.02 - i * .012, -.645 - i * .026], [-.12 - i * .008, -.69 - i * .024]]);
    oval(g, SKIN, -.07, -.715, .058, .15, .062, .2); for (let i = 0; i < 4; i++) line(g, SKIN, .06, .034, [[-.04 + i * .012, -.692 - i * .026], [.11 + i * .006, -.728 - i * .024]]);
    for (let i = 0; i < 3; i++) line(g, SHADE, .062, .006, [[.0 + i * .012, -.718 - i * .026], [.1 + i * .006, -.741 - i * .024]]);
  });
  piece(head, 'Painted face', 0, .36, g => {
    fill(g, SKIN, .064, [[0, .65], [-.13, .63], [-.21, .54], [-.235, .4], [-.22, .27], [-.17, .17], [-.09, .09], [0, .065], [.09, .09], [.17, .17], [.22, .27], [.235, .4], [.21, .54], [.13, .63]]);
    line(g, SHADE, .066, .012, [[-.1, .105], [0, .085], [.1, .105]]);
  });
  const eyes = [], cheeks = [];
  piece(head, 'Painted eyes', 0, .41, g => {
    for (const s of [-1, 1]) {
      oval(g, 0xfffaf0, s * .098, .4, .072, .052, .027);
      const iris = addGroup(THREE, g, 'Painted iris'); oval(iris, 0x6a4426, s * .098, .4, .074, .024); oval(iris, 0x23150e, s * .098, .4, .076, .012); oval(iris, 0xffffff, s * .098 - .008, .409, .078, .006);
      line(g, BROWN, .086, .011, [[s * .155, .402], [s * .13, .426], [s * .097, .434], [s * .062, .425], [s * .042, .404]]);
      line(g, SHADE, .07, .007, [[s * .14, .377], [s * .098, .368], [s * .056, .378]]);
      // The lid comes down from the top of the eye to blink.
      const lid = addGroup(THREE, g, 'Painted lid', s * .098, .43, 0); oval(lid, SKIN, 0, -.031, .08, .057, .033); line(lid, BROWN, .082, .009, [[-.052, -.046], [0, -.058], [.052, -.046]]);
      eyes.push({ iris, lid, s });
    }
  });
  const browLines = addGroup(THREE, head, 'Painted brows'); pieces.push(browLines);
  for (const s of [-1, 1]) line(browLines, LIGHT, .07, .011, [[s * .165, .458 - head.position.y], [s * .12, .48 - head.position.y], [s * .06, .475 - head.position.y], [s * .035, .462 - head.position.y]]);
  piece(head, 'Painted nose', 0, .31, g => {
    line(g, SHADE, .07, .012, [[.012, .41], [.022, .34], [.033, .29], [.02, .268]]); line(g, SHADE, .072, .009, [[-.03, .276], [-.012, .262], [.008, .266], [.024, .272]]); oval(g, 0xfbe0c4, -.006, .3, .071, .011, .045);
  });
  const blush = piece(head, 'Painted cheeks', 0, .27, g => { for (const s of [-1, 1]) { const cheek = addGroup(THREE, g, 'Painted cheek', s * .14, .27, 0); oval(cheek, 0xf09a8c, 0, 0, .068, .05, .034, 0, .55); cheeks.push(cheek); } });
  // The smile: the lips and two corners that lift.
  const mouth = addGroup(THREE, head, 'Painted smile', 0, .19 - head.position.y, 0); pieces.push(mouth);
  fill(mouth, LIP, .074, [[-.056, 0], [-.026, .02], [-.008, .024], [0, .017], [.008, .024], [.026, .02], [.056, 0], [.025, .002], [0, -.002], [-.025, .002]]);
  fill(mouth, 0xd8737a, .075, [[-.052, -.001], [-.021, -.006], [0, -.008], [.021, -.006], [.052, -.001], [.030, -.025], [0, -.033], [-.030, -.025]]);
  line(mouth, 0x8a2f3a, .077, .006, [[-.056, 0], [-.026, -.001], [0, -.005], [.026, -.001], [.056, 0]]);
  const corners = [-1, 1].map(s => { const corner = addGroup(THREE, mouth, 'Smile corner', s * .052, 0, 0); line(corner, 0x9a3a44, .078, .01, [[0, 0], [s * .022, .003], [s * .038, .013]]); return { corner, s }; });
  piece(head, 'Painted locks', 0, .52, g => {
    for (const s of [-1, 1]) {
      fill(g, BROWN, .09 + (s > 0 ? .001 : 0), [[0, .665], [s * .1, .675], [s * .21, .61], [s * .275, .47], [s * .27, .3], [s * .31, .17], [s * .24, .23], [s * .215, .4], [s * .17, .53], [s * .08, .605]]);
      line(g, LIGHT, .093, .012, [[s * .02, .658], [s * .13, .63], [s * .22, .53], [s * .245, .38]]); line(g, LIGHT, .093, .008, [[s * .04, .632], [s * .14, .585], [s * .2, .47], [s * .235, .28]]);
    }
  });
  piece(head, 'Painted veil', 0, .45, g => {
    fill(g, 0xe8e0d0, .096, [[0, .76], [-.22, .71], [-.33, .52], [-.4, .05], [-.31, .08], [-.28, .48], [-.18, .66], [0, .7], [.18, .66], [.28, .48], [.31, .08], [.4, .05], [.33, .52], [.22, .71]], .38);
    line(g, 0x3a2418, .099, .008, [[-.21, .565], [-.11, .607], [0, .618], [.11, .607], [.21, .565]]);
  });

  const react = createReaction(() => sound('magic'));
  const hit = createHitBox(THREE, object, { radius: 1.1, y: 1.8, name: 'Portrait hit area' });
  let time = 0;
  const portrait = {
    id: 'painting', object, hit, onTap: react.onTap, painted: 1, smile: 0,
    update(dt) {
      time += dt;
      const tapped = react.step(dt), k = Math.max(portrait.smile, tapped), alive = smooth((portrait.painted - .96) / .04);
      pieces.forEach((one, i) => {
        const made = smooth(portrait.painted * pieces.length - i), grown = .5 + .5 * made;
        one.visible = made > .01; if (one !== mouth) one.scale.set(grown, grown, 1);
      });
      // Now and then she blinks; a tap makes her wink.
      const at = time % 3.6, blink = alive * (at > 3.2 ? Math.sin((at - 3.2) / .4 * Math.PI) : 0);
      for (const { iris, lid, s } of eyes) {
        const shut = Math.max(blink, .2 * k, s > 0 ? smooth((tapped - .55) / .45) : 0);
        lid.visible = shut > .02; lid.scale.y = Math.max(.001, shut);
        iris.position.x = -.014 * k + .004 * alive * Math.sin(time * .7) * (1 - k);
      }
      head.rotation.z = alive * (.008 * Math.sin(time * .9) - .035 * k);
      dress.scale.y *= 1 + .006 * alive * Math.sin(time * 1.6);
      browLines.position.y = .009 * k;
      for (const cheek of cheeks) cheek.scale.setScalar(1 + .35 * k);
      blush.position.y = .27 - head.position.y + .012 * k * alive;
      mouth.scale.set(1 + .7 * k, 1 + .3 * k, 1);
      for (const { corner, s } of corners) { corner.rotation.z = s * (.1 + .45 * k); corner.position.y = .004 * k; }
    },
    reset() { react.reset(); time = 0; portrait.smile = 0; portrait.painted = 1; portrait.update(0); },
  };
  portrait.update(0);
  return portrait;
}
