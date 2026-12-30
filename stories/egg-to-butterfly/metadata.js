// "Butterfly Life Cycle": how a monarch butterfly grows up, in ten scenes and a closing page
// (notes in stories/egg-to-butterfly/SCENES.md). Mila, who starts as an egg, and Otto the snail
// are in every scene.
import { completeStoryMetadata } from '../../core/story-reading.js';

/** The closing page: the shared reading page, with a line that fits a true story. */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Read the whole story of Mila and discover facts about butterflies.' });

export const scenes = Object.freeze([Object.freeze({
  id: 'egg',
  title: 'The Tiny Egg',
  text: 'Under a green leaf, a butterfly leaves one tiny egg. Shh! Somebody very small is growing inside.',
  narration: ['A monarch butterfly flies through the morning garden.','She approaches a milkweed leaf.','The butterfly holds on beneath the leaf.','She leaves one tiny egg there.','Then she flies away to a flower.','Sunlight shines on the little egg.','Inside, a tiny caterpillar is growing.'],
}), Object.freeze({
  id: 'hatch',
  title: 'Hello, World!',
  text: 'Crack, crack, pop! A tiny caterpillar climbs out. Her name is Mila, and she is hungry.',
  narration: ['A few days later, the little egg begins to rock.','Something nibbles a hole from inside.','Pop! A tiny caterpillar peeks out.','Her name is Mila, and she looks around.','Mila is hungry and eats some of her eggshell.','She crawls out and along the leaf.','Hello, Mila! Your life as a caterpillar has begun.'],
}), Object.freeze({
  id: 'feast',
  title: 'Munch, Munch, Munch',
  text: 'Munch, munch, munch! Mila eats milkweed leaves all day long. It is the only food she likes.',
  narration: ['Mila crawls along a milkweed leaf.','She takes her first bite.','Munch! The leaf tastes good.','Mila keeps eating across the leaf.','She makes little holes as she munches.','Her hungry body grows rounder.','Now Mila rests, full from her meal.'],
}), Object.freeze({
  id: 'growing',
  title: 'A Bigger Coat',
  text: 'Oh no, her skin is too small! Mila wriggles out of it, and now she is big and stripy.',
  narration: ['Mila crawls along a bamboo cane.','Her old skin has become too small.','She rests very still before it opens.','A split appears in the old skin.','Mila begins to wriggle out.','She leaves the empty skin behind.','Now Mila is bigger and stripy!'],
}), Object.freeze({
  id: 'rain',
  title: 'Hide from the Bird',
  text: 'Drip, drop! A hungry bird is looking for lunch. Quick, Mila, hide under the leaf!',
  narration: ['Rain falls as Mila walks along a branch.','A raindrop plops on her head.','A shadow passes: a hungry bird is near.','Quick! Mila hides under a leaf.','The bird looks for something to eat, but Mila stays still.','A drop rolls off the leaf and splashes the bird.','The bird flies away, and a rainbow appears.'],
}), Object.freeze({
  id: 'hanging',
  title: 'Hanging Upside Down',
  text: 'Mila is full. She climbs up high, spins a little silk and hangs upside down like the letter J.',
  narration: ['Mila climbs high along a tree limb.','She pauses in the evening light.','She moves around to the underside of a twig.','Mila spins a little pad of silk.','She holds on to it with her back feet.','Slowly she lets go and hangs upside down.','Her body curls into the shape of a J.'],
}), Object.freeze({
  id: 'chrysalis',
  title: 'The Green Sleeping Bag',
  text: 'Mila makes a green chrysalis with golden dots. Days and nights go by, and inside she is changing.',
  narration: ['Mila hangs beneath the twig in the shape of a J.','Her last caterpillar skin begins to open.','The old skin slides away.','A green chrysalis takes shape.','Tiny golden dots appear on it.','Days and nights pass around the chrysalis.','Inside, Mila is changing into a butterfly.'],
}), Object.freeze({
  id: 'emerge',
  title: 'Crumpled Wings',
  text: 'Pop! Out comes a butterfly. Her wings are wet and crumpled, so she waits for the sun to dry them.',
  narration: ['On a misty morning, the chrysalis stirs.','Its case begins to open.','Mila emerges as a butterfly.','She holds on beneath the empty case.','Her new wings are soft and crumpled.','As she waits, her wings expand and dry.','The sun shines on her wide wings.'],
}), Object.freeze({
  id: 'flight',
  title: 'The First Flight',
  text: 'One, two, three, fly! Mila dances over the meadow and drinks sweet nectar from a flower.',
  narration: ['Mila waits on a twig, ready to fly.','One, two, three: she leaps into the air!','She finds her wings above the meadow.','Mila flies over the flowers and river.','She circles through the sunny sky.','Then she glides down to a flower.','Mila drinks sweet nectar with her long proboscis.'],
}), Object.freeze({
  id: 'circle',
  title: 'A New Tiny Egg',
  text: 'By a quiet lake, as the moon comes up, Mila leaves one tiny egg under a green leaf. And the story begins again.',
  narration: ['At twilight, Mila flies beside a quiet lake.','She approaches a green milkweed leaf.','Mila holds on beneath the leaf.','She bends her body to lay an egg.','One tiny egg is left under the leaf.','Mila moves alongside it.','A new life begins, and the cycle continues.'],
}), closing]);
export const metadata = Object.freeze({ id: 'egg-to-butterfly', title: 'Butterfly Life Cycle',
  canvasLabel: 'Butterfly Life Cycle interactive 3D story', scenes });
