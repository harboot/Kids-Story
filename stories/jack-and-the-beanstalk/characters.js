import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

const PEOPLE = {
  jack: {
    name: 'Jack', hair: '#dba947', style: 'bald', skin: '#efb78e',
    body: { height: 1.58, headSize: 1.6, legLength: .79, armLength: .89, neckThickness: .82, footSize: 1.08 },
    face: { headWidth: 1.16, eyeSize: 1.37, noseSize: .91, earSize: 1.15, eyebrowColor: '#92622d' },
    top: '#248c89', bottom: '#67504a', trousers: 'shorts', shoes: '#63422e',
  },
  trader: {
    name: 'Trader', hair: '#573d37', style: 'short', skin: '#a76a4b',
    body: { height: 1.88, headSize: 1.09, chestScale: 1.03 },
    face: { eyebrowShape: 'arched', facialHair: 'mustache' },
    top: '#af6d43', bottom: '#414653', trousers: 'trousers', shoes: '#4e3832',
  },
  giant: {
    name: 'Giant', hair: '#4f3124', style: 'short', skin: '#dc9e7e',
    body: { preset: 'heavy', height: 1.93, headSize: 1.36, chestScale: 1.42, chestDepth: 1.39, shoulderWidth: .61, armThickness: 1.3 },
    face: { eyebrowShape: 'angled', facialHair: 'mustache', eyeSize: 1.12, noseSize: 1.47, headWidth: 1.11, jawWidth: 1.28 },
    top: '#9d4939', bottom: '#503a32', trousers: 'trousers', shoes: '#3e2b23',
  },
  mother: {
    name: 'Mother', hair: '#533731', style: 'bun', skin: '#daa37c',
    body: { height: 1.83, headSize: 1.12 },
    top: '#b66b73', bottom: '#74536c', trousers: 'trousers', shoes: '#583d35',
  },
};

// Hair geometry is fitted to Jack's head joint so it follows nods and turns.
function buildJackCurls(THREE, { config, shaped, mesh }) {
  const { body, face } = config;
  const head = body.height / 1.82 * body.headSize;
  const fit = [head * face.headWidth, head, head * face.headDepth];
  shaped('head', 'Blond hair base', [
    [.108, .111, .075, -.043], [.151, .127, .104, -.014], [.198, .122, .108],
    [.235, .101, .09], [.273, .061, .058], [.288, .027, .026],
  ], 'hair', undefined, 12);
  const points = Array.from({ length: 19 }, (_, i) => {
    const t = i / 18, angle = t * Math.PI * 2.35, radius = .042 - .026 * t;
    return new THREE.Vector3(radius * Math.cos(angle), radius * Math.sin(angle), .033 * t);
  });
  const curl = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 16, .017, 6, false);
  const locks = [
    // Forehead, crown, then the shorter curls behind each ear.
    [-.101, .194, .081, -.54, -.36, 1.10], [-.057, .225, .104, -.15, .36, 1.16],
    [-.008, .239, .105, .05, -.67, 1.19], [.050, .229, .098, .32, .57, 1.12],
    [.097, .196, .080, .52, -.42, 1.03], [-.116, .244, .032, -.65, .84, .98],
    [-.073, .273, .040, -.45, .46, 1.10], [-.023, .287, .040, -.12, -.61, 1.10],
    [.032, .275, .035, .39, .54, 1.21], [.090, .247, .027, .80, -.66, 1.05],
    [-.071, .246, -.061, -2.4, .25, 1.14], [-.017, .273, -.055, -2.7, -.64, 1.05],
    [.045, .254, -.066, 2.89, .62, 1.04], [.098, .206, -.058, 2.39, -.76, 1.01],
    [-.119, .161, -.017, -1.46, .24, .89], [.122, .163, -.019, 1.41, -.6, .89],
    [-.087, .154, -.088, -2.52, .63, .92], [.078, .151, -.091, 2.73, -.53, .91],
    [.001, .189, -.103, 3.0, .42, 1.05],
  ];
  locks.forEach(([x, y, z, yaw, roll, size], i) => {
    mesh('head', curl, i % 3 === 1 ? 'hair' : 'hairLight', {
      position: [x, y, z].map((n, axis) => n * fit[axis]),
      scale: fit.map(factor => factor * size),
      rotation: [-.24, yaw, roll],
    });
  });
}

export function createPerson({ THREE, scene, kit, sound }, id, home) {
  const { name, body, face, hair, style, skin, top, bottom, trousers, shoes } = PEOPLE[id];
  const child = id === 'jack';
  const trader = id === 'trader';
  const giant = id === 'giant';
  const rig = createHumanoidCharacter({
    version: 1, id,
    body: { preset: 'slim', ...body },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', ...face },
    skin: { color: skin },
    hair: { style, color: hair },
    clothing: {
      top: { style: 'long_sleeve_shirt', color: top },
      bottom: { style: trousers, color: bottom },
      footwear: { style: giant ? 'boots' : 'shoes', color: shoes },
    },
  }, child ? { hooks: { parts: { hair: context => buildJackCurls(THREE, context) } } } : undefined);
  const object = addGroup(THREE, scene, name, home.x, 0, home.z, home.yaw);
  object.add(rig.root);
  const chest = rig.joints.get('chest');
  const eyes = giant ? rig.joints.get('head').children
    .filter(mesh => ['eye', 'iris', 'cream'].includes(mesh.name)).map(mesh => [mesh, mesh.scale.y]) : [];
  const { mesh, matte, box, facet } = kit;
  let pocket;
  if (child) {
    const satchel = mesh(box, matte(0xb37a3c), -.17, -.13, -.13, .23, .28, .11, chest);
    satchel.rotation.z = -.17;
    mesh(box, matte(0xe0a55c), -.17, -.06, -.19, .22, .11, .04, chest).rotation.z = -.17;
    const strap = mesh(box, matte(0xc88b42), 0, .02, .105, .035, .37, .025, chest);
    strap.rotation.z = -.65;
    pocket = addGroup(THREE, chest, 'Jack’s pocket', -.16, -.01, -.113);
  } else if (trader) {
    const head = rig.joints.get('head');
    const felt = matte(0x62505f);
    mesh(new THREE.CylinderGeometry(.175, .175, .026, 12), felt, 0, .225, 0, 1, 1, 1, head);
    mesh(new THREE.CylinderGeometry(.1, .122, .108, 12), felt, 0, .28, -.013, 1, 1, 1, head);
    mesh(new THREE.CylinderGeometry(.122, .125, .029, 12), matte(0xd5a555), 0, .245, -.013, 1, 1, 1, head);
    mesh(box, matte(0x7b3837), 0, .084, .105, .23, .095, .049, chest);
    mesh(facet, matte(0xc97951), .048, .005, .123, .066, .13, .037, chest).rotation.z = .23;
  } else if (giant) {
    const head = rig.joints.get('head');
    const beard = addGroup(THREE, head, 'Giant’s thick beard');
    const bark = matte(0x4f3124), brown = matte(0x59382a), deep = matte(0x432b23);
    mesh(kit.round, deep, 0, -.082, .127, .238, .235, .13, beard);
    for (const [x, y, z, width, length] of [
      [-.169, -.014, .175, .084, .16], [.169, -.014, .175, .084, .16],
      [-.12, -.116, .201, .094, .182], [.117, -.116, .201, .092, .183],
      [-.053, -.17, .205, .078, .153], [.053, -.165, .206, .083, .157],
    ]) mesh(kit.round, x > 0 ? brown : bark, x, y, z, width, length, .086, beard).rotation.z = .22 * Math.sign(x);
    for (const side of [-1, 1]) {
      mesh(kit.round, deep, side * .088, .036, .196, .105, .039, .066, beard).rotation.z = side * -.24;
      mesh(kit.round, matte(0xca886e), side * .137, .09, .147, .069, .056, .039, head);
      mesh(kit.round, bark, side * .178, .138, -.016, .072, .159, .093, head);
    }
    for (let i = -2; i <= 2; i++) {
      mesh(kit.round, i % 2 ? brown : bark, i * .079, .297 - Math.abs(i) * .022, .069,
        .073, .089, .093, head).rotation.z = -.36 * i;
    }
    mesh(kit.round, matte(0x9d4939), 0, -.094, .086, .291, .226, .191, chest);
  } else {
    mesh(box, matte(0xffe5b8), 0, -.105, .11, .25, .36, .04, chest);
    mesh(box, matte(0xe9bd87), 0, -.21, .138, .14, .085, .027, chest);
    mesh(facet, matte(0xffddab), 0, .075, .14, .09, .07, .035, chest);
  }
  const hit = createHitBox(THREE, object, { radius: body.height * .47, y: body.height * .52 });
  const travel = createTravel(home, ['walk', 'wave', 'pat', 'offer', 'point', 'lead', 'show', 'stow', 'gaze', 'toss', 'climb', 'seat', 'drowse', 'carry', 'oneEye', 'nudgeHarp', 'startled', 'searching', 'embrace', 'chopping', 'swing']);
  const mover = createTravelMover(object, home);
  const gait = createWalkCycle({ rate: 8 });
  const turn = createRigRotator(rig);
  const ropeSide = child || trader || giant ? 'left' : 'right';
  const hand = addGroup(THREE, rig.joints.get(`${ropeSide}Wrist`), 'Lead grip', 0, -.065, .02);
  const palm = addGroup(THREE, rig.joints.get('rightWrist'), 'Open palm', 0, -.083, .016);
  let time = 0, gesture = 0, response = 0;
  const reaction = createTapReaction({
    duration: 2.3,
    variations: 2,
    apply(t, variation) { gesture = pulse(t) ** 2; response = variation; },
    rest() { gesture = 0; },
  });

  return {
    id, object, hit, travel, hand, palm, pocket, get busy() { return reaction.active; },
    onTap() { reaction.trigger(); sound('wave'); },
    update(dt) {
      time += dt;
      rig.reset();
      reaction.update(dt);
      const weight = mover.update(travel);
      const walking = travel.walk * weight;
      rig.root.position.y += walkPose(turn, gait.update(dt, walking), walking, { armFree: 1 - travel.lead });
      const climb = travel.climb;
      const reach = Math.sin(time * 6.9);
      turn('leftShoulder', climb * (-1.67 - .54 * reach));
      turn('rightShoulder', climb * (-1.67 + .54 * reach));
      turn('leftElbow', climb * (-.45 + .18 * reach));
      turn('rightElbow', climb * (-.45 - .18 * reach));
      turn('leftHip', climb * (-.44 - .29 * reach));
      turn('rightHip', climb * (-.44 + .29 * reach));
      turn('leftKnee', climb * (.5 + .27 * reach));
      turn('rightKnee', climb * (.5 - .27 * reach));
      for (const side of ['left', 'right']) {
        turn(`${side}Hip`, -1.49 * travel.seat);
        turn(`${side}Knee`, 1.49 * travel.seat);
        turn(`${side}Shoulder`, -.94 * travel.carry);
        turn(`${side}Elbow`, -.92 * travel.carry);
      }
      turn('leftShoulder', -1.14 * travel.embrace, .36 * travel.embrace);
      turn('rightShoulder', -1.14 * travel.embrace - 2.05 * travel.chopping + 1.39 * travel.swing, -.36 * travel.embrace);
      turn('leftElbow', -.82 * travel.embrace);
      turn('rightElbow', -.82 * travel.embrace - .75 * travel.chopping + .47 * travel.swing);
      turn('rightShoulder', .35 * travel.nudgeHarp, 0, -.49 * travel.nudgeHarp);
      turn('rightElbow', -.62 * travel.nudgeHarp);
      for (const [eye, height] of eyes) {
        const opening = eye.position.x > 0 ? travel.oneEye : 0;
        eye.scale.y = height * (1 - .88 * Math.min(1, travel.drowse) * (1 - opening));
      }
      turn('head', travel.drowse * (.28 + Math.sin(time * 2.2) * .047), 0, -.15 * travel.drowse);
      turn('chest', .018 * Math.sin(time * 2.2) - .18 * travel.startled + .11 * travel.searching);
      turn('head', -.32 * travel.startled, .49 * travel.searching, .11 * travel.startled);
      turn('leftShoulder', -.44 * travel.startled, 0, -.21 * travel.startled);
      turn('rightShoulder', -.49 * travel.startled, 0, .21 * travel.startled);
      turn('leftElbow', -.55 * travel.startled);
      turn('rightElbow', -.62 * travel.startled);
      turn('head', .18 * travel.point + .12 * travel.pat + .22 * travel.gaze + (response ? .22 * Math.sin(time * 5) * gesture : 0));
      turn('rightShoulder', -1.65 * travel.pat - .78 * travel.point, -.10 * travel.pat);
      turn('rightShoulder', -1.34 * travel.toss, .18 * travel.toss);
      turn('rightElbow', -.24 * travel.toss);
      turn('rightElbow', -.38 * travel.pat - .35 * travel.point);
      const lead = travel.lead * weight;
      turn('rightShoulder', -1.05 * travel.show + .61 * travel.stow, 0, .17 * travel.show);
      turn('rightElbow', -.79 * travel.show - .3 * travel.stow);
      turn('rightWrist', -.24 * travel.show, 0, .2 * travel.show);
      turn(`${ropeSide}Elbow`, -.55 * lead - .26 * travel.offer);
      turn(`${ropeSide}Shoulder`, -.25 * lead - .85 * travel.offer);
      const waving = Math.max(travel.wave, response === 0 ? gesture : 0);
      wavePose(turn, waving, time * 5.2, { side: id === 'jack' ? 'right' : 'left' });
    },
    reset() {
      time = 0;
      reaction.reset();
      resetTravel(travel);
      mover.reset();
      gait.reset();
      rig.reset();
    },
  };
}

export function createCow({ THREE, scene, kit, sound }, home) {
  const { mesh, matte, box, round, facet } = kit;
  const object = addGroup(THREE, scene, 'Cow', home.x, 0, home.z, home.yaw);
  const body = addGroup(THREE, object, 'Cow body');
  const hide = matte(0xf8e8d0), patch = matte(0xaa6947), dark = matte(0x49322e);
  mesh(round, hide, 0, .84, -.08, .43, .47, .7, body);
  mesh(round, patch, 0, .91, -.49, .435, .40, .32, body);
  for (const side of [-1, 1]) {
    mesh(round, patch, side * .35, .86, -.03, .11, .22, .25, body).rotation.z = side * .25;
  }
  const head = addGroup(THREE, body, 'Cow head', 0, 1.08, .43);
  mesh(round, hide, 0, .14, .14, .33, .36, .33, head);
  mesh(round, patch, -.14, .23, .22, .17, .21, .25, head);
  mesh(round, matte(0xe5a39c), 0, -.015, .4, .29, .17, .18, head);
  for (const side of [-1, 1]) {
    mesh(round, dark, side * .105, .008, .55, .035, .03, .018, head);
    mesh(round, dark, side * .222, .23, .344, .054, .064, .038, head);
    mesh(facet, matte(0xfff5df), side * .22, .252, .373, .023, .023, .014, head);
    mesh(round, patch, side * .31, .29, .08, .20, .08, .11, head).rotation.z = side * .23;
    mesh(facet, hide, side * .19, .44, .07, .066, .14, .071, head).rotation.z = -side * .26;
  }
  const collar = mesh(round, matte(0xba3f35), 0, .91, .39, .31, .29, .25, body);
  collar.rotation.x = -.35;
  mesh(facet, matte(0xe7aa3d), 0, .73, .59, .088, .11, .07, body);
  const lead = addGroup(THREE, body, 'Collar loop', -.1, .87, .59);
  const tail = addGroup(THREE, body, 'Cow tail', 0, 1.01, -.67);
  mesh(box, patch, 0, -.21, -.065, .052, .43, .055, tail).rotation.x = .28;
  mesh(round, dark, 0, -.43, -.13, .073, .12, .065, tail);
  const legs = [-1, 1].flatMap(side => [-1, 1].map(end => {
    const leg = addGroup(THREE, body, 'Cow leg', side * .25, .66, end * .37);
    mesh(box, hide, 0, -.28, 0, .14, .56, .145, leg);
    mesh(box, dark, 0, -.592, .02, .17, .135, .19, leg);
    return leg;
  }));

  const hit = createHitBox(THREE, object, { radius: .79, y: .81 });
  const travel = createTravel(home, ['walk', 'pat']);
  const mover = createTravelMover(object, home);
  const gait = createWalkCycle({ rate: 8 });
  let time = 0, moo = 0, flick = 0;
  const reaction = createTapReaction({
    duration: 2.2,
    variations: 2,
    apply(t, variation) { moo = variation === 0 ? pulse(t) ** 2 : 0; flick = variation === 1 ? pulse(t) ** 2 : 0; },
    rest() { moo = flick = 0; },
  });
  return {
    id: 'cow', object, hit, lead, travel, get busy() { return reaction.active; },
    onTap() { sound(reaction.trigger() === 0 ? 'moo' : 'leaves'); },
    update(dt) {
      time += dt;
      reaction.update(dt);
      const walking = mover.update(travel) * travel.walk;
      const stride = Math.sin(gait.update(dt, walking)) * .4 * walking;
      legs.forEach((leg, i) => { leg.rotation.x = (i === 0 || i === 3 ? 1 : -1) * stride; });
      body.position.y = Math.abs(stride) * .07;
      head.rotation.x = .04 * Math.sin(time * 2) - .28 * moo - .23 * travel.pat;
      head.rotation.z = .10 * travel.pat;
      tail.rotation.y = Math.sin(time * 3.1) * (.16 + .65 * flick);
    },
    reset() {
      time = 0;
      reaction.reset();
      resetTravel(travel);
      mover.reset();
      gait.reset();
      body.position.y = head.rotation.x = head.rotation.z = tail.rotation.y = 0;
      legs.forEach(leg => { leg.rotation.x = 0; });
    },
  };
}
