import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';

// Who comes out of the Magic Door when it is tapped, one after the other (user, 2026-12-26: no
// more pictures of places): a dinosaur's head, a lost man, a penguin and a giraffe. Each comes
// from behind the portal and goes back into it.
export const PEEK = Object.freeze({ time: 4.2, turn: 1.3 }); // seconds; the walkers turn round for the last `turn`
export const PEEK_CUES = Object.freeze(['hiss', 'gasp', 'giggle', 'pop']);

/** `peeks[i].draw(amount, since)`: amount 0..1 is how far out, since the seconds since the tap. */
export function createPeeks(THREE, door, kit) {
  const { mesh, box, round, matte } = kit;
  const ball = (parent, tint, x, y, z, sx, sy = sx, sz = sx) => mesh(round, matte(tint), x, y, z, sx, sy, sz, parent);
  const block = (parent, tint, x, y, z, sx, sy, sz) => mesh(box, matte(tint), x, y, z, sx, sy, sz, parent);
  const eyes = (parent, x, y, z, size) => [-1, 1].map(s => {
    const eye = addGroup(THREE, parent, 'Peek eye', s * x, y, z);
    ball(eye, 0xffffff, 0, 0, 0, size);
    ball(eye, 0x26242c, 0, 0, size * .8, size * .5);
    return eye;
  });
  const blink = (pair, since) => { for (const eye of pair) eye.scale.y = since % 1.7 > 1.55 ? .15 : 1; };
  const ease = u => smooth(Math.max(0, Math.min(1, u)));
  const look = since => .55 * Math.sin(since * 2.6) * smooth(Math.min(1, since / 1.2));
  /** 0 while facing out, rising to half a turn as a walker turns back to the door. */
  const away = since => Math.PI * smooth(Math.max(0, Math.min(1, (since - (PEEK.time - PEEK.turn)) / .8)));

  function dinosaur(view) {
    const head = addGroup(THREE, view, 'Dinosaur head', 0, 1.3, 0), green = 0x5aa84a, pale = 0xc8e07a, dark = 0x3f7a3a;
    for (let i = 0; i < 4; i++) ball(head, green, 0, -.14 - i * .13, -.1 - i * .13, .3 - i * .012);
    ball(head, green, 0, .1, .04, .38, .34, .34);
    ball(head, green, 0, .03, .38, .27, .17, .3);
    const jaw = addGroup(THREE, head, 'Dinosaur jaw', 0, -.11, .14);
    ball(jaw, pale, 0, -.06, .2, .23, .08, .27);
    ball(jaw, 0xe86878, 0, -.01, .22, .15, .03, .2);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) mesh(new THREE.ConeGeometry(.026, .08, 4), matte(0xfffaf0), s * (.2 - i * .04), -.11, .36 + i * .09, 1, 1, 1, head).rotation.z = Math.PI;
      ball(head, dark, s * .09, .12, .66, .035);
    }
    for (let i = 0; i < 4; i++) mesh(new THREE.ConeGeometry(.07, .17, 4), matte(0xf2a03a), 0, .46 - Math.abs(i - 1) * .06, .14 - i * .16, 1, 1, 1, head);
    const pair = eyes(head, .2, .28, .27, .11);
    return (amount, since) => {
      head.position.z = -.45 + .8 * amount;
      head.scale.setScalar(.35 + .65 * amount);
      head.rotation.set(.1 * Math.sin(since * 1.8), look(since), .12 * Math.sin(since * 1.3));
      jaw.rotation.x = .45 * amount * Math.abs(Math.sin(since * 2.4));
      blink(pair, since);
    };
  }

  function lostMan(view) {
    const man = addGroup(THREE, view, 'Lost man'), skin = 0xe8ac7c, shirt = 0x3f7ac8, trousers = 0x4a4652, hair = 0x3a2a22;
    const legs = [-1, 1].map(s => {
      const leg = addGroup(THREE, man, 'Lost man leg', s * .14, .62, 0);
      block(leg, trousers, 0, -.28, 0, .19, .56, .2);
      block(leg, 0x7a4a2a, 0, -.57, .05, .2, .11, .3);
      return leg;
    });
    ball(man, shirt, 0, .95, 0, .3, .4, .23);
    const arms = [-1, 1].map(s => {
      const arm = addGroup(THREE, man, 'Lost man arm', s * .32, 1.17, 0);
      block(arm, shirt, 0, -.14, 0, .13, .3, .15);
      block(arm, skin, 0, -.4, 0, .11, .24, .12);
      ball(arm, skin, 0, -.55, 0, .08);
      return arm;
    });
    const head = addGroup(THREE, man, 'Lost man head', 0, 1.56, 0);
    ball(head, skin, 0, 0, 0, .27, .29, .26);
    ball(head, hair, 0, .17, -.04, .29, .17, .28);
    ball(head, skin, 0, -.03, .27, .055);
    ball(head, 0x8a4a3a, 0, -.14, .235, .05, .055, .03);
    const pair = eyes(head, .11, .05, .23, .06);
    for (const s of [-1, 1]) block(head, hair, s * .11, .15 + (s > 0 ? .02 : -.01), .255, .11, .028, .02).rotation.z = s * .25;
    const question = addGroup(THREE, view, 'Question mark', .32, 2.12, .5), yellow = matte(0xffd040);
    mesh(new THREE.TorusGeometry(.13, .045, 6, 14, Math.PI * 1.45), yellow, 0, .13, 0, 1, 1, 1, question).rotation.z = -Math.PI * .45;
    block(question, 0xffd040, 0, -.06, 0, .08, .12, .08);
    ball(question, 0xffd040, 0, -.21, 0, .055);
    return (amount, since) => {
      const turn = away(since), stride = .55 * Math.sin(since * 9) * Math.sin(Math.PI * amount);
      // He scratches his head once he has stopped, and lets go as he turns round.
      const scratch = ease((since - .9) / .9) * (1 - ease((since - PEEK.time + 2.2) / .9)) * ease(amount * 1.3);
      man.position.z = -.4 + 1.2 * amount;
      man.scale.setScalar(.4 + .6 * Math.min(1, amount * 1.6));
      man.rotation.y = turn;
      legs.forEach((leg, i) => { leg.rotation.x = (i ? -1 : 1) * stride; });
      arms[0].rotation.set(-stride * .6, 0, -.12);
      arms[1].rotation.set(stride * .6 - .35 * scratch, 0, .12 + scratch * (2.45 + .12 * Math.sin(since * 14)));
      head.rotation.set(0, look(since) * (1 - ease(turn)), .14 * Math.sin(since * 1.9) * amount);
      question.position.z = man.position.z;
      question.scale.setScalar(Math.max(.001, scratch * (1 + .08 * Math.sin(since * 6))));
      blink(pair, since);
    };
  }

  function penguin(view) {
    const bird = addGroup(THREE, view, 'Penguin'), black = 0x2a3448, white = 0xfaf8f0, orange = 0xf2902a;
    ball(bird, black, 0, .52, 0, .33, .46, .29);
    ball(bird, white, 0, .46, .1, .25, .37, .22);
    const head = addGroup(THREE, bird, 'Penguin head', 0, 1.06, 0);
    ball(head, black, 0, 0, 0, .25);
    for (const s of [-1, 1]) ball(head, white, s * .09, .03, .17, .1, .12, .09);
    mesh(new THREE.ConeGeometry(.075, .2, 6).rotateX(Math.PI / 2), matte(orange), 0, -.05, .31, 1, 1, 1, head);
    const pair = eyes(head, .09, .05, .245, .045);
    const wings = [-1, 1].map(s => {
      const wing = addGroup(THREE, bird, 'Penguin wing', s * .29, .76, 0);
      ball(wing, black, s * .03, -.2, 0, .07, .26, .14);
      return wing;
    });
    for (const s of [-1, 1]) ball(bird, orange, s * .14, .08, .14, .13, .05, .18);
    return (amount, since) => {
      const moving = Math.sin(Math.PI * amount), turn = away(since);
      bird.position.z = -.4 + 1.15 * amount;
      bird.scale.setScalar(.4 + .6 * Math.min(1, amount * 1.6));
      bird.rotation.set(0, turn, .2 * Math.sin(since * 10) * moving);
      const flap = .25 + .75 * Math.abs(Math.sin(since * 6)) * amount;
      wings.forEach((wing, i) => { wing.rotation.z = (i ? 1 : -1) * flap; });
      head.rotation.y = look(since) * (1 - ease(turn));
      blink(pair, since);
    };
  }

  function giraffe(view) {
    const head = addGroup(THREE, view, 'Giraffe head', 0, 1.85, 0), yellow = 0xf2c44a, brown = 0x9a6430, cream = 0xf8e0a8;
    for (let i = 0; i < 5; i++) {
      ball(head, yellow, 0, -.2 - i * .16, -.06 - i * .09, .16 + i * .008);
      for (const s of [-1, 1]) ball(head, brown, s * (.145 + i * .008), -.2 - i * .16 + s * .03, -.06 - i * .09, .03, .06, .07);
    }
    ball(head, yellow, 0, .04, .02, .24, .23, .25);
    ball(head, cream, 0, -.08, .25, .17, .14, .2);
    for (const s of [-1, 1]) {
      ball(head, brown, s * .065, -.04, .43, .028);
      block(head, yellow, s * .1, .31, -.02, .045, .2, .045);
      ball(head, brown, s * .1, .43, -.02, .06);
      ball(head, yellow, s * .3, .12, -.04, .13, .065, .05);
    }
    const tongue = addGroup(THREE, head, 'Giraffe tongue', 0, -.17, .38);
    ball(tongue, 0x8a5ab0, 0, -.06, .02, .05, .1, .03);
    const pair = eyes(head, .14, .12, .2, .075);
    return (amount, since) => {
      head.position.z = -.45 + .85 * amount;
      head.scale.setScalar(.35 + .65 * amount);
      head.rotation.set(.22 * amount, look(since) * .7, .4 * Math.sin(since * 2) * amount);
      tongue.scale.setScalar(Math.max(.001, smooth(Math.max(0, Math.min(1, (amount - .6) / .4))) * (.7 + .3 * Math.sin(since * 7))));
      blink(pair, since);
    };
  }

  return [['dinosaur', dinosaur], ['lost man', lostMan], ['penguin', penguin], ['giraffe', giraffe]].map(([name, build]) => {
    const view = addGroup(THREE, door, `Peek ${name}`);
    const draw = build(view);
    draw(0, 0);
    view.visible = false;
    return { view, draw };
  });
}
