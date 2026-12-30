// "Wright Brothers: The Invention of the Airplane": the true story of two brothers who tried, fell and
// tried again (notes in stories/wright-brothers/SCENES.md). Dot, a made-up little sparrow,
// is in every scene.
import { completeStoryMetadata } from '../../core/story-reading.js';

/** The closing page: the shared reading page, with a line that fits a true story. */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Read the whole story of the Wright brothers and discover true facts about them.' });

export const scenes = Object.freeze([Object.freeze({
  id: 'toy',
  title: 'The Little Flying Toy',
  text: 'Father brings home a little flying toy. Whirr, up it goes to the ceiling! Wilbur and Orville want to fly too!',
  narration: ["In 1878, Wilbur and Orville were at home with their family.","Their father came in carrying a surprise.","The brothers wondered what he had hidden in his hands.","Father opened his hands to show a little flying toy.","Whirr! The toy spun up toward the ceiling.","Then it floated down between the brothers.","Wilbur and Orville wondered about flying too."],
}), Object.freeze({
  id: 'kites',
  title: 'Kites for Everyone',
  text: 'Orville makes the best kites on the hill. His friends all want one. Up, up, up they go!',
  narration: ["Young Orville enjoyed making kites.","He carefully prepared them on the windy hill.","His friends came running to see his kites.","They paid their pennies and took the kites.","The children carried their kites into the breeze.","Up, up, up the kites flew!","Orville and his friends watched them dance in the sky."],
}), Object.freeze({
  id: 'bicycles',
  title: 'The Bicycle Shop',
  text: 'The brothers grow up and open a bicycle shop. Ring, ring! They can build and fix almost anything.',
  narration: ["Wilbur and Orville grew up and opened a bicycle shop in Dayton.","One morning, a customer brought in a bicycle with a flat tire.","Orville took the pump while Wilbur picked up a wrench.","Together they worked to mend the bicycle.","The tire was ready, and the brothers had fixed it.","Orville rode the bicycle around the corner to try it.","Ring, ring! The bicycle was ready to ride again."],
}), Object.freeze({
  id: 'box',
  title: 'The Twisty Box',
  text: 'Birds twist their wings to turn. Wilbur twists a long box. A flying machine can twist its wings too!',
  narration: ["Wilbur watched birds flying above the field.","He noticed how birds twist their wings to turn.","He twisted a long box in his hands.","Could a flying machine turn its wings like that too?","Wilbur tried the idea with a two-winged kite.","The kite banked to each side and swooped low.","The boys ducked, then looked up at the kite again."],
}), Object.freeze({
  id: 'camp',
  title: 'Camp in the Sand',
  text: 'They camp by the sea, where the wind is strong. Their glider flies like a giant kite. Hold on tight!',
  narration: ["In 1900, the Wright brothers camped near Kitty Hawk by the sea.","The wind was strong as they prepared their glider.","They held the ropes while young Tom lay on the glider.","The glider rose like a giant kite.","A gust lifted it higher. Hold on tight!","The brothers kept hold as the wind eased.","Everyone watched the glider in the sea breeze."],
}), Object.freeze({
  id: 'wind',
  title: 'Wind in a Box',
  text: 'The glider does not fly well enough. So they make wind in a box and test many tiny wings. Which one is best?',
  narration: ["The brothers wanted their glider to fly better.","In 1901, they made a box that blew wind over tiny wings.","They watched a needle measure the first wing.","Then they tried another shape.","They changed wings and watched the needle again.","The long, narrow wing lifted best.","Their tests helped them learn how to make better wings."],
}), Object.freeze({
  id: 'first-flight',
  title: 'Twelve Seconds!',
  text: 'Orville lies down on the Flyer and the engine roars. It lifts off the ground! Twelve seconds, and the world is changed.',
  narration: ["On 17 December 1903, the brothers prepared the Flyer on the sand.","The engine started and the propellers turned.","Orville lay on the Flyer, ready to steer.","Wilbur ran beside the wing as the machine moved forward.","The Flyer lifted into the air with its engine running.","After twelve seconds, it landed on the sand.","The brothers and their helpers celebrated the flight."],
}), Object.freeze({
  id: 'circle',
  title: 'Around the Cow Field',
  text: 'Please move over, cows! Now the brothers learn to turn. Round they go, in one big circle in the sky.',
  narration: ["In 1904, the brothers practiced at Huffman Prairie.","First, the cows had to move out of the way.","The field cleared as the Flyer waited to start.","Wilbur took off and began to turn.","The airplane flew around the field in a great circle.","It returned and landed near where it began.","The brothers and the people watching celebrated."],
}), Object.freeze({
  id: 'france',
  title: 'Hello, France!',
  text: 'In France, people come to see: can Wilbur really fly? Yes! They wave their hats, and a stray dog finds a new friend.',
  narration: ["In 1908, people gathered in France to see Wilbur fly.","They watched as he prepared his airplane.","Could it really fly? The engine began to turn.","Wilbur took off in front of the crowd.","He flew around the field, and the people watched.","The airplane landed, and the crowd waved and cheered.","In this story, a stray dog comes over to greet Wilbur."],
}), Object.freeze({
  id: 'higher',
  title: 'Higher, Orville!',
  text: 'Now Father flies too. “Higher, Orville, higher!” he calls. It all began with one little toy.',
  narration: ["In 1910, Orville took his father for an airplane ride.","Father sat beside Orville as the airplane climbed.","Father called, “Higher, Orville, higher!”","Orville took the airplane higher into the sky.","The land looked far below them.","They remembered the little flying toy and the kites.","The brothers had kept learning, from a toy to an airplane."],
}), closing]);
export const metadata = Object.freeze({ id: 'wright-brothers', title: 'Wright Brothers: The Invention of the Airplane',
  canvasLabel: 'Wright Brothers: The Invention of the Airplane interactive 3D story', scenes });
