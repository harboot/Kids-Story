import { completeStoryMetadata } from '../../core/story-reading.js';

export const closing=Object.freeze({...completeStoryMetadata,text:'Read the complete fairy tale of Snow White and discover the story behind it.'});

export const scenes = Object.freeze([Object.freeze({
  id: 'royal-garden',
  title: 'The Princess of the Kingdom',
  text: 'Snow White lived in a beautiful castle and loved its royal garden. Every morning she greeted the birds and rabbits, who were happy to see their kind friend.',
  narration: [
    "Snow White lived in the castle on the hill.",
    "Every morning she took her favorite path through the garden.",
    "“Good morning, little bluebird!”",
    "A golden bird fluttered up to say hello, too.",
    "“And how are you, little bunny?”",
    "Hop, hop! The brown rabbit wanted a turn.",
    "How happy they were to see their kind friend!",
  ],
}), Object.freeze({
  id: 'magic-mirror',
  title: 'The Magic Mirror',
  text: 'The Queen asked her magic mirror who was the fairest in the land. When the mirror showed Snow White, the Queen grew jealous of the kind young princess.',
  narration: [
    "“Magic mirror, wake up!” called the Queen.",
    "“Who is the fairest in all the land?”",
    "Stars spun around a face in the glass.",
    "“Well?” The Queen waited for her name.",
    "There in the mirror was Snow White!",
    "“Snow White?” The Queen drew back in surprise.",
    "How jealous she was of the kind young princess!",
  ],
}), Object.freeze({
  id: 'huntsman',
  title: 'The Huntsman',
  text: 'The jealous Queen sent a huntsman to take Snow White deep into the forest. But he felt sorry for the princess and told her to run away to safety. Snow White thanked him and followed the woodland path.',
  narration: [
    "The jealous Queen sent a huntsman to lead Snow White away.",
    "Deeper and deeper they went into the woods.",
    "Snow White stopped. “Where are we going?”",
    "The huntsman saw how scared she was. His heart softened.",
    "“Run down this path! You’ll be safe there.”",
    "“Thank you!” Snow White bowed and waved.",
    "Away she went, following the winding path.",
  ],
}), Object.freeze({
  id: 'little-cottage',
  title: 'The Little Cottage',
  text: 'As evening came, Snow White wandered through the forest and found a little cottage. Inside were seven tiny chairs and seven little beds. She tidied the rooms and rested, grateful to have found shelter.',
  narration: [
    "At dusk, Snow White spotted a cottage among the trees.",
    "“Is anyone home?” The little door swung open.",
    "She stepped inside and looked around.",
    "Seven tiny chairs stood around the table.",
    "And over here… seven little beds!",
    "“I can help.” She swept the dusty floor.",
    "At last she could catch her breath. How good to be safe!",
  ],
}), Object.freeze({
  id: 'seven-dwarfs',
  title: 'The Seven Dwarfs',
  text: 'The little cottage belonged to seven dwarfs who worked together in a beautiful crystal mine. They dug, sorted sparkling gems, and filled their mining cart. When the workday ended, they prepared to go home, unaware of the surprise awaiting them.',
  narration: [
    "The cottage belonged to seven dwarfs who worked in a crystal mine.",
    "Clink, clink! Oak dug for bright blue crystals.",
    "Flint tapped the rock while Moss dug beside him.",
    "“A shiny one!” Berry and Pebble sorted the gems.",
    "Down the tracks rolled a cart full of crystals.",
    "Spark raised his lantern. “Time to go home!”",
    "Off they went. What a surprise awaited them!",
  ],
}), Object.freeze({
  id: 'cottage-dinner',
  title: 'Dinner at the Cottage',
  text: 'The seven dwarfs welcomed Snow White into their home. They shared a warm supper of soup and bread, and soon the little cottage was filled with laughter and dancing. Snow White was happy to have seven new friends.',
  narration: [
    "“Welcome, Snow White!” Seven little friends waved hello.",
    "“Come and share our supper!” They settled around the table.",
    "Up went the spoons. The soup was still steaming!",
    "“And there’s warm bread for you, too!”",
    "Moss and Berry began to dance. What fun!",
    "Snow White joined in, laughing as she danced.",
    "How happy she was to have seven new friends!",
  ],
}), Object.freeze({
  id: 'secret-workshop',
  title: "The Queen's Secret Workshop",
  text: 'The jealous Queen went to her secret workshop and used her magic to enchant a red apple. She disguised herself as an elderly traveller and placed the apple in a basket. Its spell would send Snow White into a deep sleep.',
  narration: [
    "In her secret workshop, the Queen had a plan.",
    "She cast a spell over a bright red apple.",
    "Up it floated, sparkling like a star!",
    "A silver mist curled around the Queen.",
    "Now she looked like an old traveller.",
    "With a wave, she sent the apple into her basket.",
    "Just one bite would put Snow White to sleep.",
  ],
}), Object.freeze({
  id: 'enchanted-apple',
  title: 'The Enchanted Apple',
  text: 'An elderly traveller came to the cottage garden and offered Snow White a red apple. After one bite, the magic spell made her sleepy, and she gently lay down. The traveller left while the woodland animals stayed nearby.',
  narration: [
    "The Queen came to the cottage garden in disguise.",
    "“A lovely red apple for you!” said the traveller.",
    "“For me? Thank you!” Snow White took the apple.",
    "She took one bite. Oh, how sleepy she felt!",
    "Gently, she lay down on the quilt.",
    "The traveller slipped away along the path.",
    "A rabbit and a little bird stayed close to Snow White.",
  ],
}), Object.freeze({
  id: 'sleeping-princess',
  title: 'The Sleeping Princess',
  text: 'The seven dwarfs found Snow White sleeping under the spell. They made a beautiful glass resting place and watched over their dear friend. One day, a prince came through the forest and offered to help her.',
}), Object.freeze({
  id: 'happily-ever-after',
  title: 'Happily Ever After',
  text: 'The prince helped bring Snow White to the royal garden, where the magic spell finally faded. She opened her eyes and thanked her seven dear friends. Together they celebrated with flowers and dancing, living happily ever after.',
}), closing]);
export const metadata = Object.freeze({ id: 'snow-white', title: 'Snow White and the Seven Dwarfs',
  canvasLabel: 'Snow White and the Seven Dwarfs interactive 3D fairy tale', scenes });
