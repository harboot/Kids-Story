// ABC Land: a letter hunt. The child stands in one spot, looks all around and taps
// things; some of them are shaped like capital letters. Six scenes are planned, each
// with its own theme (project plan file abc-land.md): scene 1 is space (A to E),
// scene 2 the magic forest (F to J), scene 3 the farm (K to N),
// scene 4 the snowy village (O to R), scene 5 the alien's home planet (S to V), scene 6 Candy Land (W to Z).
const scenes = Object.freeze([Object.freeze({
  id: 'space',
  title: 'Letters in Space',
  text: 'A little astronaut landed on the Moon! Five letters are hiding here: A, B, C, D and E. Look all around and tap each one.',
}), Object.freeze({
  id: 'forest',
  title: 'Letters in the Magic Forest',
  text: 'The little explorer walked into the magic forest at sunset. Five letters are hiding here: F, G, H, I and J. Look all around and tap each one.',
}), Object.freeze({
  id: 'farm',
  title: 'Letters on the Farm',
  text: 'The little farmer is up early to help on the farm. Four letters are hiding here: K, L, M and N. Look all around and tap each one.',
}), Object.freeze({
  id: 'snow',
  title: 'Letters in the Snow',
  text: 'The little skier is out to play in the snow. Four letters are hiding here: O, P, Q and R. Look all around and tap each one.',
}), Object.freeze({
  id: 'planet',
  title: 'Letters on the Alien Planet',
  text: 'The little alien invited its friends to its home planet! Four letters are hiding here: S, T, U and V. Look all around and tap each one.',
}), Object.freeze({
  id: 'candy',
  title: 'Letters in Candy Land',
  text: 'The friends found a land made of sweets, with a chocolate river! Four letters are hiding here: W, X, Y and Z. Look all around and tap each one.',
})]);

export const metadata = Object.freeze({
  id: 'abc-land',
  title: 'ABC Land',
  canvasLabel: 'ABC Land interactive 3D letter hunt',
  scenes,
});
