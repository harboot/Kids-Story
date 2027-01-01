import { completeStoryMetadata } from '../../core/story-reading.js';

// Scenes are added one by one as they are built (notes: stories/rapunzel/SCENES.md).
const scenes = Object.freeze([Object.freeze({
  id: 'garden',
  title: 'The Witch’s Garden',
  text: 'A man climbed into a witch’s garden to pick rapunzel leaves for his wife. The witch caught him! She let him go, but one day she took their baby girl to raise.',
  narration: Object.freeze([
    'In the witch’s garden grew fresh rapunzel leaves.',
    '“I wish I had some of those leaves,” said Mother.',
    'So Father walked to the garden. Up and over the wall!',
    'He picked a big bunch of green leaves.',
    'Suddenly… who is that?',
    'It was the witch! She folded her arms and frowned.',
    '“I am sorry,” said Father, and he bowed.',
    '“Take the leaves and go home,” said the witch.',
    'Soon Mother and Father had a baby girl.',
    'But one day, the witch took her away to raise.',
  ]),
}), Object.freeze({
  id: 'tower',
  title: 'The Tall Tower',
  text: 'Rapunzel grew up with long golden hair. The witch kept her in a tall tower with no door and no stairs. “Rapunzel, Rapunzel, let down your hair!”',
  narration: Object.freeze([
    'Deep in the woods stood a very tall tower.',
    'It had no door and no stairs, only one high window.',
    'Up there lived Rapunzel, with her long golden hair.',
    'Every morning she sang, and the birds came to listen.',
    'The witch came too, with bread and apples.',
    '“Rapunzel, Rapunzel, let down your hair!”',
    'Whoosh! Down tumbled the long golden braid.',
    'The witch held on tight.',
    'Up she climbed, higher and higher.',
    '“You must never leave this tower,” said the witch.',
    'But Rapunzel watched the birds fly free, and she dreamed.',
  ]),
}), Object.freeze({
  id: 'song',
  title: 'A Song in the Woods',
  text: 'One day a prince rode through the forest. He heard a beautiful song and followed it.',
  narration: Object.freeze(['A prince rode through the green forest.', 'Clip, clop, over the old stone bridge.', 'Then he stopped. What was that sound?', 'Sweet notes came floating through the trees.', 'Even his horse pricked up its ears.', 'The prince looked up, over the treetops.', 'The song came from a tall tower, far away.', 'He smiled. He had never heard a song so sweet.', 'He turned his horse toward the music.', 'And off he rode to find the singer.']),
}), Object.freeze({
  id: 'climb',
  title: 'The Prince Climbs',
  text: 'When the witch had gone, the prince called, “Rapunzel, Rapunzel, let down your hair!” And up he climbed.',
  narration: Object.freeze(['That evening, the witch went home through the trees.', 'Up in the tower, the golden braid went back inside.', 'But someone had seen it all. It was the prince!', 'He waited until the woods were quiet.', 'Then he tiptoed to the foot of the tower.', '“Rapunzel, Rapunzel, let down your hair!”', 'Rapunzel looked out. Whose voice was that?', 'Down, down came the long golden braid.', 'The prince took hold with both hands.', 'Hand over hand, up and up he went.', 'At the window, two surprised faces met.']),
}), Object.freeze({
  id: 'friend',
  title: 'A Friend in the Tower',
  text: 'Rapunzel was surprised, but the prince was kind. Each evening he brought silk thread, and she wove a ladder to climb down.',
  narration: Object.freeze(['The prince climbed in through the window.', 'Oh! Rapunzel had only ever met the witch.', '“Please do not be afraid,” he said kindly.', 'Soon she smiled, and they talked and talked.', '“I wish I could see the world,” she said.', 'So the prince brought her some silk thread.', '“I can weave a ladder!” said Rapunzel.', 'Over and under, she wove the soft silk.', 'Night after night, the moon looked in.', 'And rung by rung, the ladder grew.', 'Soon it would reach all the way down.']),
}), Object.freeze({
  id: 'snip',
  title: 'The Witch Finds Out',
  text: '“The prince climbs faster than you,” Rapunzel said by mistake. The witch frowned and cut off her long hair. Then she sent Rapunzel far away.',
  narration: Object.freeze(['One sunny day, the witch climbed up again.', 'She set down her basket, just as always.', '“The prince climbs faster than you!” said Rapunzel.', 'Oops! She had not meant to say that.', '“A prince?” said the witch, and she frowned.', 'Then she saw the ladder of silk.', 'Snip! She cut off the long golden braid.', 'Down it fell, all soft and heavy.', 'Rapunzel touched her short hair and felt sad.', '“You must go far, far away,” said the witch.', 'Rapunzel took one last look at her little room.']),
}), Object.freeze({
  id: 'away',
  title: 'Far, Far Away',
  text: 'Far away, Rapunzel made a little home. She missed the prince, but she was brave, and every evening she sang.',
  narration: Object.freeze(['Rapunzel walked and walked, far, far away.', 'Her hair was short, and she was all alone.', 'Then she came to a quiet green valley.', '“I will make my home here,” she said.', 'She gathered stones, and she gathered wood.', 'Tap, tap, tap! Up went the walls.', 'Then came the roof, the door and a window.', 'It was small, but it was all her own.', 'A little sparrow flew down to her hand.', 'She missed the prince, but she was brave.', 'So every evening, Rapunzel sang her song.', 'And the song drifted far over the hills.']),
}), Object.freeze({
  id: 'fall',
  title: 'The Prince Falls',
  text: 'The prince climbed up, but the witch was waiting. “Rapunzel is gone!” He fell into the thorny bushes and could not see, and he wandered sadly away.',
  narration: Object.freeze(['One windy night, the prince came back.', '“Rapunzel, Rapunzel, let down your hair!”', 'Down came the long golden braid.', 'Up and up he climbed, hand over hand.', 'But it was not Rapunzel at the window!', '“Rapunzel is gone!” said the witch.', 'Gone? The prince could not believe it.', 'He slid down, and he had to let go.', 'Plop! He landed in a thorny rose bush.', 'Now the prince could not see at all.', 'He found a branch to feel his way.', 'And he wandered sadly off into the night.']),
}), Object.freeze({
  id: 'found',
  title: 'Found by a Song',
  text: 'At last he heard the song again. Rapunzel’s happy tears fell on his eyes, and he could see! Then they rode away together.',
  narration: Object.freeze(['The prince walked on and on, unable to see.', 'He felt the warm sun on his face.', 'Then, across the valley, someone was singing.', 'He knew that song. He knew that voice!', 'Rapunzel looked up. “My prince!”', 'She ran to him as fast as she could.', 'And she hugged him very, very tight.', 'Two happy tears fell on his eyes.', 'He blinked, and he could see again!', 'The first thing he saw was her smile.', 'Then his horse came trotting up.', 'And off they rode together.']),
}), Object.freeze({
  id: 'home',
  title: 'Home at Last',
  text: 'Rapunzel found her mother and father again. They hugged her tight, and that night the whole garden shone with lanterns.',
  narration: Object.freeze(['Rapunzel and the prince rode up the lane.', '“There it is!” she cried. “That is my home!”', 'At the door, Mother and Father looked up.', 'Could it be? Could it really be her?', 'Rapunzel jumped down, and everyone ran!', 'They hugged her, and they did not let go.', '“Our girl,” said Mother. “Our own dear girl.”', 'The prince bowed. “Welcome!” said Father.', 'At night, the lanterns lit up one by one.', 'There was cake, with cherries on top.', 'Rapunzel and the prince danced and danced.', 'And at last, everyone was home.']),
}), completeStoryMetadata]);

export const metadata = Object.freeze({
  id: 'rapunzel',
  title: 'Rapunzel',
  canvasLabel: 'Rapunzel interactive 3D fairy tale',
  scenes,
});
