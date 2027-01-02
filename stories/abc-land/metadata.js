// ABC Land: a letter hunt. The child stands in one spot, looks all around and taps
// things; some of them are shaped like capital letters, and from scene 7 on like numbers.
// Each scene has its own theme (stories/abc-land/SCENES.md): scene 1 is space (A to E),
// scene 2 the magic forest (F to J), scene 3 the farm (K to N),
// scene 4 the snowy village (O to R), scene 5 the alien's home planet (S to V), scene 6 Candy Land (W to Z),
// scene 7 the pirate sea (numbers 1 to 5), scene 8 the giant cake table (numbers 6 to 10).
import { completeStoryMetadata } from '../../core/story-reading.js';

/** The closing page: facts only (user, 2027-01-01). */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Find out where our letters and numbers come from.' });

const scenes = Object.freeze([Object.freeze({
  id: 'space',
  title: 'Letters in Space',
  text: 'A little astronaut landed on the Moon! Five letters are hiding here: A, B, C, D and E. Look all around and tap each one.',
  // A question, time to think, then the letter (user, 2027-01-02).
  narration: [
    'Whoosh! A little astronaut lands on the Moon.',
    '“Hello, Moon! Five letters are hiding here.”',
    'Look at this house with its pointy roof. What letter is it?',
    'It’s A!',
    'This tall tank has two round tummies. What letter is it?',
    'It’s B!',
    'A thin moon curves across the sky. What letter is it?',
    'It’s C!',
    'There is a giant plate on the hill. Let’s look at it from the side!',
    'It’s D!',
    'This tower has three straight arms. What letter is it?',
    'It’s E!',
    'A, B, C, D, E. We found them all!',
    'Now it’s your turn!',
  ],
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
}), Object.freeze({
  id: 'pirate',
  title: 'Numbers on the Pirate Sea',
  text: 'Ahoy, the friends sailed into a big, silly pirate battle at sea! Five numbers are hiding here: 1, 2, 3, 4 and 5. Look all around and tap each one.',
}), Object.freeze({
  id: 'bakery',
  title: 'Numbers on the Giant Cake Table',
  text: 'Whoa, the friends shrank as small as a glass, on a giant baker\'s table! Five numbers are hiding here: 6, 7, 8, 9 and 10. Look all around and tap each one.',
}), closing]);

export const metadata = Object.freeze({
  id: 'abc-land',
  title: 'Learning Letters and Numbers',
  canvasLabel: 'Learning Letters and Numbers interactive 3D letter and number hunt',
  scenes,
});
