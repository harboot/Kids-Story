import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createWalkCycle, walkPose } from '../../core/story-travel.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

const people = {
  rara: ['Rara Jonggrang', 1.78, '#bd825f', '#a84461', '#695065', 'bun'],
  bandung: ['Bandung Bondowoso', 1.91, '#a57151', '#355756', '#4c4142', 'short'],
  guard: ['Palace guard', 1.83, '#ad7655', '#8b5142', '#59484c', 'short'],
  weaver: ['Village weaver', 1.71, '#bb805a', '#7b578d', '#7a503f', 'bun'],
  farmer: ['Village farmer', 1.83, '#a87855', '#456d79', '#5d4837', 'short'],
  seller: ['Market seller', 1.75, '#af7655', '#ba7842', '#69494d', 'bun'],
  porter: ['Village porter', 1.84, '#ae7252', '#737b49', '#694c3d', 'short'],
  attendant: ['Palace attendant', 1.74, '#b9815a', '#547e68', '#645047', 'bun'],
  dancer: ['Palace dancer', 1.72, '#b27b56', '#c98a3c', '#6a4a55', 'bun'],
  musician: ['Gamelan player', 1.8, '#a97450', '#4c5f86', '#5f4839', 'short'],
  // Scene 10, today: the guide wears Javanese dress, the visitors a rented batik sarong.
  guide: ['Temple guide', 1.84, '#a9734f', '#7a5a3c', '#4f4238', 'short'],
  girl: ['Visiting girl', 1.42, '#b97d57', '#e8b23f', '#4f7fa6', 'ponytail'],
  boy: ['Visiting boy', 1.44, '#8a5a3e', '#4a9a86', '#8a6a48', 'short'],
  'visitor-one': ['Visitor in blue', 1.76, '#edc4a2', '#5b86b4', '#8a5a48', 'bun'],
  'visitor-two': ['Visitor in green', 1.86, '#7a4d38', '#6d9a5c', '#6a5148', 'short'],
  'visitor-three': ['Visitor in coral', 1.72, '#d9a67e', '#d97862', '#5d5a78', 'bun'],
  'visitor-four': ['Visitor in cream', 1.82, '#c08a62', '#e4d3a8', '#7a5a3c', 'short'],
};
// Today's children wear a t-shirt, shorts, sandals and a backpack instead of court dress.
const children = new Set(['girl', 'boy']);

// `animateFace` adds blinking, talking and expressions (smile, sad, surprised, angry);
// the extra pose channels (sit, crouch, cheek, think, open, point, look, lookUp,
// feed, dance, play) are used by the reworked scenes and stay 0 for the older ones.
export function createPalacePerson(THREE, scene, kit, id, x, z, yaw, sound, { animateFace = false } = {}) {
  const [name, height, skin, top, bottom, hair] = people[id];
  const kebaya = id === 'rara' || id === 'attendant' || id === 'weaver' || id === 'seller' || id === 'dancer';
  const child = children.has(id);
  const rig = createHumanoidCharacter({
    version: 1, id,
    body: { preset: 'slim', height, headSize: child ? 1.3 : 1.12 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button' },
    skin: { color: skin }, hair: { style: hair, color: '#302529' },
    clothing: {
      top: { style: child ? 't_shirt' : 'long_sleeve_shirt', color: top },
      bottom: { style: child ? 'shorts' : 'trousers', color: bottom },
      footwear: { style: child ? 'sandals' : 'shoes', color: '#634439' },
    },
  });
  const root = addGroup(THREE, scene, name, x, 0, z, yaw);
  root.add(rig.root);
  const { mesh, matte, box, round, facet } = kit;
  const head = rig.joints.get('head'), hips = rig.joints.get('hips'), chest = rig.joints.get('chest');
  const fabric = matte(top), gold = matte(0xddae67), browns = [matte(0x77503e), matte(0x965e43), matte(0xead0a1)];
  const dressForCourt = () => {
    const skirt = new THREE.CylinderGeometry(.18, kebaya ? .205 : .194, kebaya ? .71 : .48, 12);
    skirt.rotateZ(.025);
    mesh(skirt, browns[0], 0, kebaya ? -.267 : -.153, 0, 1, 1, .77, hips);
    for (let i = 0; i < 6; i++) for (let j = -2; j <= 2; j++) {
      const angle = j * .42 + (i % 2 ? .12 : -.12);
      const pattern = mesh(box, browns[(i + j + 3) % 2 + 1], .189 * Math.sin(angle),
        (kebaya ? -.53 : -.321) + i * (kebaya ? .092 : .066), .15 * Math.cos(angle), .037, .037, .012, hips);
      pattern.rotation.set(0, angle, Math.PI / 4);
    }
    if (kebaya) {
      mesh(new THREE.CylinderGeometry(.174, .218, .21, 12), fabric, 0, -.04, 0, 1, 1, .7, hips);
      for (const side of [-1, 1]) {
        mesh(box, gold, side * .048, -.064, .111, .014, .246, .017, chest).rotation.z = side * .25;
        mesh(round, gold, side * .135, .061, .021, .029, .04, .02, head);
      }
      for (let i = 0; i < 3; i++) mesh(facet, gold, 0, .018 - i * .058, .135, .028, .028, .018, chest);
      if (id === 'rara') for (let i = 0; i < 5; i++) {
        mesh(round, matte(0xffe7bd), -.104 - .006 * i, .213 - .015 * i, -.088 - .013 * i, .021, .019, .022, head);
      }
    } else {
      const cap = matte(id === 'bandung' ? 0x644735 : 0x714338);
      mesh(round, cap, 0, .205, -.024, .145, .092, .145, head);
      mesh(round, cap, 0, .152, -.14, .074, .055, .047, head);
      for (let i = -3; i <= 3; i++) {
        mesh(box, gold, i * .033, .194, .109 - i * i * .0028, .02, .02, .017, head).rotation.z = Math.PI / 4;
      }
      mesh(box, gold, .028, -.032, .117, .014, .264, .022, chest).rotation.z = -.19;
      for (let i = 0; i < 4; i++) mesh(round, gold, -.009 + i * .014, .059 - i * .05, .133, .012, .013, .012, chest);
    }
  };
  if (child) addBackpack(kit, chest, id === 'girl' ? 0xd8694f : 0x3f6b9a);
  else dressForCourt();
  const turn = createRigRotator(rig), gait = createWalkCycle({ rate: 7.7 });
  const face = animateFace ? createNpcFace(rig) : null;
  let time = 0, reaction = 0;
  const tap = createTapReaction({ duration: 2.4,
    apply(progress) { reaction = pulse(progress) ** 2; }, rest() { reaction = 0; } });
  return {
    id, object: root, joints: rig.joints, hit: createHitBox(THREE, root, { y: .94, radius: .51 }),
    onTap() { tap.trigger(); sound(id === 'guard' ? 'guardCount' : 'greet'); },
    reset() { time = 0; gait.reset(); tap.reset(); face?.reset(); },
    pose(dt, { walk = 0, gesture = 0, bow = 0, field = 0, sit = 0, crouch = 0, cheek = 0, think = 0, open = 0,
      point = 0, look = 0, lookUp = 0,
      feed = 0, dance = 0, play = 0, expression, talking = false, closed = false } = {}) {
      time += dt;
      tap.update(dt);
      rig.reset();
      const greeting = Math.max(gesture, .8 * reaction);
      rig.root.position.y += walkPose(turn, gait.update(dt, walk), walk);
      turn('chest', .082 * bow + .015 * Math.sin(time * 2.4));
      turn('head', .23 * bow + .09 * reaction * Math.sin(time * 6), -.31 * field);
      turn('rightShoulder', -.92 * greeting - .51 * field, -.19 * greeting - .63 * field);
      turn('rightElbow', -.79 * greeting);
      turn('rightWrist', -.39 * greeting + .34 * reaction * Math.sin(time * 7));
      turn('leftShoulder', -.64 * reaction * (id === 'guard' ? 1 : .16));
      turn('leftElbow', -.85 * reaction);
      if (id === 'guard') turn('rightWrist', .28 * reaction * Math.sin(time * 5));
      // Sitting cross-legged on the ground (or a flat rock), and a low crouch.
      rig.root.position.y -= .78 * sit + .34 * crouch;
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Hip`, -1.5 * sit - .95 * crouch, 0, sign * .62 * sit);
        turn(`${side}Knee`, 2.15 * sit + 1.55 * crouch);
        turn(`${side}Ankle`, -.5 * crouch, 0, -sign * .25 * sit);
        // Hands resting on the knees while sitting.
        turn(`${side}Shoulder`, -.45 * sit, 0, sign * .1 * sit);
        turn(`${side}Elbow`, -.7 * sit);
      }
      turn('chest', .2 * crouch);
      // A hand to the cheek (worried), a finger up by the chin (an idea), both arms
      // open wide ("a thousand!"), and a straight pointing arm.
      turn('leftShoulder', -1.25 * cheek - 1.15 * open, 0, -.42 * cheek + .75 * open);
      turn('leftElbow', -2.05 * cheek - .25 * open);
      turn('rightShoulder', -1.05 * think - 1.15 * open - 1.4 * point, 0, .38 * think - .75 * open);
      turn('rightElbow', -1.95 * think - .25 * open - .12 * point);
      turn('head', -.32 * lookUp + .1 * cheek, .7 * look, .14 * cheek);
      // The right hand held out low (feeding a deer).
      turn('rightShoulder', -.95 * feed, 0, .1 * feed);
      turn('rightElbow', -.3 * feed);
      // A slow Javanese dance: arms out, hands bending, the body swaying from side to side.
      const sway = Math.sin(time * 2.2) * dance;
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -.6 * dance - .35 * sign * sway, 0, sign * .8 * dance);
        turn(`${side}Elbow`, -.95 * dance + .3 * sign * sway);
        turn(`${side}Wrist`, -.6 * dance + .35 * sign * sway, 0, sign * .3 * dance);
        turn(`${side}Hip`, -.2 * dance);
        turn(`${side}Knee`, .35 * dance);
        turn(`${side}Ankle`, -.15 * dance);
      }
      rig.root.position.y -= .013 * dance;
      turn('chest', 0, .16 * sway, .06 * sway);
      turn('head', 0, -.2 * sway, .13 * sway);
      // Both hands beating the gamelan's bars in turn.
      const beat = Math.sin(time * 6.5) * play;
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -.35 * play + .16 * sign * beat);
        turn(`${side}Elbow`, -.35 * play + .3 * sign * beat);
      }
      if (child) rig.root.position.y += .2 * reaction; // a happy hop
      face?.update(dt, { expression, talking, closed });
    },
  };
}

/** A visiting child's backpack, with its straps. */
function addBackpack({ mesh, matte, box }, chest, color) {
  const pack = matte(color), dark = matte(0x4a4148);
  mesh(box, pack, 0, -.02, -.19, .25, .31, .13, chest);
  mesh(box, dark, 0, -.08, -.265, .17, .13, .03, chest);
  for (const side of [-1, 1]) mesh(box, dark, side * .1, .01, .115, .035, .25, .02, chest);
}

export function createBackgroundVillager(THREE, scene, kit, id, x, z, yaw, sound) {
  const [name, height, skin, top, bottom, hair] = people[id];
  const root = addGroup(THREE, scene, name, x, 0, z, yaw);
  const { mesh, matte, round, box, facet } = kit;
  const complexion = matte(skin), fabric = matte(top), batik = matte(bottom);
  const detail = matte(0xd0a05f), dark = matte(0x3c2d31);
  const head = addGroup(THREE, root, 'Villager head', 0, height - .25, 0);
  mesh(round, complexion, 0, .047, 0, .133, .179, .122, head);
  mesh(round, dark, 0, .143, -.026, .138, .107, .132, head);
  if (hair === 'bun') mesh(round, dark, 0, .151, -.127, .072, .064, .074, head);
  else mesh(round, batik, 0, .161, -.025, .143, .077, .135, head);
  for (const side of [-1, 1]) {
    mesh(round, dark, .051*side,.078,.112,.017,.017,.012,head);
    mesh(box, dark, .095*side,.086,.07,.114,.17,.234,root);
  }
  mesh(round, complexion, 0,.055,.124,.021,.024,.021,head);
  mesh(new THREE.CylinderGeometry(.153,.213,.63,10),batik,0,.466,0,1,1,.71,root);
  mesh(new THREE.CylinderGeometry(.212,.181,.063,10),detail,0,.78,0,1,1,.73,root);
  mesh(round,fabric,0,1.013,0,.218,.335,.145,root);
  for (const j of [-1,0,1]) {
    mesh(facet,detail,j*.094,.455+.063*(j%2),.13,.032,.072,.026,root);
  }
  const arm = addGroup(THREE, root, 'Villager greeting arm', .196,1.2,0);
  mesh(round,fabric,0,-.166,0,.063,.202,.062,arm);
  mesh(round,complexion,0,-.357,0,.052,.063,.052,arm);
  mesh(round,fabric,-.209,1.018,0,.063,.202,.062,root);
  mesh(round,complexion,-.21,.815,0,.051,.061,.051,root);
  let reaction = 0, time = 0;
  const tap = createTapReaction({ duration: 2.25,
    apply(t) { reaction = pulse(t) ** 2; }, rest() { reaction = 0; } });
  return {
    id, object: root, hit: createHitBox(THREE, root, { y: .82, radius: .44 }),
    onTap() { tap.trigger(); sound('greet'); },
    reset() { time = 0; tap.reset(); },
    pose(dt, { gesture = 0 } = {}) {
      time += dt;
      tap.update(dt);
      const hello = Math.max(gesture, reaction);
      head.rotation.x = .15 * hello + .025 * Math.sin(time * 2);
      arm.rotation.x = -hello * (1.16 + .24 * Math.sin(time * 7));
    },
  };
}
