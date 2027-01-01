import { cloth, drape } from '../../core/cloth.js';
import { addGroup } from '../../core/geometry.js';

// Spring clothes: the farmer and his child without their winter coats (scene 8) and the two
// children at the park lake (scenes 9 and 10). Sizes are for a rig of height 1.82, scaled.
const TAU = Math.PI * 2;
const LOOK = {
  farmer: { vest: 0x7a5a3e, trim: 0xd8b878, band: 0x4a6a9a, big: 1.14 },
  child: { vest: 0xe8a83a, trim: 0xfdf6ea, band: 0xc83a32, big: .93 },
  girl: { dress: 0xf0a83c, over: 0xfdf3e0, trim: 0xfdf6ea, band: 0xe85a6a, big: .95 },
  boy: { vest: 0x3a6a9a, trim: 0xf6e2b0, band: 0x3f74b4, big: .95 },
};

/** Dresses a rig for a mild day. */
export function dressForSpring(THREE, kit, id, joints, s) {
  const look = LOOK[id], trim = cloth(THREE, kit, look.trim), [hips, chest, head] = ['hips', 'chest', 'head'].map(name => joints.get(name));
  const put = (parent, list, material, options) => kit.mesh(drape(THREE, list.map(row => row.map(v => v * s)), { segments: 26, ...options }), material, 0, 0, 0, 1, 1, 1, parent);
  if (look.dress) {
    // A summer dress with a wide swinging skirt, a white pinafore and a bow at the back.
    const dress = cloth(THREE, kit, look.dress), over = cloth(THREE, kit, look.over), skirt = addGroup(THREE, hips, 'Skirt');
    put(skirt, [[-.5, .36, .31], [-.25, .28, .235], [0, .205, .15], [.16, .182, .128]], dress, { folds: 11, amp: .05 });
    put(skirt, [[-.515, .37, .32], [-.46, .36, .31]], trim, { folds: 11, amp: .05, taper: false });
    put(skirt, [[-.4, .325, .285], [-.22, .28, .24], [0, .212, .158], [.13, .19, .136]], over, { from: -.72, to: .72, segments: 9, folds: 11, amp: .03 });
    put(hips, [[.1, .19, .135], [.155, .187, .133]], cloth(THREE, kit, look.band));
    for (const side of [-1, 1]) kit.mesh(kit.round, kit.matte(look.band), side * .075 * s, .12 * s, -.16 * s, .08 * s, .05 * s, .03 * s, hips).rotation.z = side * .4;
    put(chest, [[-.15, .182, .133], [0, .192, .139], [.1, .213, .143], [.17, .205, .13], [.215, .15, .1]], dress);
    put(chest, [[-.15, .186, .138], [.06, .2, .148]], over, { from: -.6, to: .6, segments: 7 });
    put(chest, [[.19, .17, .125], [.245, .1, .092]], trim, { folds: 11, amp: .05, taper: false });
  } else {
    // An open waistcoat over the shirt, with buttons and a neckerchief.
    const vest = cloth(THREE, kit, look.vest), open = { from: .34, to: TAU - .34 };
    put(chest, [[-.19, .186, .138], [0, .194, .14], [.1, .212, .144], [.17, .2, .13], [.215, .14, .098]], vest, open);
    put(hips, [[.06, .194, .137], [.13, .187, .132]], cloth(THREE, kit, 0x4a382c));
    kit.mesh(kit.box, kit.matte(look.trim), 0, .095 * s, .138 * s, .05 * s, .045 * s, .014, hips);
    for (const side of [-1, 1]) for (const y of [-.12, -.04, .04]) kit.mesh(kit.round, kit.matte(look.trim), side * .082 * s, y * s, .136 * s, .013 * s, .013 * s, .009, chest);
    put(chest, [[.18, .15, .125], [.25, .088, .082]], cloth(THREE, kit, look.band), { folds: 7, amp: .05, taper: false });
    kit.mesh(new THREE.ConeGeometry(.05 * s, .11 * s, 4), kit.matte(look.band), 0, .15 * s, .125 * s, 1, 1, .4, chest).rotation.x = Math.PI;
  }
  // A straw hat with a ribbon; the boy wears a cap and the girl a bow.
  const b = look.big, hat = addGroup(THREE, head, 'Sun hat', 0, .155 * b, -.012);
  const on = (list, material, options) => kit.mesh(drape(THREE, list.map(row => row.map(v => v * b)), { segments: 24, taper: false, ...options }), material, 0, 0, 0, 1, 1, 1, hat);
  hat.rotation.x = -.14;
  const band = cloth(THREE, kit, look.band);
  if (id === 'boy') {
    on([[-.01, .152, .155], [.06, .154, .157], [.12, .125, .13], [.158, .06, .065], [.164, .002, .002]], band);
    on([[-.014, .156, .159], [.016, .156, .159]], trim);
    kit.mesh(kit.round, kit.matte(look.band), 0, .0, .17 * b, .11 * b, .014, .075 * b, hat).rotation.x = .16;
    kit.mesh(kit.round, kit.matte(look.trim), 0, .165 * b, 0, .018, .012, .018, hat);
  } else if (id === 'girl') {
    for (const side of [-1, 1]) kit.mesh(kit.round, kit.matte(look.band), side * .06, .03, .03, .062, .038, .03, hat).rotation.z = side * .45;
    kit.mesh(kit.round, kit.matte(0xd0485a), 0, .028, .045, .022, .024, .022, hat);
  } else {
    const straw = cloth(THREE, kit, 0xeccb7c), dark = cloth(THREE, kit, 0xdab45e);
    on([[.0, .31, .31], [.022, .22, .22], [.024, .152, .155]], straw, { folds: 5, amp: .02 });
    on([[-.008, .31, .31], [.016, .152, .155]], dark, { folds: 5, amp: .02 });
    on([[.02, .154, .157], [.09, .145, .148], [.135, .12, .123], [.15, .06, .06], [.152, .002, .002]], straw);
    on([[.024, .159, .162], [.06, .155, .158]], band);
  }
}
