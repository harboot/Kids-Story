import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTravel, createTravelMover, createWalkCycle, resetTravel, walkPose, wavePose } from '../../core/story-travel.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

const PEOPLE = {
  jack: {
    name: 'Jack', height: 2.2, headSize: 1.45, hair: '#69452d', style: 'side_parted',
    top: '#248c89', bottom: '#67504a', shoes: '#63422e',
  },
  mother: {
    name: 'Mother', height: 1.83, headSize: 1.12, hair: '#533731', style: 'bun',
    top: '#b66b73', bottom: '#74536c', shoes: '#583d35',
  },
};

export function createPerson({ THREE, scene, kit, sound }, id, home) {
  const { name, height, headSize, hair, style, top, bottom, shoes } = PEOPLE[id];
  const rig = createHumanoidCharacter({
    version: 1, id,
    body: { preset: 'slim', height, headSize },
    face: { preset: 'round', expression: 'smile', noseShape: 'button' },
    skin: { color: '#daa37c' },
    hair: { style, color: hair },
    clothing: {
      top: { style: 'long_sleeve_shirt', color: top },
      bottom: { style: 'trousers', color: bottom },
      footwear: { style: 'shoes', color: shoes },
    },
  });
  const object = addGroup(THREE, scene, name, home.x, 0, home.z, home.yaw);
  object.add(rig.root);
  const chest = rig.joints.get('chest');
  const { mesh, matte, box, facet } = kit;
  if (id === 'jack') {
    const satchel = mesh(box, matte(0xb37a3c), -.17, -.13, -.13, .23, .28, .11, chest);
    satchel.rotation.z = -.17;
    mesh(box, matte(0xe0a55c), -.17, -.06, -.19, .22, .11, .04, chest).rotation.z = -.17;
    const strap = mesh(box, matte(0xc88b42), 0, .02, .105, .035, .37, .025, chest);
    strap.rotation.z = -.65;
  } else {
    mesh(box, matte(0xffe5b8), 0, -.105, .11, .25, .36, .04, chest);
    mesh(box, matte(0xe9bd87), 0, -.21, .138, .14, .085, .027, chest);
    mesh(facet, matte(0xffddab), 0, .075, .14, .09, .07, .035, chest);
  }
  const hit = createHitBox(THREE, object, { radius: height * .47, y: height * .52 });
  const travel = createTravel(home, ['walk', 'wave', 'pat', 'offer', 'point', 'lead']);
  const mover = createTravelMover(object, home);
  const gait = createWalkCycle({ rate: 8 });
  const turn = createRigRotator(rig);
  const hand = addGroup(THREE, rig.joints.get(id === 'jack' ? 'leftWrist' : 'rightWrist'), 'Lead grip', 0, -.065, .02);
  let time = 0, gesture = 0, response = 0;
  const reaction = createTapReaction({
    duration: 2.3,
    variations: 2,
    apply(t, variation) { gesture = pulse(t) ** 2; response = variation; },
    rest() { gesture = 0; },
  });

  return {
    id, object, hit, travel, hand, get busy() { return reaction.active; },
    onTap() { reaction.trigger(); sound('wave'); },
    update(dt) {
      time += dt;
      rig.reset();
      reaction.update(dt);
      const weight = mover.update(travel);
      const walking = travel.walk * weight;
      rig.root.position.y += walkPose(turn, gait.update(dt, walking), walking, { armFree: 1 - travel.lead });
      turn('chest', .018 * Math.sin(time * 2.2));
      turn('head', .18 * travel.point + .12 * travel.pat + (response ? .22 * Math.sin(time * 5) * gesture : 0));
      turn('rightShoulder', -.98 * travel.pat - .78 * travel.point, -.10 * travel.pat);
      turn('rightElbow', -.38 * travel.pat - .35 * travel.point);
      const lead = travel.lead * weight;
      const ropeSide = id === 'jack' ? 'left' : 'right';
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
