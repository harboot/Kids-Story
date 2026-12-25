// "How Bees Make Honey": how bees make honey, told by Bibi, a small worker bee
// (notes in stories/bees-and-honey/SCENES.md). Bibi and her sister Titi are in every scene.
import { completeStoryMetadata } from '../../core/story-reading.js';

/** The closing page: the shared reading page, with a line that fits a true story. */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Read the whole story of Bibi and discover facts about bees and honey.' });

export const scenes = Object.freeze([Object.freeze({
  id: 'morning',
  title: 'Good Morning, Hive!',
  text: 'Buzz, buzz! The sun peeks into the hive and little Bibi wakes up. Good morning, Queen Bee!',
}), Object.freeze({
  id: 'flight',
  title: 'The First Flight',
  text: 'One, two, three, fly! Bibi leaves the hive for the very first time. The world is so big!',
}), Object.freeze({
  id: 'nectar',
  title: 'Sweet Nectar',
  text: 'Deep inside the flower there is a sweet drink called nectar. Slurp! Bibi carries it home in her honey tummy.',
}), Object.freeze({
  id: 'pollen',
  title: 'Golden Dust',
  text: "Yellow pollen sticks to Bibi's legs. She takes it from flower to flower, and that helps fruit to grow.",
}), Object.freeze({
  id: 'dance',
  title: 'The Bee Dance',
  text: 'Wiggle, waggle! Bibi dances to show her sisters where the best flowers are.',
}), Object.freeze({
  id: 'rain',
  title: 'Here Comes the Rain',
  text: 'Drip, drop! Bees cannot fly well in heavy rain, so Bibi waits under a big leaf.',
}), Object.freeze({
  id: 'sharing',
  title: 'Pass It On',
  text: 'Home at last! Bibi gives the nectar to her sisters, and they pass it on, bee to bee.',
}), Object.freeze({
  id: 'fanning',
  title: 'Busy Little Wings',
  text: 'The bees fan their wings all night. The nectar gets thick and golden. It is turning into honey!',
}), Object.freeze({
  id: 'wax',
  title: 'A Lid of Wax',
  text: 'The honey is ready. Bibi closes the little six-sided room with a lid of wax.',
}), Object.freeze({
  id: 'breakfast',
  title: 'A Sweet Breakfast',
  text: 'The beekeeper takes some honey and leaves plenty for the bees. Bread and honey, yum! Thank you, Bibi!',
}), closing]);
export const metadata = Object.freeze({ id: 'bees-and-honey', title: 'How Bees Make Honey',
  canvasLabel: 'How Bees Make Honey interactive 3D story', scenes });
