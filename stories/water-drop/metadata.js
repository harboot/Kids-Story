// "The Water Cycle": the water cycle in ten scenes (notes in stories/water-drop/SCENES.md).
// Plip the water drop and Plop, a smaller friend, are in every scene. Scenes are added here as they are built.
import { completeStoryMetadata } from '../../core/story-reading.js';

/** The closing page: the shared reading page, with a line that fits a true story. */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Read the whole journey of Plip and discover facts about water.' });

export const scenes = Object.freeze([Object.freeze({
  id: 'sea',
  title: 'The Big Blue Sea',
  text: 'Plip is a tiny drop of water in the big blue sea. Good morning, Sun! The warm light tickles, and Plip feels lighter and lighter.',
  narration: ['At dawn, Plip floats in the big blue sea.','The Sun rises and shines over the water.','Its warm light wakes little Plip.','Plip and Plop greet the morning.','A big wave lifts the two friends.','The sunlight warms the sea around them.','Plip feels lighter, ready for a new journey.'],
}), Object.freeze({
  id: 'rising',
  title: 'Up, Up and Away',
  text: 'Whoosh! The Sun turns Plip into vapour, light as air. Up, up and away!',
  narration: ['The Sun warms Plip and the sea.','Some water changes into water vapour: this is evaporation.','Plip and Plop begin their journey into the air.','Real water vapour is invisible; we can see Plip in this story.','The friends rise with the moving air.','Far below them, the sea grows smaller.','The salt stays in the sea as water evaporates.'],
}), Object.freeze({
  id: 'cloud',
  title: 'A Cloud of Friends',
  text: 'Brr, it is cold up here! Plip becomes a drop again and holds hands with many friends. Together they are a cloud.',
  narration: ['High in the sky, the air cools.','Water vapour can condense into tiny droplets.','In our story, Plip becomes a drop again.','Here comes Plop to say hello.','More and more little drops gather.','Many tiny droplets together make a cloud.','Plip and friends are part of the cloud!'],
}), Object.freeze({
  id: 'wind',
  title: 'The Wind Takes Us',
  text: 'Hold on tight! The wind blows the cloud over beaches and towns, all the way to the mountains.',
  narration: ['Plip and friends float in their cloud above the sea.','The wind begins to blow.','Hold on tight as the cloud moves towards the beach!','Fields pass below the friends.','They look down at a little town.','Mountains appear ahead.','The wind carries their cloud onwards.'],
}), Object.freeze({
  id: 'rain',
  title: 'Rain, Rain!',
  text: 'The cloud is full. Rumble, flash, jump! Down come the raindrops, and a rainbow says hello.',
  narration: ['The cloud darkens as water droplets gather.','A flash of lightning lights the sky.','Plip and Plop leap from the cloud.','Raindrops fall towards the meadow.','The ground comes closer and closer.','Splash! The drops land in the meadow.','Sunlight returns, and a rainbow appears.'],
}), Object.freeze({
  id: 'roots',
  title: 'Under the Forest',
  text: 'Plop! Plip sinks into the soft ground. The thirsty tree roots take a big drink.',
  narration: ['A raindrop lands on a forest leaf.','Plip hops down to the ground.','Water begins to soak into the soil.','Plip and Plop travel down through the earth.','They meet their friends in the water below.','Tree roots absorb water from the soil.','Water helps the little acorn grow.'],
}), Object.freeze({
  id: 'river',
  title: 'The River Slide',
  text: 'Bubble, bubble, here is the spring! Plip slides down the river and over the waterfall. Wheee!',
  narration: ['Water bubbles up from a spring.','Plip and Plop appear in the water.','The friends begin to flow down the river.','They travel along the winding stream.','Plip and Plop move with the current.','A waterfall lies just ahead!','Splash! They reach the pool below.'],
}), Object.freeze({
  id: 'village',
  title: 'Water for the Village',
  text: 'The river brings water to the rice fields. The plants grow, and the whole village says thank you.',
  narration: ['Plip and Plop drift along a canal.','The canal carries river water towards a village.','The friends arrive near the fields.','Water spreads into the rice fields.','The flowing water turns a water wheel.','People use water for their gardens and washing.','Water helps the rice grow, and the village is glad.'],
}), Object.freeze({
  id: 'waterworks',
  title: 'Clean and Clear',
  text: 'The waterworks makes the water clean. Through the filter, into the pipe, and out of the tap!',
  narration: ['Plip and Plop arrive at the waterworks with muddy water.','Some dirt settles as the water moves through the basin.','The friends approach the filter.','Water passes down through layers of sand.','Filtering helps remove particles from the water.','After treatment, water travels through pipes.','Out it comes through the tap into the basin!'],
}), Object.freeze({
  id: 'home',
  title: 'Home to the Sea',
  text: 'A child drinks a glass of water and washes both hands. Plip flows home to the sea, ready to go again!',
  narration: ['At home, a child lifts a glass of water.','The child takes a drink.','Then the child washes both hands.','The used washing water swirls down the drain.','It travels through a pipe.','At the treatment plant, tiny helpers help clean the used water.','The river carries Plip back to the sea, where the shell finds its family.'],
}), closing]);
export const metadata = Object.freeze({ id: 'water-drop', title: 'The Water Cycle',
  canvasLabel: 'The Water Cycle interactive 3D story', scenes });
