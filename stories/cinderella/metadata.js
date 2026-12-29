import { completeStoryMetadata } from '../../core/story-reading.js';

// "Cinderella", after Charles Perrault's tale (notes in stories/cinderella/SCENES.md).
// Cinderella is in every scene. Scenes are added here as they are built.
export const scenes = Object.freeze([Object.freeze({
  id: 'hearth',
  title: 'The Girl by the Fire',
  text: 'Cinderella swept and scrubbed from morning till night. “Faster, Cinderella!” called her two stepsisters. But she always had a smile, and a little bread to share with the mice.',
  narration: [
    "Cinderella sweeps the kitchen beside the fire.",
    "She kneels to scrub the floor. Then the bells ring.",
    "Her stepsisters hurry into the kitchen.",
    "“Faster, Cinderella!” They toss a gown onto the laundry.",
    "Cinderella curtsies, then carries a little bread to the rug.",
    "Little mice come out to meet her.",
    "She smiles and shares her bread with them.",
  ],
}), Object.freeze({
  id: 'invitation',
  title: 'The Royal Invitation',
  text: 'A royal messenger rode up with an invitation to the prince’s ball. “May I come too?” asked Cinderella, but her stepmother shook her head.',
  narration: [
    "A royal messenger rides up to the house.",
    "He stops and blows his trumpet. A message from the palace!",
    "The family comes out. The prince has invited them to a ball.",
    "The messenger sends the invitation to the stepmother. The sisters clap for joy.",
    "Cinderella steps closer. “May I come too?”",
    "Her stepmother holds the invitation and shakes her head.",
    "Cinderella lowers her head and steps away.",
  ],
}), Object.freeze({
  id: 'goodbye',
  title: 'Left Behind',
  text: 'From her little room, Cinderella saw the coach in front of the house, ready to leave for the ball. She waved kindly, though her heart was heavy. The mice brought her a ribbon, and the first star began to shine.',
  narration: Object.freeze([
    "The coach is waiting below Cinderella’s window.",
    "Her family calls goodbye from the coach.",
    "Cinderella waves back, though her heart is heavy.",
    "She turns from the window and walks back into her room.",
    "Here come the mice! One of them has a ribbon.",
    "The mice give Cinderella the ribbon. She wears it on her wrist.",
    "Look! The first star is shining over the palace.",
  ]),
}), Object.freeze({
  id: 'godmother',
  title: 'The Fairy Godmother',
  text: 'In the pumpkin garden, a kind old lady appeared in a shower of stars. “You shall go to the ball, my dear!” said her fairy godmother. She waved her wand, and a pumpkin became a golden coach, and two mice became fine horses!',
  narration: Object.freeze([
    "Cinderella kneels among the pumpkins, feeling sad.",
    "A kind old lady floats down in a shower of stars.",
    "“You shall go to the ball, my dear!” says her fairy godmother.",
    "The fairy godmother waves her wand. Stars fly toward a pumpkin.",
    "The pumpkin grows into a golden coach!",
    "Two mice hurry to the coach and turn into horses.",
    "Cinderella jumps for joy. Now she can go to the ball!",
  ]),
}), Object.freeze({
  id: 'gown',
  title: 'The Glass Slippers',
  text: 'By the moonlit pond, the wand swished once more. Round and round went Cinderella, and her old dress became a gown of silver and gold, with two slippers made of glass! “But be home before midnight,” said her godmother, “for then the magic ends.”',
  narration: Object.freeze([
    "Cinderella and her fairy godmother stand by the moonlit pond.",
    "With a swish of the wand, tiny stars begin to swirl.",
    "Round and round goes Cinderella in a whirl of stars.",
    "Look! Her old dress has become a gown of silver and gold.",
    "Two glass slippers appear, sparkling in the moonlight.",
    "The slippers fly down and fit her feet perfectly.",
    "“Be home before midnight, when the magic ends,” says the fairy godmother.",
  ]),
}), Object.freeze({
  id: 'ball',
  title: 'The Royal Ball',
  text: 'Everyone at the palace fell silent when Cinderella came down the stairs. “May I have this dance?” asked the prince, and he danced with nobody else all evening. Not even her stepsisters knew who she was!',
  narration: Object.freeze([
    "At the top of the palace stairs, Cinderella takes a deep breath.",
    "The hall falls silent as she comes down the stairs.",
    "The prince bows. “May I have this dance?”",
    "Cinderella curtsies and takes the prince’s hand.",
    "They turn and glide across the floor together.",
    "Her stepsisters look at each other. Who could she be?",
    "The prince dances with Cinderella all evening.",
  ]),
}), Object.freeze({
  id: 'midnight',
  title: 'Midnight!',
  text: '“It is midnight, the magic is ending!” cried Cinderella, and she ran out of the palace. One glass slipper slipped off on the stairs, but there was no time to go back. The prince found only the little shoe, shining on a step.',
  narration: Object.freeze([
    "The clock strikes midnight. The magic is ending!",
    "Cinderella rushes out of the palace.",
    "She hurries down the palace stairs.",
    "Oh! One glass slipper slips off and lands on a step.",
    "She looks back. There’s no time to fetch it!",
    "The prince follows, but finds only a little shoe.",
    "He picks up the glass slipper. It still shines.",
  ]),
}), Object.freeze({
  id: 'pumpkin',
  title: 'Only a Pumpkin',
  text: 'On the forest road, the golden coach turned back into a pumpkin, the horses into mice, and the gown into her old dress. Only the little glass slipper still shone. Cinderella held it close and walked home with a smile, for it had been the loveliest night of her life.',
  narration: Object.freeze([
    "The golden coach races along the dark forest road.",
    "The horses slow down as the magic begins to fade.",
    "The coach shrinks into a pumpkin, and the horses turn back into mice.",
    "Cinderella lands softly. She’s wearing her old dress again.",
    "One glass slipper still shines. Cinderella picks it up.",
    "She holds it close and walks toward home.",
    "Cinderella smiles. What a lovely night it was!",
  ]),
}), Object.freeze({
  id: 'slipper',
  title: 'The Slipper Fits',
  text: 'The prince went from house to house with the glass slipper. It was too short for Prunella and too tight for Marigold, but it fitted Cinderella perfectly! Then she smiled and took the other slipper out of her pocket.',
}), Object.freeze({
  id: 'wedding',
  title: 'Happily Ever After',
  text: 'There were bells, cake and roses at the royal wedding. The stepmother and her daughters said sorry, and Cinderella forgave them with a warm smile. Her fairy godmother filled the garden with stars, and they all lived happily ever after!',
})]);
export const metadata = Object.freeze({ id: 'cinderella', title: 'Cinderella',
  canvasLabel: 'Cinderella interactive 3D fairy tale', scenes: Object.freeze([...scenes, completeStoryMetadata]) });
