import { completeStoryMetadata } from '../../core/story-reading.js';
// "Good Daily Habits": ten good habits in one day (notes in stories/good-habits/SCENES.md).
/** The closing page: the shared reading page, with a line about this story. */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Read about one good day with Kirana and Momo, and see Momo in AR.' });

export const scenes = Object.freeze([Object.freeze({
  id: 'good-morning',
  title: 'Good Morning, Momo!',
  text: 'In the morning, Kirana folds her blanket. Momo rolls himself up inside it! Oops, let\'s try again.',
  narration: ["Morning sunshine fills Kirana's room.","What's wriggling inside the blanket?","Momo pops out, all rolled up!","Oops! Momo spins free of the blanket.","Kirana and Momo try folding it together.","One fold, then another. The blanket is tidy!","A flower blooms. Good morning, Momo!"],
}), Object.freeze({
  id: 'breakfast',
  title: 'A Rainbow Breakfast',
  text: 'Momo hides from the broccoli. Kirana makes a rainbow of fruits and vegetables! One tiny bite, and crunch, it tastes good!',
  narration: ["Kirana offers Momo some broccoli.","Oh! Momo hides behind a basket.","He peeks out to see what Kirana is doing.","Kirana arranges fruits and vegetables.","Red, orange, yellow, green: a rainbow!","Momo comes closer to try a little bite.","Crunch! It tastes good. A flower blooms!"],
}), Object.freeze({
  id: 'brush',
  title: 'Brush, Brush, Brush',
  text: 'No, Momo, not your hair! Round and round go the brushes, until every tooth shines.',
  narration: ["Momo has a toothbrush. Is it for his hair?","Kirana comes into the bathroom.","She smiles: the brush is for teeth!","Momo hops over to brush with her.","They get toothpaste ready.","Round and round go their brushes.","After rinsing, their teeth shine!"],
}), Object.freeze({
  id: 'magic-words',
  title: 'The Magic Words',
  text: 'Oops, the bread rolls away! "Sorry," says Momo. "Please" and "thank you" are magic words too.',
  narration: ["Momo and Kirana walk by the bakery.","Oops! The bread rolls away.","I'm sorry, says Momo.","Kirana and the baker gather the fallen buns.","Together they put them in the bird crate.","Please, says Momo, asking for a fresh bun.","Thank you! Kind words make everyone smile."],
}), Object.freeze({
  id: 'my-turn',
  title: 'My Turn, Your Turn',
  text: 'Everyone wants to slide! One by one, they wait in line. Now it is Momo\'s turn, wheee!',
  narration: ["Everyone wants to use the slide at once!","Oh dear, they get stuck.","Kirana helps the friends make room.","They wait together in a line.","One by one, the friends take their turns.","Now it's Momo's turn. Wheee!","Everyone cheers, and a flower blooms!"],
}), Object.freeze({
  id: 'river',
  title: 'Clean Little River',
  text: 'Whoosh, the wind takes the wrapper! Momo catches it and drops it in the bin. The little fish say hooray.',
  narration: ["Momo finishes his sweet by the river.","Whoosh! The wind carries the wrapper away.","Momo follows it along the safe side of the fence.","He reaches for it near the fence.","Momo catches the wrapper. Kirana opens the bin.","The wrapper goes into the bin.","The little fish cheer for their clean river!"],
}), Object.freeze({
  id: 'wash',
  title: 'Bubble Hands',
  text: 'Muddy, muddy hands! Rub the soap between your fingers, then rinse. Now we are ready to eat.',
  narration: ["Momo digs for carrots in the garden.","Oh! His hands are muddy.","Kirana points to the tap before snack time.","Momo wets his hands with water.","Soap makes bubbles as he rubs between his fingers.","He rinses the soap away.","Clean hands! Now Momo is ready to eat."],
}), Object.freeze({
  id: 'share',
  title: 'A Slice for Everyone',
  text: 'One big cake, so many friends. Momo cuts it so everyone gets a slice, and it tastes even better.',
  narration: ["Momo has a big cake at the picnic.","Kirana and their friends gather around.","One friend finds an empty box.","Momo thinks about all his friends.","He cuts the cake into slices.","One slice for each friend, and some for the ants!","They eat together. Sharing tastes even better!"],
}), Object.freeze({
  id: 'tidy',
  title: 'Toys Go Home',
  text: 'Blocks in the box, bears on the shelf. Choo-choo! Every toy has a home.',
  narration: ["Toys are scattered all over the playroom.","Oops! Momo trips over a block.","Kirana shows Momo where the toys belong.","The balls go back into their basket.","The teddy bears hop up onto the shelf.","Momo loads the blocks onto the little train.","Choo-choo! The blocks ride home to their box."],
}), Object.freeze({
  id: 'good-night',
  title: 'Good Night, Momo',
  text: 'One more page, one big yawn. Snug in his blanket, sleepy Momo glows softly. Good night, see you tomorrow!',
  narration: ["It's bedtime for Momo and Kirana.","Kirana opens their book for one more page.","Pictures from their day float up.","They remember the fun they had together.","The story is almost done.","Momo gives one big sleepy yawn.","Snug in his blanket, Momo glows softly. Good night!"],
}), closing]);
export const metadata = Object.freeze({ id: 'good-habits', title: 'Good Daily Habits',
  canvasLabel: 'Good Daily Habits interactive 3D story', scenes });
