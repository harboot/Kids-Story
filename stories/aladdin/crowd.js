const EASE = 2.2, SHARED = Object.freeze(['cheer', 'clap', 'wave']);

/**
 * What the bystanders do together: a scene asks every frame (`ask(person, pose, amount)`),
 * `join(dt)` eases them there and holds back whoever is answering a tap of their own.
 */
export function createCrowd(people) {
  const blank = () => Object.fromEntries(SHARED.map(pose => [pose, 0])), now = new Map(people.map(one => [one, blank()])), wish = new Map(people.map(one => [one, blank()]));
  return {
    ask(one, pose, amount) { const wanted = wish.get(one); wanted[pose] = Math.max(wanted[pose], amount); },
    join(dt) {
      for (const one of people) for (const pose of SHARED) {
        const state = now.get(one), wanted = one.busy ? 0 : wish.get(one)[pose];
        state[pose] += Math.max(-EASE * dt, Math.min(EASE * dt, wanted - state[pose])); one.travel[pose] = state[pose]; wish.get(one)[pose] = 0;
      }
    },
    reset() { for (const one of people) for (const pose of SHARED) now.get(one)[pose] = wish.get(one)[pose] = 0; },
  };
}
