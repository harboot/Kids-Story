// "Neil Armstrong: First Man on the Moon": the true life of an airman and astronaut (notes in
// stories/armstrong/SCENES.md). The Moon's friendly face is made up.
import { completeStoryMetadata } from '../../core/story-reading.js';

/** The closing page: the shared reading page, with a line that fits a true story. */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Read the whole life of Neil Armstrong and discover true facts about him.' });
export const scenes = Object.freeze([Object.freeze({
  id: 'first-flight',
  title: 'The Tin Goose',
  text: 'Little Neil flies in an airplane for the very first time. Dad is scared, but Neil loves it!',
}), Object.freeze({
  id: 'model-planes',
  title: 'A Room Full of Planes',
  text: 'Neil builds model planes, one after another. Soon they fill his whole room!',
}), Object.freeze({
  id: 'airfield',
  title: 'Wings Before Wheels',
  text: 'Neil works in a shop to pay for flying lessons. At sixteen he can fly a plane, but he cannot drive a car yet!',
}), Object.freeze({
  id: 'rocket-plane',
  title: 'The Rocket Plane',
  text: 'Whoosh! Neil flies a rocket plane so high that the sky turns dark.',
}), Object.freeze({
  id: 'gemini',
  title: 'The Spinning Spaceship',
  text: 'Two spaceships join together in space. Then they start to spin! Neil stays calm and stops the spin.',
}), Object.freeze({
  id: 'moon-trainer',
  title: 'The Flying Bedstead',
  text: 'Neil practises landing on the Moon. The machine tips over! He floats down safely, then goes back to work.',
}), Object.freeze({
  id: 'launch',
  title: 'Three, Two, One!',
  text: 'Three, two, one, lift-off! Neil, Buzz and Michael ride a giant rocket to the Moon.',
}), Object.freeze({
  id: 'eagle',
  title: 'The Eagle Lands',
  text: 'Oh no, big rocks below! Neil steers the Eagle to a smooth place. The Eagle has landed!',
}), Object.freeze({
  id: 'first-step',
  title: 'One Small Step',
  text: 'Neil steps onto the Moon, the first person ever! “That’s one small step for a man, one giant leap for mankind.” Then he helps plant a flag.',
}), Object.freeze({
  id: 'farm',
  title: 'Good Night, Moon Friend',
  text: 'Back home, Neil becomes a teacher and has a farm. When he looks up, the Moon is still there. What will you explore?',
}), closing]);
export const metadata = Object.freeze({ id: 'armstrong', title: 'Neil Armstrong: First Man on the Moon',
  canvasLabel: 'Neil Armstrong: First Man on the Moon interactive 3D story', scenes });
