// Shared by dinosaur species: three repeatable actions, blended even on rapid taps.
export function createDinosaurActions(names, sound, duration = 2.4) {
  let next = 0, current = -1, time = duration, phase = 0;
  const weights = names.map(() => 0);
  return {
    get current() { return current; }, get weights() { return weights; }, get phase() { return phase; },
    tap() { current = next; next = (next + 1) % names.length; time = 0; sound(names[current]); },
    update(dt) {
      phase += dt; time += dt;
      const envelope = time < duration ? Math.sin(Math.PI * time / duration) ** 2 : 0;
      for (let i = 0; i < weights.length; i++)
        weights[i] += ((i === current ? envelope : 0) - weights[i]) * (1 - Math.exp(-12 * dt));
    },
    reset() { next = 0; current = -1; time = duration; phase = 0; weights.fill(0); },
  };
}
export function revealIntro(look, center, distance, height, endAngle = .78) {
  return { duration: 10, absolute: true, keys: [
    { t: 0, look, angle: .15, distance: 2.9, height: .8 },
    { t: 2, look, angle: .15, distance: 3.1, height: .95 },
    { t: 5, look: [center[0], center[1], center[2] + .8], angle: .65, distance: distance * .68, height: height * .72 },
    { t: 8, look: center, angle: endAngle, distance, height },
  ] };
}
