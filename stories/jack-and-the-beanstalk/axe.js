// Mother's woodcutting axe, held in both hands: carried across her body, raised back over
// her right shoulder, then swung down and sideways into the stalk. The axe leads and her
// arms reach for the handle, so neither hand ever leaves it.
import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { smooth, span } from '../../core/story-timeline.js';

/** Where the cutting edge sits on the axe: along the handle, and out to the side. */
export const AXE_EDGE = Object.freeze({ along: .566, out: .25 });
/** How far up the handle each hand holds it. */
export const AXE_HANDS = Object.freeze({ left: -.02, right: .22 });
/** Chopping is over, and the axe put away, at this time of the story. */
export const AXE_AWAY = 10.3;
const HEAD = 0x6d7581, EDGE = 0xd5dde0, HANDLE = 0xa06f48;

export function createAxeSwing(THREE, { box }, mother, cutPoint, stand) {
  const axe = addGroup(THREE, mother.object, 'Mother’s woodcutting axe');
  // A bent handle with a knob, an iron head that widens to a bright edge, and a wedge on top.
  const brush = createPainter(THREE), blade = new THREE.CylinderGeometry(1, 1, 1, 4, 1).rotateY(Math.PI / 4);
  brush.add(new THREE.CylinderGeometry(.03, .036, .78, 9), HANDLE, { at: [0, .25, 0] }).add(new THREE.SphereGeometry(1, 9, 6), HANDLE, { at: [0, -.14, 0], scale: [.045, .035, .045] });
  for (const y of [-.06, -.02, .02]) brush.add(new THREE.TorusGeometry(.036, .008, 5, 12), 0x7a4a30, { at: [0, y, 0], turn: [Math.PI / 2, 0, 0] });
  brush.add(box, HEAD, { at: [.02, AXE_EDGE.along, 0], scale: [.13, .15, .1] }).add(blade, HEAD, { at: [.15, AXE_EDGE.along, 0], turn: [0, 0, -Math.PI / 2], scale: [.11, .17, .045] })
    .add(box, EDGE, { at: [.235, AXE_EDGE.along, 0], scale: [.03, .215, .03] }).add(box, HEAD, { at: [-.06, AXE_EDGE.along, 0], scale: [.05, .11, .085] }).add(box, 0xd9b184, { at: [0, AXE_EDGE.along + .085, 0], scale: [.03, .03, .05] });
  brush.mesh('Axe', axe, { flatShading: true });

  const { joints, root } = mother.rig;
  const chest = joints.get('chest');
  const vector = (x, y, z) => new THREE.Vector3(x, y, z);
  const basis = new THREE.Matrix4();
  // A pose is where the handle starts and how it turns: along the handle and the edge's way.
  function pose(grip, along, edge) {
    const y = along.clone().normalize();
    const x = edge.clone().addScaledVector(y, -edge.dot(y)).normalize();
    basis.makeBasis(x, y, x.clone().cross(y));
    return { grip, turn: new THREE.Quaternion().setFromRotationMatrix(basis) };
  }
  const carry = pose(vector(.1, .96, .28), vector(-.55, .72, .2), vector(.3, .2, 1));
  const windup = pose(vector(-.2, 1.4, .22), vector(-.65, .7, -.3), vector(.2, .3, 1));
  // The strike puts the edge exactly on the cut, seen from where she stands to chop.
  const cut = cutPoint.clone().sub(vector(...stand.position)).applyAxisAngle(vector(0, 1, 0), -stand.yaw);
  const edge = vector(1, -.2, 0).normalize();
  const flat = cut.clone().addScaledVector(edge, -AXE_EDGE.out);
  const along = flat.clone().sub(vector(-.02, 1.22, .2)).normalize();
  const strike = pose(flat.addScaledVector(along, -AXE_EDGE.along), along, edge);

  const target = vector(), reach = vector(), bend = vector(), upper = vector(), fore = vector(), side = vector();
  const shoulderTurn = new THREE.Quaternion(), elbowTurn = new THREE.Quaternion(), across = vector(1, 0, 0);
  /** Turns one arm so that its palm lies on the handle. */
  function hold(name, sign, weight) {
    const shoulder = joints.get(`${name}Shoulder`), elbow = joints.get(`${name}Elbow`), wrist = joints.get(`${name}Wrist`);
    const a = elbow.position.length(), b = wrist.position.length() + .083;
    chest.worldToLocal(axe.localToWorld(target.set(0, AXE_HANDS[name], 0))).sub(shoulder.position);
    const far = Math.min(a + b - .002, Math.max(Math.abs(a - b) + .02, target.length()));
    reach.copy(target).normalize();
    // The elbow drops out and back from the line to the hand.
    bend.set(sign * .7, -.6, -.35).addScaledVector(reach, -bend.dot(reach)).normalize();
    const open = Math.acos(Math.min(1, Math.max(-1, (a * a + far * far - b * b) / (2 * a * far))));
    upper.copy(reach).multiplyScalar(Math.cos(open)).addScaledVector(bend, Math.sin(open));
    fore.copy(reach).multiplyScalar(far).addScaledVector(upper, -a).normalize();
    const angle = Math.acos(Math.min(1, Math.max(-1, upper.dot(fore))));
    fore.addScaledVector(upper, -upper.dot(fore)).normalize();
    upper.negate();
    side.crossVectors(upper, fore);
    shoulderTurn.setFromRotationMatrix(basis.makeBasis(side, upper, fore));
    shoulder.quaternion.slerp(shoulderTurn, weight);
    elbow.quaternion.slerp(elbowTurn.setFromAxisAngle(across, -angle), weight);
  }

  /**
   * Poses the axe and Mother's arms at story time `t`; `cuts` are the times the blade lands.
   * `pickUp` (a chop asked for by a tap) brings her arms to the handle instead of starting there;
   * she has it from `from` until `away`.
   */
  axe.pose = (t, cuts, pickUp = false, { from = -Infinity, away = AXE_AWAY } = {}) => {
    const taken = pickUp ? smooth(span(t, [0, .6])) : 1;
    axe.visible = t >= from && t < away;
    if (!axe.visible) return;
    let raised = 0, down = 0;
    for (const beat of cuts) {
      const out = 1 - smooth(span(t, [beat + .05, beat + .45]));
      const up = smooth(span(t, [beat - .78, beat - .36])) * out;
      if (up <= raised) continue;
      raised = up;
      down = smooth(span(t, [beat - .48, beat]));
    }
    axe.quaternion.copy(windup.turn).slerp(strike.turn, down);
    axe.position.copy(windup.grip).lerp(strike.grip, down);
    axe.quaternion.slerp(carry.turn, 1 - raised);
    axe.position.lerp(carry.grip, 1 - raised);
    // She twists back with the raised axe and throws her weight into the cut.
    const lift = raised * (1 - down), hit = raised * down;
    joints.get('spine').rotation.x += .3 * hit;
    joints.get('spine').rotation.y += -.3 * lift + .15 * hit;
    chest.rotation.x += .22 * hit;
    chest.rotation.y += -.3 * lift + .15 * hit;
    root.updateWorldMatrix(true, true);
    axe.updateWorldMatrix(true, false);
    const weight = taken * (1 - smooth(span(t, [away - .4, away])));
    hold('left', 1, weight);
    hold('right', -1, weight);
  };
  return axe;
}
