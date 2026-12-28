import { completeStoryMetadata } from '../../core/story-reading.js';

// "Aladdin and the Magic Lamp": notes in stories/aladdin/SCENES.md. One event per scene
// (user, 2026-12-24). The reading page (The Complete Story) closes it.
export const scenes = Object.freeze([Object.freeze({
  id: 'bazaar',
  title: 'The Busy Bazaar',
  text: 'Long ago, in a golden city by the desert, lived a cheerful boy named Aladdin. Every day he helped his mother sell colorful cloth at the busy bazaar.',
  narration: [
    "In a golden city by the desert, Aladdin hurries through the busy bazaar.",
    "He carries colorful cloth to his mother’s stall.",
    "Up go the rolls! They land on the counter beside his mother.",
    "Aladdin swirls a bright ribbon of silk for a shopper.",
    "The silk dances through the air toward her basket.",
    "It folds into the basket, and the shopper pays for the cloth.",
    "Aladdin and his mother smile and cheer together.",
  ],
}), Object.freeze({
  id: 'stone-door',
  title: 'The Stone Door',
  text: 'One day a magician took Aladdin far into the desert. He said some magic words, and a great stone door rumbled open! “Go inside,” he said, “and bring me the old lamp.”',
  narration: [
    "A magician leads Aladdin far into the desert.",
    "Aladdin follows him to a wall of tall red rocks.",
    "The magician raises his hands and says some magic words.",
    "Rumble! A great stone door slides open.",
    "The magician points to the cave. “Go inside,” he says.",
    "“Bring me the old lamp.” A picture of the lamp glows above him.",
    "Aladdin nods. Now he knows what to look for.",
  ],
}), Object.freeze({
  id: 'jewel-garden',
  title: 'The Jewel Garden',
  text: 'Inside was a secret garden where jewels grew on the trees! Red, blue and green, they sparkled all around him. And there, in a beam of light, stood a dusty old lamp.',
  narration: [
    "Aladdin tiptoes into a secret garden deep inside the cave.",
    "A tree lights up. Red jewels grow where leaves should be!",
    "Blue and green jewels sparkle on the trees nearby.",
    "Aladdin spots a beam of light and walks closer.",
    "In the light sits a dusty old lamp. He reaches for it.",
    "He lifts the old lamp to see it better.",
    "He holds the lamp carefully. This is what the magician sent him to find.",
  ],
}), Object.freeze({
  id: 'hello-genie',
  title: 'Hello, Genie!',
  text: 'The stone door slammed shut, and the cave went dark. Aladdin rubbed the dusty old lamp. Whoosh, out came a great big genie, smiling from ear to ear!',
  narration: [
    "Aladdin hurries with the old lamp in his hands.",
    "The stone door slams! The cave goes dark.",
    "Aladdin rubs the dust off the old lamp.",
    "The lamp hops onto the floor and begins to rattle.",
    "Whoosh! Smoke and sparks burst from the lamp.",
    "A great big genie rises from the smoke, smiling from ear to ear.",
    "The genie waves. Aladdin waves back!",
  ],
}), Object.freeze({
  id: 'big-feast',
  title: 'The Big Feast',
  text: 'That night, Aladdin and his mother had nothing left to eat. “Dinner is served!” sang the genie, and dish after dish danced onto the table. They ate and laughed until the stars came out.',
  narration: [
    "That evening, Aladdin and his mother have only an empty bowl.",
    "The genie rises out of the lamp. What will he do?",
    "“Dinner is served!” says the genie. Here comes the first dish!",
    "One dish after another dances through the air.",
    "The last plates land. Look at all the food!",
    "Aladdin and his mother take a bite and laugh together.",
    "The lanterns glow and the stars come out above the feast.",
  ],
}), Object.freeze({
  id: 'princess',
  title: 'Princess Badra',
  text: 'In the palace garden, Aladdin met Princess Badra. He gave her a jewel from the secret cave, and it sparkled like a star. They laughed and played all day, and soon they were best friends.',
  narration: [
    "Aladdin walks through the palace garden.",
    "He meets Princess Badra. She waves to welcome him.",
    "He bows and shows her a jewel from the secret cave.",
    "The jewel sparkles like a little star in his hand.",
    "It floats to Badra’s necklace, and flowers begin to open.",
    "They laugh and play among the petals.",
    "Aladdin and Badra wave. They are best friends now.",
  ],
}), Object.freeze({
  id: 'new-palace',
  title: 'A Palace in One Night',
  text: 'One starry night, Aladdin wished for a new home for his mother. The genie waved his arms, and a palace flew together piece by piece. When the sun came up, it sparkled like a crown on the hill!',
  narration: [
    "Under the stars, Aladdin walks up to his mother and the genie.",
    "“I wish for a new home for my mother,” Aladdin says.",
    "The genie waves his arms. The first pieces of a palace rise.",
    "Walls and towers fly together, one piece at a time.",
    "Up go the domes and flags. The palace is almost ready!",
    "The sun rises. The palace sparkles like a crown on the hill.",
    "Aladdin and his mother cheer for their new home.",
  ],
}), Object.freeze({
  id: 'lamp-gone',
  title: 'The Lamp Is Gone!',
  text: 'One night, Aladdin was busy painting a big picture of the genie. Behind his back, the magician tiptoed in and grabbed the magic lamp. When Aladdin turned around, the lamp was gone!',
  narration: [
    "One night, Aladdin paints a big picture of the genie.",
    "Behind him, the magician peeks out from the curtain.",
    "He tiptoes toward the lamp while Aladdin keeps painting.",
    "The magician reaches out and takes the magic lamp.",
    "He slips back to the curtain with the lamp in his hand.",
    "Aladdin finishes his picture, then turns toward the lamp.",
    "The cushion is empty. The lamp is gone!",
  ],
}), Object.freeze({
  id: 'sleepy-magician',
  title: 'The Sleepy Magician',
  text: 'The magician sat in his big chair, snoring like a bear. On tiptoe, Aladdin and Princess Badra crept up and took back the lamp. “Thank you, my friends!” whispered the genie.',
  narration: [
    "The magician snores in his big chair, with the lamp on his lap.",
    "Aladdin and Princess Badra tiptoe closer.",
    "The magician snorts. Is he waking up?",
    "They freeze, but he goes right on sleeping.",
    "Aladdin lifts the lamp from the magician’s lap and steps back.",
    "Aladdin rubs the lamp, and the genie comes out.",
    "“Thank you, my friends!” The genie tucks the sleeper under a blanket.",
  ],
}), Object.freeze({
  id: 'lantern-party',
  title: 'The Lantern Party',
  text: 'That evening, the whole city came to a party. Aladdin let his lantern go, and hundreds more floated up to the stars. And from that day on, Aladdin, his mother, the princess and the genie were the happiest of friends.',
  narration: [
    "That evening, the city gathers for a party by the water.",
    "Aladdin brings his lantern to his friends on the quay.",
    "The genie blows a tiny light into the lantern.",
    "Aladdin lifts the glowing lantern and lets it go.",
    "They look up as his lantern climbs into the night.",
    "Hundreds of lanterns follow it and shine like stars.",
    "Aladdin, his mother, Badra, and the genie celebrate together as friends.",
  ],
})]);

export const metadata = Object.freeze({
  id: 'aladdin',
  title: 'Aladdin and the Magic Lamp',
  canvasLabel: 'Aladdin and the Magic Lamp interactive 3D fairy tale',
  scenes: Object.freeze([...scenes, completeStoryMetadata]),
});
