import { completeStoryMetadata } from '../../core/story-reading.js';

// Scenes are added one by one as they are built (notes: stories/ugly-duckling/SCENES.md).
const scenes = Object.freeze([Object.freeze({
  id: 'hatch',
  title: 'The Big Egg',
  text: 'Mother Duck’s eggs hatched one by one. The last egg was big. Out came a duckling who was grey and different.',
    narration: [
      "Mother Duck warms her eggs in the nest.",
      "Crack! One by one, the little yellow ducklings pop out.",
      "One egg is still closed. It’s much bigger than the others.",
      "The big egg rocks and cracks. A grey duckling tumbles out!",
      "He blinks, peeps, and steps out of the nest.",
      "The yellow ducklings tilt their heads. “He looks different!”",
      "Mother Duck opens her wings. “Come here, little one.”",
    ],
}), Object.freeze({
  id: 'swim',
  title: 'The Best Swimmer',
  text: 'Mother Duck took her ducklings to the water. Splash! The grey one swam better than them all.',
    narration: [
      "“Follow me!” Mother Duck leads her family to the water.",
      "Plop, plop! The yellow ducklings jump in after her.",
      "The grey duckling pauses at the bank. Will he jump too?",
      "Splash! The grey duckling leaps and bobs back up.",
      "He paddles past the others, leaving a trail in the water.",
      "Look how far he swims! The other ducklings watch him go round.",
      "Mother Duck spreads her wings. The grey duckling is a wonderful swimmer.",
    ],
}), Object.freeze({
  id: 'yard',
  title: 'The Farmyard',
  text: 'In the farmyard, everyone laughed at the grey duckling. “He is so big and ugly!” they said. The duckling felt very sad.',
  narration: [
    "Mother Duck leads the family into the farmyard.",
    "The grey duckling waddles behind them. Oh! He stumbles.",
    "The farm birds laugh. “Look at that big grey duckling!”",
    "The yellow ducklings giggle, then hurry away to the pond.",
    "They splash together. The grey duckling stays behind.",
    "He lowers his head. He feels terribly sad.",
    "Mother Duck comes back and opens her wings for him.",
  ],
}), Object.freeze({
  id: 'marsh',
  title: 'Running Away',
  text: 'The duckling ran away to a big marsh. The wild ducks flew off without him. He was all alone.',
  narration: [
    "The grey duckling slips through the old fence and runs away.",
    "He crosses the wide marsh between the tall reeds.",
    "Three wild ducks glide past. The little duckling looks up.",
    "“May I come with you?” He flaps his wings hopefully.",
    "The wild ducks take flight and leave him behind.",
    "He hops onto a fallen log and lowers his head.",
    "The sun goes down. The grey duckling is all alone.",
  ],
}), Object.freeze({
  id: 'cottage',
  title: 'The Old Cottage',
  text: 'He found a little cottage. The hen asked, “Can you lay eggs?” The cat asked, “Can you purr?” He could not, so he went back to the water.',
  narration: [
    "He finds a little cottage and slips inside to get out of the rain.",
    "An old woman looks up from her knitting and beckons him closer.",
    "“Can you lay eggs?” asks the hen. Look, she has laid one!",
    "The cat arches her back. “Can you purr like me?”",
    "He shakes his head and waddles over to the window.",
    "He gazes through the rain and dreams of swimming again.",
    "He goes back to the door. It is time to return to the water.",
  ],
}), Object.freeze({
  id: 'swans',
  title: 'The Swans Fly South',
  text: 'One evening he saw beautiful white birds flying south. They were swans! The duckling wished he could be like them.',
  narration: [
    "At dusk, the grey duckling swims alone among the falling leaves.",
    "He hears a call and looks up. What is coming across the lake?",
    "A flock of white birds comes into view. They are swans!",
    "Their great wings beat as they fly low over the lake.",
    "He watches the swans head south into the evening sky.",
    "He stretches his neck and flaps his little wings after them.",
    "“I wish I could be like those beautiful swans,” he thinks.",
  ],
}), Object.freeze({
  id: 'winter',
  title: 'Winter',
  text: 'Winter came and the pond froze. The duckling was cold and tired. A kind farmer wrapped him up and carried him home to the warm fire.',
  narration: [
    "Winter has come. The pond is frozen, and the duckling shivers.",
    "A farmer and his child walk along the snowy shore.",
    "The child points. The farmer kneels beside the tired duckling.",
    "The farmer gently wraps him in a warm red scarf.",
    "He lifts the duckling and holds him close.",
    "They carry him home through the snow.",
    "The farmer’s cottage is just ahead, with a warm fire waiting.",
  ],
}), Object.freeze({
  id: 'spring',
  title: 'Spring Wings',
  text: 'At last spring came. The duckling spread his wings, and they were big and strong. He flew over the apple trees to a lovely lake.',
  narration: [
    "Spring sunshine reaches the barn. The duckling steps outside.",
    "He opens his wings. They have grown big and strong.",
    "He runs, beats his wings, and lifts off the ground.",
    "Higher and higher he climbs above the blossoming apple trees.",
    "His strong wings carry him over the orchard.",
    "A lovely lake comes into view. Swans are swimming below.",
    "He glides down and lands on a grassy hill beside the lake.",
  ],
}), Object.freeze({
  id: 'reflection',
  title: 'A Beautiful Swan',
  text: 'He saw himself in the water. He was not an ugly duckling at all. He was a beautiful swan, and he was happy at last!',
}), Object.freeze({
  id: 'home',
  title: 'Home with the Swans',
  text: 'The swans swam around him. “Come with us,” they said. At last, he had found his family.',
}), completeStoryMetadata]);

export const metadata = Object.freeze({
  id: 'ugly-duckling',
  title: 'The Ugly Duckling',
  canvasLabel: 'The Ugly Duckling interactive 3D fairy tale',
  scenes,
});
