// "Isaac Newton and the Falling Apple": the true life of a boy who kept asking why
// (notes in stories/newton/SCENES.md). Miller, a made-up little mouse, is in every scene.
import { completeStoryMetadata } from '../../core/story-reading.js';

/** The closing page: the shared reading page, with a line that fits a true story. */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Read the whole life of Isaac Newton and discover true facts about him.' });

export const scenes = Object.freeze([Object.freeze({
  id: 'tiny-baby',
  title: 'The Tiny Baby',
  text: 'On Christmas Day, long ago, baby Isaac is born in a little stone house. He is so small, he could fit inside a big mug!',
}), Object.freeze({
  id: 'windmill',
  title: 'The Little Windmill',
  text: 'Isaac loves to build things. When the wind stops, little Miller runs in a wheel, and round go the sails again!',
}), Object.freeze({
  id: 'lanterns',
  title: 'Lanterns in the Sky',
  text: 'One dark night, Isaac ties a lantern to his kite. Look, up it goes! The people think it is a comet.',
}), Object.freeze({
  id: 'sheep',
  title: 'The Runaway Sheep',
  text: 'Isaac should watch the sheep, but he is busy with his book. Oh no, the sheep are running away!',
}), Object.freeze({
  id: 'cambridge',
  title: 'Off to Cambridge',
  text: 'Isaac goes to a big school in Cambridge. He works for his meals, and he reads and reads.',
}), Object.freeze({
  id: 'apple',
  title: 'The Falling Apple',
  text: 'Plop, an apple falls! Why does it always fall down, and never up?',
}), Object.freeze({
  id: 'rainbow',
  title: 'A Rainbow in the Room',
  text: 'Isaac lets a little sunlight touch the glass. White light is hiding a rainbow!',
}), Object.freeze({
  id: 'telescope',
  title: 'The Little Telescope',
  text: 'Isaac makes a small telescope with a mirror inside. Hello, Jupiter! Hello, little moons!',
}), Object.freeze({
  id: 'question',
  title: 'The Big Question',
  text: 'His friend Halley asks how the planets move. Isaac writes the answer in a great big book.',
}), Object.freeze({
  id: 'memories',
  title: 'Under the Apple Trees',
  text: 'Old Isaac tells his friend about the apple. It all began with one little question: why?',
}), closing]);
export const metadata = Object.freeze({ id: 'newton', title: 'Isaac Newton and the Falling Apple',
  canvasLabel: 'Isaac Newton and the Falling Apple interactive 3D story', scenes });
