// "Thomas Edison and the Bright Idea": the true story of a curious boy who kept asking and
// trying (notes in stories/edison/SCENES.md). Glim, a made-up little firefly, is in every scene.
import { completeStoryMetadata } from '../../core/story-reading.js';

/** The closing page: the shared reading page, with a line that fits a true story. */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Read the whole story of Thomas Edison and discover true facts about him.' });

export const scenes = Object.freeze([Object.freeze({
  id: 'eggs',
  title: 'Sitting on Eggs',
  text: 'Little Al sits on a nest of eggs. “The goose can do it,” he says. “Why can’t I?”',
  narration: ["An old story tells of little Al, a very curious boy.","He watched a goose sitting on her eggs.","“The goose can do it,” Al thought.","He walked over to a nest of his own.","“Why can't I?” Al sat carefully on the eggs.","His mother and father came to see.","Nearby, the goose's goslings began to hatch!"],
}), Object.freeze({
  id: 'cellar',
  title: 'The Cellar Laboratory',
  text: 'Mother teaches Al at home, and he loves to read. Then he tries it out in the cellar. Bubble, bubble!',
  narration: ["Al learned at home with his mother.","She read aloud while he listened.","Al loved books and had many questions.","A new idea made him think.","He stood up and went to his little table.","Al tried something out with his bottles.","Bubble, bubble! Mother watched with a smile."],
}), Object.freeze({
  id: 'train',
  title: 'The Newsboy on the Train',
  text: 'Al sells papers and candy on the train. He even prints his own newspaper while the wheels go round!',
  narration: ["Al sold newspapers and candy on the train.","In the baggage car, he had a little printing press.","Al worked on a newspaper of his own.","A fresh paper was ready to share!","He carried it toward a passenger.","The passenger bought a copy.","Al returned with another paper as the train rolled on."],
}), Object.freeze({
  id: 'rescue',
  title: 'A Brave Jump',
  text: 'A freight car is rolling, so Al runs and lifts little Jimmie to safety. Jimmie’s thankful father teaches him the telegraph. Tap, tap!',
  narration: ["One day at the station, little Jimmie was near the track.","A freight car began rolling toward him.","Al hurried over and lifted Jimmie away.","They were safely clear of the track.","Jimmie's father was grateful to Al.","He showed Al the telegraph.","Tap, tap! Al began learning to send messages."],
}), Object.freeze({
  id: 'menlo',
  title: 'The Invention Factory',
  text: 'Grown-up Thomas builds a place just for inventing. His team works with him, sometimes all night long.',
  narration: ["In 1876, Thomas opened a laboratory at Menlo Park.","It was a place for trying out ideas.","Thomas came to the table and began to draw.","An idea! His teammates gathered around.","The team worked together on their inventions.","In our story, his family brings supper.","Sometimes their work went on late into the night."],
}), Object.freeze({
  id: 'phonograph',
  title: 'The Talking Machine',
  text: 'Thomas turns the handle and says, “Mary had a little lamb.” And the machine says it back!',
  narration: ["In 1877, Thomas and his team made a phonograph.","They gathered around their talking machine.","Thomas turned the handle and spoke into it.","“Mary had a little lamb,” he said.","He turned the handle again: the machine played it back!","In our story, a little lamb skips in.","The team is delighted by what they have heard."],
}), Object.freeze({
  id: 'bulb',
  title: 'Try and Try Again',
  text: 'This one burns out, and that one too. Try again! At last, a tiny burnt thread glows and glows.',
  narration: ["Other inventors had already made electric lamps.","Thomas and his team tried to make one last longer.","The first thread glowed, then burned out.","They tried another thread.","That one burned out too. What could they try next?","A tiny burnt thread began to glow.","It kept shining, and the team celebrated!"],
}), Object.freeze({
  id: 'city',
  title: 'A Street Full of Light',
  text: 'Wires run under the street. Click goes the switch. Window after window lights up!',
  narration: ["In 1882, a new electric system served part of New York.","A big dynamo began to turn.","Thomas stood by the switch with his team.","Click! The switch was turned on.","Electricity traveled through wires beneath the street.","Window after window lit up.","People watched their street grow bright."],
}), Object.freeze({
  id: 'movies',
  title: 'Achoo! Pictures That Move',
  text: 'Now Thomas’s team makes pictures move. Fred sneezes for the camera. Achoo!',
  narration: ["In 1894, Thomas's team worked with moving pictures.","At the studio, they prepared the camera.","Fred Ott stood ready to be filmed.","Ah... achoo! Fred sneezed for the camera.","A viewer could see the moving picture.","Other pictures showed performers moving too.","The team enjoyed seeing pictures come to life."],
}), Object.freeze({
  id: 'jubilee',
  title: 'One More Glow',
  text: 'Fifty years later, old Thomas lights his lamp once more. All around, the lights shine. It all began with a curious boy.',
  narration: ["In 1929, people gathered to celebrate the lamp.","Thomas remembered ideas from long ago.","His friends Francis Jehl and Henry Ford stood nearby.","Thomas reached toward the lamp once more.","The little lamp glowed again.","Lights shone all around the celebration.","It began with a curious boy who loved to try."],
}), closing]);
export const metadata = Object.freeze({ id: 'edison', title: 'Thomas Edison and the Bright Idea',
  canvasLabel: 'Thomas Edison and the Bright Idea interactive 3D story', scenes });
