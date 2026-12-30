import { completeStoryMetadata } from '../../core/story-reading.js';

// "Exploring the Human Body": what happens to an apple after the first bite
// (notes in stories/apple-journey/SCENES.md). Pipo, a cheerful piece of apple, is in every scene.
/** The closing page: the shared reading page, with a line that fits a true story. */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Read the whole journey of Pipo and discover facts about your body.' });

export const scenes = Object.freeze([Object.freeze({
  id: 'bite',
  title: 'The First Bite',
  text: 'Raka picks a shiny red apple and washes it. Crunch! Out pops Pipo, a cheerful little piece of apple, ready for a big journey.',
  narration: ["Raka is in the orchard, near an apple tree.","He reaches for a shiny red apple.","Raka picks the ripe apple.","He washes his apple in the tub.","Raka brings the clean apple back.","Crunch! Raka takes a bite.","Out pops Pipo, ready for a big journey!"],
}), Object.freeze({
  id: 'mouth',
  title: 'Chomp, Chomp! (Mouth)',
  text: 'Chomp, chomp! The teeth crunch, and the tongue rolls Pipo round and round. Now he is soft and easy to swallow.',
  narration: ["The mouth opens for Pipo.","He slides past the teeth onto the tongue.","The teeth get ready to chew.","Chomp, chomp! Teeth break the apple into smaller pieces.","Saliva mixes with the apple as it is chewed.","The tongue rolls Pipo round and round.","Now the softened food is easier to swallow."],
}), Object.freeze({
  id: 'slide',
  title: 'The Long Slide (Food Pipe)',
  text: 'Gulp! Down the long slide goes Pipo. Soft rings squeeze and push him all the way to the tummy.',
  narration: ["Pipo is ready to be swallowed.","A flap helps protect the airway as he swallows.","Gulp! Pipo enters the food pipe.","He travels down the long passage.","Soft muscles squeeze behind the food.","The squeezes push Pipo towards the tummy.","The way into the stomach opens ahead."],
}), Object.freeze({
  id: 'stomach',
  title: 'The Tummy Pool (Stomach)',
  text: 'Splash! The tummy is a warm, wobbly pool. It churns and churns until everything is as soft as soup.',
  narration: ["The food pipe leads to the stomach.","Pipo approaches the warm, wobbly tummy.","Splash! Pipo lands in the stomach.","The stomach's muscles begin to churn.","They mix the food with digestive juices.","Churn and churn: the food becomes soft like soup.","Pipo is ready for the next part of the journey."],
}), Object.freeze({
  id: 'small-intestine',
  title: 'The Vitamin Maze (Small Intestine)',
  text: 'What a long, twisty maze! Tiny soft fingers catch the vitamins and the sweet energy from the apple.',
  narration: ["Pipo enters the long, winding small intestine.","He travels through its twisty passage.","Tiny finger-like villi line its walls.","They help absorb nutrients from digested food.","Vitamins and sugars can pass into the blood.","The apple's fibre continues on its own path.","Pipo shines golden, ready to continue!"],
}), Object.freeze({
  id: 'blood',
  title: 'The Red River (Blood Vessels)',
  text: 'All aboard! Pipo rides a round red boat down the river that flows all through the body.',
  narration: ["Pipo reaches a flowing blood vessel.","He hops onto a round red boat.","All aboard! The boat begins to move.","The river of blood travels throughout the body.","This make-believe boat represents a red blood cell.","Real red blood cells mainly carry oxygen.","Many nutrients travel dissolved in blood plasma."],
}), Object.freeze({
  id: 'heart',
  title: 'Boom, Boom, Boom (Heart)',
  text: 'Boom-boom, boom-boom! The strong heart pumps the river day and night, even when you sleep.',
  narration: ["Boom-boom! Pipo reaches the heart.","His little boat enters a heart chamber.","Valves help blood move in the right direction.","The heart squeezes and pumps blood onward.","Boom-boom! The heart beats again.","Blood travels out to the body.","The heart keeps working, even while you sleep."],
}), Object.freeze({
  id: 'brain',
  title: 'So Clever (Brain)',
  text: 'Up in the clever brain, little lights flash. Pipo brings energy to think, dream and remember.',
  narration: ["Pipo's journey brings him to the brain.","He floats toward the brain's busy pathways.","Food gives the body energy that brain cells can use.","Look! Little lights show messages passing along.","Brain cells send signals to one another.","The brain helps us think, dream and remember.","Pipo cheers for the clever, busy brain!"],
}), Object.freeze({
  id: 'large-intestine',
  title: 'Bye-Bye, Leftovers (Large Intestine)',
  text: 'The body drinks up the last water. What it does not need turns flat and brown, and waves bye-bye. Flush!',
  narration: ["The journey reaches the large intestine.","Pipo comes in to show what happens to leftovers.","The large intestine absorbs water from them.","As water is absorbed, the leftovers become firmer.","The remaining waste is getting ready to leave.","Pipo waves goodbye to what the body does not need.","The waste leaves the body. Flush!"],
}), Object.freeze({
  id: 'play',
  title: 'Energy to Play',
  text: 'Run, jump, hooray! Now Pipo is energy inside Raka. Thank you, little apple!',
  narration: ["Back in the orchard, Raka is ready to play.","He runs across the grass.","Raka jumps for joy!","Food gives the body energy for moving and playing.","Golden Pipo represents that energy.","Raka and Pipo jump together.","Hooray! Thank you, little apple!"],
}), closing]);
export const metadata = Object.freeze({ id: 'apple-journey', title: 'Exploring the Human Body',
  canvasLabel: 'Exploring the Human Body interactive 3D story', scenes });
