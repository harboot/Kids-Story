import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { dressGiantExtras, dressJack, dressMother, dressTrader, swingClothes } from './wardrobe.js';

export { createCow } from './cow.js';

const PEOPLE = {
  jack: {
    name: 'Jack', hair: '#dba947', style: 'bald', skin: '#efb78e',
    body: { height: 1.58, headSize: 1.6, legLength: .79, armLength: .89, neckThickness: .82, footSize: 1.08 },
    face: { headWidth: 1.16, eyeSize: 1.37, noseSize: .91, earSize: 1.15, eyebrowColor: '#92622d' },
    top: '#f3e6cc', bottom: '#67504a', trousers: 'shorts', shoes: '#63422e',
  },
  trader: {
    name: 'Trader', hair: '#573d37', style: 'short', skin: '#a76a4b',
    body: { height: 1.88, headSize: 1.09, chestScale: 1.03 },
    face: { eyebrowShape: 'arched', facialHair: 'mustache' },
    top: '#d9a441', bottom: '#54483f', trousers: 'trousers', shoes: '#4e3832',
  },
  giant: {
    name: 'Giant', hair: '#5a3826', style: 'short', skin: '#e2a883',
    // Broad and round: a big belly over short sturdy legs, with huge hands and boots.
    body: { preset: 'heavy', height: 1.93, headSize: 1.27, chestScale: 1.45, chestDepth: 1.36, waistWidth: 1.55,
      shoulderWidth: .68, hipWidth: .35, legLength: .8, legThickness: 1.55, armThickness: 1.45, handSize: 1.5,
      footSize: 1.45, neckThickness: 1.55 },
    face: { eyebrowShape: 'angled', eyeSize: 1.2, noseSize: 1.55, headWidth: 1.12, jawWidth: 1.28, mouthWidth: 1.45, earSize: 1.2 },
    top: '#c9863f', bottom: '#4d5a68', trousers: 'trousers', shoes: '#4a3227',
  },
  mother: {
    name: 'Mother', hair: '#533731', style: 'bun', skin: '#daa37c',
    body: { height: 1.83, headSize: 1.12 },
    top: '#b66b73', bottom: '#74536c', trousers: 'trousers', shoes: '#583d35',
  },
};

// The giant's shirt is one round belly from hips to shoulders, with a belt and buckle.
function buildGiantTorso({ shaped, detail }) {
  shaped('hips', 'giant seat hem', [[.02, .175, .13], [.09, .19, .155, .018], [.18, .19, .17, .03]], 'rust', undefined, 14);
  shaped('spine', 'giant belly', [[-.07, .188, .165, .028], [.02, .197, .19, .045], [.11, .196, .18, .038],
    [.2, .19, .14, .012], [.225, .186, .128]], 'rust', undefined, 14);
  shaped('chest', 'giant shirt', [[-.09, .184, .128], [-.01, .2, .134], [.09, .225, .136], [.155, .22, .12],
    [.21, .15, .09], [.232, .085, .075]], 'rust', undefined, 14);
  shaped('hips', 'giant belt', [[.045, .192, .158, .018], [.11, .197, .166, .02]], 'boot', undefined, 14);
  detail('hips', 'gold', [0, .078, .188], [.085, .062, .02]);
  detail('hips', 'boot', [0, .078, .2], [.045, .03, .006]);
}

// An open leather vest, a short beard under a visible smile, tousled hair and rosy cheeks.
function dressGiant({ THREE, rig, kit }) {
  const { mesh, matte, round, facet } = kit;
  const chest = rig.joints.get('chest'), spine = rig.joints.get('spine'), head = rig.joints.get('head');
  const leather = matte(0x7a4a30), trim = matte(0xb07a48);
  leather.side = THREE.DoubleSide;
  // The vest is the shirt's own surface, a little larger and open at the front.
  for (const [parent, source] of [[chest, 'giant shirt'], [spine, 'giant belly']]) {
    const shirt = parent.getObjectByName(source);
    const flat = shirt.geometry.index ? shirt.geometry.toNonIndexed() : shirt.geometry.clone();
    const at = flat.attributes.position, kept = [];
    for (let i = 0; i < at.count; i += 3) {
      // Whole facets only, so both edges of the opening run straight.
      const front = Math.min(...[0, 1, 2].map(k => Math.abs(Math.atan2(at.getX(i + k), at.getZ(i + k)))));
      const flatTop = at.getY(i) === at.getY(i + 1) && at.getY(i) === at.getY(i + 2);
      if (!flatTop && front > .42) for (let k = i; k < i + 3; k++) kept.push(at.getX(k), at.getY(k), at.getZ(k));
    }
    flat.dispose();
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(kept, 3));
    geometry.computeVertexNormals();
    const vest = mesh(geometry, leather, shirt.position.x, shirt.position.y, shirt.position.z,
      shirt.scale.x * 1.05, shirt.scale.y, shirt.scale.z * 1.05, parent);
    vest.name = 'Giant vest';
  }
  for (const side of [-1, 1]) {
    const cuff = mesh(round, trim, 0, -.012, 0, .097, .036, .097, rig.joints.get(`${side > 0 ? 'left' : 'right'}Wrist`));
    cuff.name = 'Giant wristband';
  }
  const beard = addGroup(THREE, head, 'Giant’s thick beard');
  const bark = matte(0x5a3826), brown = matte(0x6b442f), deep = matte(0x4a2e20);
  const tuft = (material, x, y, z, w, h, d, name = 'Giant beard') => {
    const part = mesh(round, material, x, y, z, w, h, d, beard);
    part.name = name;
    return part;
  };
  // Jaw first, then a fringe of rounded tufts hanging below the chin.
  tuft(deep, 0, -.028, .09, .185, .078, .12);
  for (const side of [-1, 1]) {
    tuft(bark, side * .165, .045, .062, .05, .1, .075);
    tuft(brown, side * .128, -.022, .125, .075, .082, .07);
    tuft(bark, side * .062, -.072, .14, .078, .082, .065);
    tuft(deep, side * .07, .083, .182, .088, .03, .04, 'Giant mustache').rotation.z = side * -.22;
    mesh(round, matte(0xd98a72), side * .112, .095, .14, .05, .038, .03, head).name = 'Giant cheek';
    mesh(round, bark, side * .165, .2, -.01, .08, .12, .11, head).name = 'Giant hair';
  }
  tuft(brown, 0, -.092, .138, .08, .085, .065);
  // Curls hang from the beard, and his brows are as bushy as hedges.
  for (let k = -3; k <= 3; k++) tuft(k % 2 ? brown : bark, k * .047, -.118 - .035 * (1 - Math.abs(k) / 3.4), .15 - Math.abs(k) * .016, .033, .062, .034).rotation.z = k * .12;
  for (let k = 0; k < 15; k++) {
    const a = k * 2.4, high = k / 15, out = Math.sqrt(1 - high * high * .8) * .17;
    mesh(facet, k % 3 ? bark : brown, Math.sin(a) * out, .2 + high * .12, Math.min(.085, Math.cos(a) * out) - .02, .062, .056, .062, head).name = 'Giant hair';
  }
  for (const [x, y, z, size] of [[-.09, .29, .075, .09], [0, .315, .085, .1], [.09, .29, .072, .088], [.02, .31, -.04, .11]]) {
    mesh(facet, x ? bark : brown, x, y, z, size, size * .72, size, head).name = 'Giant hair';
  }
}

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
  }, child ? { hooks: { parts: { hair: context => buildJackCurls(THREE, context) } } }
    : giant ? { hooks: { parts: { torso: buildGiantTorso } } } : undefined);
  const object = addGroup(THREE, scene, name, home.x, 0, home.z, home.yaw);
  object.add(rig.root);
  const chest = rig.joints.get('chest');
  const eyes = giant ? rig.joints.get('head').children
    .filter(mesh => ['eye', 'iris', 'cream'].includes(mesh.name)).map(mesh => [mesh, mesh.scale.y]) : [];
  let pocket, clothes = {};
  if (child) {
    clothes = dressJack(THREE, kit, rig);
    pocket = addGroup(THREE, chest, 'Jack’s pocket', -.16, -.01, -.113);
  } else if (trader) {
    clothes = dressTrader(THREE, kit, rig);
  } else if (giant) {
    dressGiant({ THREE, rig, kit });
    clothes = dressGiantExtras(THREE, kit, rig);
  } else {
    clothes = dressMother(THREE, kit, rig);
  }
  const hit = createHitBox(THREE, object, { radius: body.height * .47, y: body.height * .52 });
  const travel = createTravel(home, ['walk', 'wave', 'pat', 'offer', 'point', 'lead', 'show', 'stow', 'gaze', 'toss', 'climb', 'seat', 'drowse', 'carry', 'oneEye', 'nudgeHarp', 'startled', 'searching',
    'look', 'lookUp', 'cheer', 'akimbo', 'think', 'crouch', 'reach', 'hug', 'nod', 'talk', 'joy', 'sad', 'gasp', 'angry']);
  const mover = createTravelMover(object, home);
  const gait = createWalkCycle({ rate: 8 }), step = 2 * Math.PI / (.72 * body.height), at = new THREE.Vector3(NaN, 0, 0);
  const expressionOf = createNpcFace(rig, { blinkInterval: 3.7 + body.height * .6, initialPhase: body.height * 2 });
  const skirted = id === 'mother' ? .72 : 1; // shorter steps in a long skirt
  const turn = createRigRotator(rig);
  const ropeSide = child || trader || giant ? 'left' : 'right';
  const hand = addGroup(THREE, rig.joints.get(`${ropeSide}Wrist`), 'Lead grip', 0, -.065, .02);
  const palm = addGroup(THREE, rig.joints.get('rightWrist'), 'Open palm', 0, -.083, .016);
  let time = 0, gesture = 0, response = 0, extra = 0, hauling = 0, climbed = 0;
  const reaction = createTapReaction({
    duration: 2.3,
    variations: 2,
    apply(t, variation) { gesture = pulse(t) ** 2; response = variation; },
    rest() { gesture = 0; },
  });

  return {
    id, object, hit, rig, travel, hand, palm, pocket, get busy() { return reaction.active; },
    onTap() { reaction.trigger(); sound('wave'); },
    update(dt) {
      time += dt;
      rig.reset();
      reaction.update(dt);
      const weight = mover.update(travel);
      const walking = travel.walk * weight;
      // The steps keep pace with the ground (a faster walk, faster steps), so no foot slides.
      const rising = dt > 0 ? Math.abs(object.position.y - at.y) / dt / object.scale.x : 0;
      const moved = Math.hypot(object.position.x - at.x, object.position.z - at.z) / Math.max(dt, 1e-4) / object.scale.x;
      at.copy(object.position);
      const pace = walking > .05 && moved > .05 && moved < 6 ? Math.min(10.5, Math.max(4, moved * step / skirted)) - 8 : 0;
      extra += (pace - extra) * Math.min(1, dt * 5);
      const phase = gait.update(dt, walking, extra);
      const busyArms = Math.max(travel.lead, travel.carry, travel.hug, travel.akimbo, travel.think, travel.cheer);
      rig.root.position.y += walkPose(turn, phase, walking, { hip: .46 * skirted, knee: 0, arm: .36, bob: .03, armFree: 1 - Math.min(1, busyArms) });
      // The knee folds while its leg swings forward and is straight when the foot takes the weight.
      for (const [side, sign] of [['left', 1], ['right', -1]]) turn(`${side}Knee`, walking * (.1 + .6 * skirted * Math.max(0, sign * Math.cos(phase)) ** 2));
      swingClothes(clothes, { walk: walking, phase, time });
      // Nobody stands like a statue: breath, a slow shift of weight, a glance now and then.
      const still = 1 - Math.min(1, walking + travel.climb + travel.seat);
      turn('chest', .016 * Math.sin(time * 1.9) + .05 * walking, .05 * walking * Math.sin(phase));
      turn('spine', 0, .03 * still * Math.sin(time * .53), .014 * still * Math.sin(time * .71));
      turn('head', .02 * Math.sin(time * .9), .1 * still * Math.sin(time * .41) * (1 - Math.min(1, Math.abs(travel.look) * 3)));
      const climb = travel.climb;
      // Hand over hand while the ground moves past; the arms rest when the climb does.
      hauling += ((rising > .02 && rising < 9 ? Math.min(6.9, Math.max(3, rising * 9)) : 0) - hauling) * Math.min(1, dt * 5);
      climbed += dt * hauling;
      const reach = Math.sin(climbed);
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
      turn('rightShoulder', .35 * travel.nudgeHarp, 0, -.49 * travel.nudgeHarp);
      turn('rightElbow', -.62 * travel.nudgeHarp);
      if (travel.drowse > .02) for (const [eye, height] of eyes) {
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
      actOut(turn, travel, time);
      const waving = Math.max(travel.wave, response === 0 ? gesture : 0);
      wavePose(turn, waving, time * 5.2, { side: id === 'jack' ? 'right' : 'left' });
      const mood = [['surprised', travel.gasp + travel.startled], ['sad', travel.sad], ['angry', travel.angry], ['smile', travel.joy + gesture]].reduce((best, entry) => (entry[1] > best[1] ? entry : best), ['neutral', .45])[0];
      if (!(travel.drowse > .02)) expressionOf.update(dt, { expression: mood, talking: travel.talk > .5, lookYaw: travel.look });
    },
    reset() {
      time = extra = hauling = climbed = 0;
      at.x = NaN;
      reaction.reset();
      resetTravel(travel);
      mover.reset();
      gait.reset();
      expressionOf.reset();
      rig.reset();
    },
  };
}

/** The story poses every one of the cast can strike, each 0..1 (`look` -1..1: to the right or the left). */
function actOut(turn, { look, lookUp, cheer, akimbo, think, crouch, reach, hug, nod, sad, gasp }, time) {
  turn('head', -.42 * lookUp + .24 * sad - .12 * gasp + .16 * nod * Math.sin(time * 7), .75 * look, .05 * sad * Math.sin(time * 1.1));
  turn('chest', -.12 * lookUp + .1 * sad + .28 * crouch + .22 * reach - .06 * cheer, .18 * look);
  turn('spine', .2 * crouch + .18 * reach + .06 * hug);
  for (const [side, sign] of [['left', 1], ['right', -1]]) {
    // Both arms up in joy; hands on the hips; arms round someone; hands up at a fright.
    turn(`${side}Shoulder`, -2.35 * cheer + .28 * akimbo - 1.05 * hug - .5 * gasp, sign * (-.5 * akimbo + .25 * hug), sign * (.38 * cheer + .2 * cheer * Math.sin(time * 9) + .62 * akimbo + .2 * hug + .1 * gasp));
    turn(`${side}Elbow`, -.35 * cheer - 1.35 * akimbo - .8 * hug - 1.15 * gasp, sign * .55 * hug);
    turn(`${side}Hip`, -.95 * crouch);
    turn(`${side}Knee`, 1.5 * crouch);
    turn(`${side}Ankle`, -.5 * crouch);
  }
  // A hand at the cheek, thinking; the other arm supports it.
  turn('rightShoulder', -1.02 * think, 0, .34 * think);
  turn('rightElbow', -2 * think);
  turn('leftShoulder', -.42 * think, -.35 * think);
  turn('leftElbow', -1.25 * think);
  turn('head', .05 * think, 0, -.1 * think);
  turn('rightShoulder', -.95 * reach, 0, .1 * reach);
  turn('rightElbow', -.18 * reach);
}
