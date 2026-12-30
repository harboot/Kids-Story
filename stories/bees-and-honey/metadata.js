// "How Bees Make Honey": how bees make honey, told by Bibi, a small worker bee
// (notes in stories/bees-and-honey/SCENES.md). Bibi and her sister Titi are in every scene.
import { completeStoryMetadata } from '../../core/story-reading.js';

/** The closing page: the shared reading page, with a line that fits a true story. */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Read the whole story of Bibi and discover facts about bees and honey.' });

export const scenes = Object.freeze([Object.freeze({
  id: 'morning',
  title: 'Good Morning, Hive!',
  text: 'Buzz, buzz! The sun peeks into the hive and little Bibi wakes up. Good morning, Queen Bee!',
  narration: ['Morning light begins to enter the hive.','Little Bibi wakes up in her wax cell.','She stretches and crawls out.','Bibi spreads her wings and takes off.','She flies a little loop through the hive.','Titi is awake, and the queen approaches with her helpers.','Good morning, Queen Bee! Bibi bows and waves.'],
}), Object.freeze({
  id: 'flight',
  title: 'The First Flight',
  text: 'One, two, three, fly! Bibi leaves the hive for the very first time. The world is so big!',
  narration: ['Bibi walks out of the hive onto the ledge.','She looks down at the big world below.','One, two, three: Bibi gets ready to fly!','She leaps from the ledge and opens her wings.','Bibi flies out over the garden.','She circles above the valley as Titi follows.','What a big world for Bibi to explore!'],
}), Object.freeze({
  id: 'nectar',
  title: 'Sweet Nectar',
  text: 'Deep inside the flower there is a sweet drink called nectar. Slurp! Bibi carries it home in her honey tummy.',
  narration: ['Bibi flies towards a flower bud.','The flower opens in the sunlight.','Bibi comes closer to its golden centre.','She lands on the flower.','Bibi reaches down and drinks sweet nectar.','She collects nectar in her special honey stomach.','Titi joins her as Bibi finishes her drink.'],
}), Object.freeze({
  id: 'pollen',
  title: 'Golden Dust',
  text: "Yellow pollen sticks to Bibi's legs. She takes it from flower to flower, and that helps fruit to grow.",
  narration: ['Bibi flies to an apple blossom.','She lands in the flower.','Golden pollen sticks to her body and legs.','Bibi carries pollen to another blossom.','Some pollen reaches the next flower.','Pollination can help flowers make fruit.','Later, an apple grows where the flower was.'],
}), Object.freeze({
  id: 'dance',
  title: 'The Bee Dance',
  text: 'Wiggle, waggle! Bibi dances to show her sisters where the best flowers are.',
  narration: ['Bibi returns to the hive at sunset.','She lands where her sisters can see her.','Bibi begins her waggle dance.','She wiggles straight ahead, then circles around.','Her dance tells the other bees about flowers.','Her sisters fly off to look for the flowers.','Bibi and Titi watch their friends leave.'],
}), Object.freeze({
  id: 'rain',
  title: 'Here Comes the Rain',
  text: 'Drip, drop! Bees cannot fly well in heavy rain, so Bibi waits under a big leaf.',
  narration: ['Bibi is flying home when clouds gather.','Rain begins to fall.','A big raindrop bumps Bibi as she flies.','She shelters beneath a broad leaf.','Bibi shakes the water from her body.','Titi hops over with a petal umbrella.','The friends wait together while the rain falls.'],
}), Object.freeze({
  id: 'sharing',
  title: 'Pass It On',
  text: 'Home at last! Bibi gives the nectar to her sisters, and they pass it on, bee to bee.',
  narration: ["Bibi returns to the hive carrying nectar.","She greets her sisters.","Bibi offers nectar to the first bee.","The sisters pass the nectar along.","Real honeybees transfer nectar mouth to mouth.","Together they move the nectar towards the storage cells.","The bees will continue turning nectar into honey."],
}), Object.freeze({
  id: 'fanning',
  title: 'Busy Little Wings',
  text: 'The bees fan their wings all night. The nectar gets thick and golden. It is turning into honey!',
  narration: ["Night falls over the hive.","Bibi and her sisters gather near the nectar.","Titi lifts some thin, runny nectar.","The bees fan their wings over it.","Moving air helps water evaporate from the nectar.","The nectar grows thicker as water leaves.","Slowly it becomes honey for the hive."],
}), Object.freeze({
  id: 'wax',
  title: 'A Lid of Wax',
  text: 'The honey is ready. Bibi closes the little six-sided room with a lid of wax.',
  narration: ["The honey is ready in its little rooms.","Bibi looks at a room full of honey.","She goes down to the edge.","Bibi works around the room with wax.","Her sisters close their rooms too.","Bibi finishes the lid and marks it with a flower.","The bees have sealed their honey rooms!"],
}), Object.freeze({
  id: 'breakfast',
  title: 'A Sweet Breakfast',
  text: 'The beekeeper takes some honey and leaves plenty for the bees. Bread and honey, yum! Thank you, Bibi!',
  narration: ["The beekeeper has taken a little honey, leaving plenty for the bees.","Bibi flies over to the breakfast table.","The beekeeper gets the honey ready.","Honey runs onto the bread.","The child watches the golden honey spread.","The child lifts the bread and takes a bite.","Yum! Thank you, Bibi and the bees!"],
}), closing]);
export const metadata = Object.freeze({ id: 'bees-and-honey', title: 'How Bees Make Honey',
  canvasLabel: 'How Bees Make Honey interactive 3D story', scenes });
