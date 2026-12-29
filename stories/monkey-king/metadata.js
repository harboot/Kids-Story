
import { completeStoryMetadata } from '../../core/story-reading.js';

// "The Monkey King: Sun Wukong" (Kera Sakti): notes in stories/monkey-king/SCENES.md. Ten scenes and a reading page.
const scenes = Object.freeze([Object.freeze({
  id: 'stone',
  title: 'Born from a Stone',
  text: 'High on Flower Fruit Mountain sat a magic stone. One sunny morning it cracked open, and out jumped a little stone monkey!',
  narration: Object.freeze([
    "High on Flower Fruit Mountain, a magic stone greets the morning sun.",
    "Little by little, the stone begins to glow.",
    "Golden cracks spread across the stone.",
    "The stone opens. A little monkey peeks out!",
    "He stretches, and his eyes flash gold.",
    "The little monkey leaps down into the meadow.",
    "The mountain monkeys come out to meet him. His name is Sun Wukong.",
  ]),
}), Object.freeze({
  id: 'cave',
  title: 'King of the Monkeys',
  text: 'The monkey leaped through the big waterfall and found a cave behind it. All the happy monkeys made him their king!',
  narration: Object.freeze([
    "Water pours over the mouth of a hidden cave.",
    "Wukong leaps through the waterfall and lands on a stone bridge.",
    "He looks around in wonder. There’s a whole cave behind the falls!",
    "Wukong turns back and calls to the other monkeys.",
    "One by one, the monkeys follow him into the cave.",
    "Wukong walks over and hops onto the stone throne.",
    "They crown him with flowers. The monkeys have a king!",
  ]),
}), Object.freeze({
  id: 'temple',
  title: 'Learning Magic',
  text: 'The Monkey King climbed to a mountain temple to learn from wise Master Subodhi. He learned to change shape, jump very high and fly on a magic cloud.',
  narration: Object.freeze([
    "Wukong climbs the steps to a temple high in the mountains.",
    "At the top, he steps into the temple courtyard.",
    "Wukong bows to wise Master Subodhi.",
    "He practices his moves while the master watches.",
    "Wukong learns to change shape. Look, he’s a bird!",
    "Back in his own shape, he leaps high into the air.",
    "He hops onto a magic cloud and flies over the courtyard.",
  ]),
}), Object.freeze({
  id: 'palace',
  title: 'The Golden Staff',
  text: 'Wukong dived down to the Dragon King\u2019s palace under the sea. There he found a magic golden staff that could grow as tall as a tower or as tiny as a needle.',
  narration: Object.freeze([
    "Wukong dives deep into the sea, past trails of bubbles.",
    "The Dragon King welcomes him to his palace.",
    "A guard offers a sword, but Wukong shakes his head.",
    "Another guard brings a weapon. It won’t do either.",
    "A pillar glows gold, as tall as a tower.",
    "The pillar shrinks. Wukong twirls it like a staff.",
    "His magic staff shrinks as small as a needle, then grows again.",
  ]),
}), Object.freeze({
  id: 'heaven',
  title: 'Trouble in Heaven',
  text: 'In the palace above the clouds, Wukong ate the magic peaches and made a big mess. He turned into many monkeys, and nobody could catch him!',
  narration: Object.freeze([
    "Wukong rides his cloud into the palace above the sky.",
    "He hops down into the garden and reaches for a magic peach.",
    "He munches happily, leaving a mess behind.",
    "The Jade Emperor’s soldiers hurry into the garden.",
    "Wukong blows on a hair. Suddenly there are five monkeys!",
    "Two soldiers chase the same monkey and bump into each other.",
    "The Jade Emperor holds his forehead. Nobody can catch Wukong!",
  ]),
}), Object.freeze({
  id: 'mountain',
  title: 'Under the Mountain',
  text: 'Wukong was too naughty, so he was trapped under the Five Elements Mountain. He waited there for five hundred years, through many springs and winters.',
  narration: Object.freeze([
    "Wukong is still showing off his kung fu.",
    "A giant golden hand appears in the clouds.",
    "It becomes the Five Elements Mountain, and Wukong is trapped underneath.",
    "Only his head and one arm peek out. Wukong has to wait.",
    "Spring flowers bloom, and summer butterflies fill the valley.",
    "Autumn leaves fall. Then the valley turns white with snow.",
    "Spring returns, and a golden pheasant brings Wukong a peach.",
  ]),
}), Object.freeze({
  id: 'freed',
  title: 'A New Friend',
  text: 'One day a kind monk named Tang Sanzang came by. He set Wukong free, and Wukong promised to protect him on his long journey.',
  narration: Object.freeze([
    "A kind monk named Tang Sanzang rides along the valley path.",
    "His white horse carries him across the wooden bridge.",
    "Wukong waves and calls from under the mountain.",
    "Tang hears him and puts his palms together in prayer.",
    "The golden seal floats down and fades into sparks.",
    "The rock slides back. Wukong leaps out at last!",
    "Wukong bows and promises to protect Tang on his journey.",
  ]),
}), Object.freeze({
  id: 'west',
  title: 'Journey to the West',
  text: 'On the way they met hungry Zhu Bajie and strong Sha Wujing. Together the four friends set off on their great journey to the West!',
  narration: Object.freeze([
    "At the village market, hungry Zhu Bajie gobbles up the buns.",
    "Bajie yawns just as Tang and Wukong arrive.",
    "Bajie is happy to join them on their journey.",
    "They cross the stone bridge together.",
    "Strong Sha Wujing wades out of the river to meet them.",
    "Sha lifts the luggage, and Wukong hops onto his magic cloud.",
    "The four friends set out on their great journey to the West.",
  ]),
}), Object.freeze({
  id: 'trickster',
  title: 'The White Bone Trickster',
  text: 'A sly trickster came in disguise. But Wukong\u2019s golden eyes saw the truth, and he chased it away to keep his friends safe.',
  narration: [
    "The four friends follow a road through the autumn mountains.",
    "An old woman offers peaches, and hungry Bajie lights up.",
    "Wukong leaps between the woman and his friends.",
    "His golden eyes shine. He can see through the disguise!",
    "The trickster appears, and the peaches turn into frogs!",
    "Wukong spins his staff. The trickster whirls away behind a rock.",
    "His friends cheer. Wukong has kept them safe.",
  ],
}), Object.freeze({
  id: 'scrolls',
  title: 'The Sacred Scrolls',
  text: 'After a long, long journey, the four friends reached the West. Wukong had learned to be brave and kind.',
  narration: [
    "After a long journey, the four friends reach the golden temple in the West.",
    "The friends bow to the keeper, who opens a chest.",
    "Three sacred scrolls float out of the chest and glide toward the friends.",
    "They cheer, and a golden cloud starts to form beneath them.",
    "Wukong hops onto his own cloud, and the whole party rises.",
    "They glide over the temple courtyard and turn toward home.",
    "The mischievous Stone Monkey has learned to be brave and kind.",
  ],
}), completeStoryMetadata]);

export const metadata = Object.freeze({
  id: 'monkey-king',
  title: 'The Monkey King: Sun Wukong',
  canvasLabel: 'The Monkey King: Sun Wukong interactive 3D legend',
  scenes,
});
