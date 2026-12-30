import { completeStoryMetadata } from '../../core/story-reading.js';
// "Leonardo da Vinci: Painter and Inventor": the life of a curious man who looked closely
// at everything (notes in stories/leonardo/SCENES.md). Rico, a made-up little green lizard,
// is in every scene.
/** The closing page: the shared reading page, with a line that fits a true story. */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Read the whole story of Leonardo da Vinci and discover true facts about him.' });

export const scenes = Object.freeze([Object.freeze({
  id: 'hills',
  title: 'The Boy in the Hills',
  text: 'In the village of Vinci, little Leonardo looks at everything. How does a bird stay up in the sky?',
  narration: ["Long ago, young Leonardo lived near the village of Vinci.","He loved to look closely at the world around him.","A bird circles above the hills, and Leonardo runs to see it.","He points up and watches its wings.","How does a bird stay up in the sky?","Leonardo spreads his arms, then draws the bird.","He keeps looking and wondering."],
}), Object.freeze({
  id: 'shield',
  title: 'The Monster Shield',
  text: 'Leonardo paints a monster on a round shield. It looks so real that Father jumps. Boo!',
  narration: ["A story tells of young Leonardo and a round shield.","Leonardo paints a monster on the shield.","His father comes into the room.","The painted monster looks so real!","Father jumps in surprise when he sees it.","Then father and son laugh together.","Leonardo looks at his finished painting."],
}), Object.freeze({
  id: 'angel',
  title: 'The Angel',
  text: 'Leonardo learns in a busy workshop. He paints one little angel, so softly that everyone stops to look.',
  narration: ["In Florence, Leonardo learned in Verrocchio's busy workshop.","Artists and apprentices worked together on many things.","Leonardo carefully painted a little angel.","Little by little, the angel appeared on the panel.","His master and another apprentice came to look.","They paused to see Leonardo's gentle painting.","Leonardo and his friends admired the angel together."],
}), Object.freeze({
  id: 'ball',
  title: 'The Golden Ball',
  text: 'Heave ho! A giant golden ball goes up to the top of the dome. Leonardo draws the machines that lift things.',
  narration: ["In 1471, a great dome rose above Florence.","Workers turned a winch to lift a giant golden ball.","Slowly, the ball began to rise.","Up it went in front of the dome.","Leonardo watched the hoisting machine at work.","The ball reached the lantern at the top.","Leonardo drew the machines that lifted it."],
}), Object.freeze({
  id: 'horse',
  title: 'The Giant Horse',
  text: 'In Milan, Leonardo makes a horse of clay, as tall as a house! First he studies real horses very carefully.',
  narration: ["In Milan, Leonardo worked on a giant clay horse.","First he studied a real horse carefully.","He drew its shape in his book.","Then he went to work on the great clay model.","The horse's head began to take shape.","Children came to look at the horse, as tall as a house.","Leonardo stepped back to see his work."],
}), Object.freeze({
  id: 'supper',
  title: 'The Long Supper Painting',
  text: 'Some days Leonardo paints from sunrise to sunset. Some days he only looks, and thinks, and looks again.',
  narration: ["In Milan, Leonardo worked on a long painting in a monastery.","Some days he painted from morning until evening.","The prior came to see how the work was going.","On other days Leonardo stopped to look and think.","He came down from the scaffold to look again.","Slowly, the painting took shape on the wall.","Leonardo and the others looked at the finished scene."],
}), Object.freeze({
  id: 'notebooks',
  title: 'The Backwards Writing',
  text: 'Leonardo writes backwards, from right to left! He fills page after page with questions. Why is the sky blue?',
  narration: ["At night in Milan, Leonardo worked in his study.","He wrote his thoughts and questions in a notebook.","Leonardo wrote from right to left, using his left hand.","He stepped back from the page.","In a mirror, the writing reads the other way round.","Leonardo looked up and wondered: why is the sky blue?","He kept asking questions about the world."],
}), Object.freeze({
  id: 'smile',
  title: 'The Smiling Lady',
  text: 'Music plays while Leonardo paints Lisa. Look at her smile. Is it getting bigger?',
  narration: ["In Florence, Leonardo worked on a portrait of Lisa.","Lisa sat while a musician played nearby.","Leonardo painted her picture carefully.","A jester entertained her as Leonardo worked.","Leonardo stepped back to look at his painting.","Look at her painted smile. Is it getting bigger?","Everyone admired the portrait together."],
}), Object.freeze({
  id: 'great-bird',
  title: 'The Great Bird',
  text: 'Leonardo sets the little birds free and watches them fly. He draws big wings. One day, people will fly!',
  narration: ["Above Florence, Leonardo watched the birds in the wind.","A story tells how Leonardo went to a cage of little birds.","He opened the cage and set the birds free.","He watched them fly across the sky.","Leonardo drew wings and studied how birds fly.","He imagined a day when people might fly too.","Leonardo kept wondering about the world."],
}), Object.freeze({
  id: 'lion',
  title: 'The Lion Full of Flowers',
  text: 'Old Leonardo has a lion that walks by itself. It opens up, and it is full of flowers! He never stopped wondering.',
  narration: ["Late in his life, Leonardo lived in France.","A story tells of a mechanical lion made for the king.","The lion walked toward Leonardo and the king.","It opened to reveal flowers inside!","Leonardo remembered the many things he had explored.","Birds, machines and paintings had inspired his ideas.","Leonardo never stopped wondering."],
}), closing]);

export const metadata = Object.freeze({ id: 'leonardo', title: 'Leonardo da Vinci: Painter and Inventor',
  canvasLabel: 'Leonardo da Vinci: Painter and Inventor interactive 3D story', scenes });
