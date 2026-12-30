// "Isaac Newton: Gravity and Light": the true life of a boy who kept asking why
// (notes in stories/newton/SCENES.md). Miller, a made-up little mouse, is in every scene.
import { completeStoryMetadata } from '../../core/story-reading.js';

/** The closing page: the shared reading page, with a line that fits a true story. */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Read the whole life of Isaac Newton and discover true facts about him.' });

export const scenes = Object.freeze([Object.freeze({
  id: 'tiny-baby',
  title: 'The Tiny Baby',
  text: 'On Christmas Day, long ago, baby Isaac is born in a little stone house. He is so small, he could fit inside a big mug!',
  narration: ["Long ago, on Christmas Day, Isaac Newton was born in a little stone house.","Outside, snow falls in the winter night.","Inside, the fire glows and a lamb rests nearby.","Baby Isaac wakes in his cradle beside his mother.","A neighbor brings a large mug to show how tiny he is.","His mother later said he was small enough to fit inside a quart mug.","The little baby settles back in his cradle."],
}), Object.freeze({
  id: 'windmill',
  title: 'The Little Windmill',
  text: 'Isaac loves to build things. When the wind stops, little Miller runs in a wheel, and round go the sails again!',
  narration: ["As a child in Grantham, Isaac loves making things.","He has built a little model windmill with turning sails.","When the wind dies down, the sails stop.","Isaac thinks about how to make them turn again.","Little Miller heads toward the wheel.","Miller runs in the wheel, and the sails begin turning again!","Isaac watches his little windmill spin."],
}), Object.freeze({
  id: 'lanterns',
  title: 'Lanterns in the Sky',
  text: 'One dark night, Isaac ties a lantern to his kite. Look, up it goes! The people think it is a comet.',
  narration: ["One dark night, young Isaac has an idea for his kite.","He lights a little lantern on the grass.","Isaac ties the lantern to the kite and gets ready.","Up goes the kite, shining against the night sky!","The neighbors come outside to see the light.","They wonder if the bright light is a comet.","Then they see Isaac's kite flying above the meadow."],
}), Object.freeze({
  id: 'sheep',
  title: 'The Runaway Sheep',
  text: 'Isaac should watch the sheep, but he is busy with his book. Oh no, the sheep are running away!',
  narration: ["Isaac is supposed to watch the sheep on the family farm.","He sits on a log, absorbed in his book.","One sheep starts toward the open gate.","Soon the others trot out through the gate too.","The cow wanders toward the corn.","Isaac's mother comes to call him.","Isaac looks up. Oh no, the sheep have run away!"],
}), Object.freeze({
  id: 'cambridge',
  title: 'Off to Cambridge',
  text: 'Isaac goes to a big school in Cambridge. He works for his meals, and he reads and reads.',
  narration: ["In 1661, Isaac goes to Trinity College in Cambridge.","He walks through the great gate carrying his books.","At college, Isaac works to help pay for his meals.","He sets his books down and goes to fetch a tray.","Isaac carries dinner to a master at the college.","After serving the meal, he returns to his books.","Isaac sits down to read and study."],
}), Object.freeze({
  id: 'apple',
  title: 'The Falling Apple',
  text: 'Plop, an apple falls! Why does it always fall down, and never up?',
  narration: ["Isaac is home in Woolsthorpe, sitting beneath an apple tree.","He reads quietly while an apple hangs above.","The apple loosens and falls beside him. Plop!","Isaac looks up from his book and notices the fallen apple.","He walks over and picks it up.","Isaac looks at the tree and wonders why the apple falls down.","The question stays with him as he returns to his seat."],
}), Object.freeze({
  id: 'rainbow',
  title: 'A Rainbow in the Room',
  text: 'Isaac lets a little sunlight touch the glass. White light is hiding a rainbow!',
  narration: ["Isaac wants to learn more about sunlight.","He carries a glass prism to its stand.","Isaac draws the curtain, leaving a narrow opening.","A small beam of sunlight reaches the prism.","The prism spreads the white light into colors on the wall.","Isaac uses a lens to gather the colors back into white light.","The colors spread out again, like a rainbow in the room."],
}), Object.freeze({
  id: 'telescope',
  title: 'The Little Telescope',
  text: 'Isaac makes a small telescope with a mirror inside. Hello, Jupiter! Hello, little moons!',
  narration: ["Isaac makes a little telescope using a mirror.","He carefully polishes the small mirror.","Isaac carries the mirror to the short telescope tube.","He fits it inside and aims the telescope at the sky.","Isaac bends to look through his invention.","Jupiter comes into view with its four bright moons.","Isaac and Miller look up at the night sky."],
}), Object.freeze({
  id: 'question',
  title: 'The Big Question',
  text: 'His friend Halley asks how the planets move. Isaac writes the answer in a great big book.',
  narration: ["Edmond Halley visits his friend Isaac Newton.","Halley has a big question about the planets.","How do the planets move around the Sun?","Isaac thinks about their paths.","He writes down his ideas and calculations.","His work is printed in a great book.","Halley helped bring the book to readers. It was published in 1687."],
}), Object.freeze({
  id: 'memories',
  title: 'Under the Apple Trees',
  text: 'Old Isaac tells his friend about the apple. It all began with one little question: why?',
  narration: ["Years later, Isaac sits beneath apple trees with his friend William Stukeley.","Isaac tells him about a question he once asked.","An apple fell beside him. Why did it fall down?","He remembers the little windmill he made as a boy.","He remembers his kite and his work with light.","His thoughts return to the paths of the planets.","So many discoveries began with a question: why?"],
}), closing]);
export const metadata = Object.freeze({ id: 'newton', title: 'Isaac Newton: Gravity and Light',
  canvasLabel: 'Isaac Newton: Gravity and Light interactive 3D story', scenes });
