// "From Rice Seed to Plate": how rice reaches the table, ten scenes and a closing page (notes in stories/seed-to-rice/SCENES.md).
// Pak Tani the farmer and Shania, a little girl, are in every scene. Scenes are added
// here as they are built.
import { completeStoryMetadata } from '../../core/story-reading.js';

/** The closing page: the shared reading page, with a line that fits a true story. */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Read the whole journey of the rice and discover facts about it.' });

export const scenes = Object.freeze([Object.freeze({
  id: 'seed-shop',
  title: 'The Seed Shop',
  text: 'Good morning! Pak Tani the farmer and Shania are at the seed shop. He checks the golden seeds and buys a tray of young green rice plants.',
  narration: ["Good morning! Pak Tani and Shania visit the seed shop.","They greet the shopkeeper.","Pak Tani scoops up some golden rice seeds.","He looks closely and lets the seeds fall back.","The shopkeeper offers a tray of young green rice plants.","Pak Tani pays for the seedlings.","He carries the tray to his cart, ready for the field."],
}), Object.freeze({
  id: 'planting',
  title: 'Planting the Rice',
  text: 'Splash! Pak Tani plants the little green plants in rows. Rice loves to stand in warm, muddy water.',
  narration: ["Shania carries the tray to the rice field.","She sets it down on the bank.","Pak Tani takes some young rice plants.","Splash! He wades into the warm, muddy water.","He plants the seedlings carefully in a row.","More rows of green seedlings fill the field.","Together they admire the newly planted rice."],
}), Object.freeze({
  id: 'harvest',
  title: 'Harvest Time',
  text: 'Weeks go by, and the green field turns to gold. Time to cut the rice and fill the sacks!',
  narration: ["Weeks pass as the rice grows in the field.","The green rice ripens and turns golden.","Pak Tani cuts the ripe rice.","Shania helps gather the cut stalks.","Pak Tani carries a bundle to the thresher.","The thresher separates the grains for a sack.","The rice is ready for the next part of its journey."],
}), Object.freeze({
  id: 'mill',
  title: 'The Rice Mill',
  text: 'Rumble, rumble! The mill takes off the brown husks. Out comes shiny white rice.',
  narration: ["Pak Tani brings a sack of rice grains to the mill.","Shania follows as he carries the sack inside.","He pours the grains into the hopper.","The miller starts the machine.","The grains travel through the mill.","The mill removes the tough outer husks.","After milling and polishing, white rice collects in the tub."],
}), Object.freeze({
  id: 'warehouse',
  title: 'Into the Sacks',
  text: 'Fill it, weigh it, sew it shut! The sacks of rice are ready to travel.',
  narration: ["At the warehouse, Pak Tani holds a sack open.","White rice pours into the sack.","The dial shows when the sack is full.","Along the belt it goes, to be sewn shut.","A forklift comes to collect the sack.","It lifts and carries the full sack.","The sack joins the stack, ready to travel."],
}), Object.freeze({
  id: 'road',
  title: 'On the Road',
  text: 'Beep, beep! The truck carries the rice past villages, over hills and across the big bridge.',
  narration: ["The last sacks hop onto the truck.","Pak Tani and Shania set off with the rice.","The truck travels past villages.","Up and over the hills it goes.","Next comes a big bridge!","The truck pauses while a family of ducks crosses.","Then the journey continues."],
}), Object.freeze({
  id: 'harbour',
  title: 'The Harbour',
  text: 'Up go the sacks, high in the air! The big ship takes the rice across the sea.',
  narration: ["The rice arrives at the harbour.","A crane lifts the net of rice sacks.","Up go the sacks, high above the quay!","The crane lowers them into the ship.","The sacks are safely aboard.","The ship sounds its horn and sails away.","The rice travels across the sea."],
}), Object.freeze({
  id: 'market',
  title: 'The City Market',
  text: 'The rice is in the city now. People choose their favourite, and Mum takes a bag home.',
  narration: ["The truck brings rice to the city market.","A sack comes off the truck.","Pak Tani carries the sack to the stall.","He pours white rice into the box.","Mum comes to the rice stall.","She chooses the rice she wants.","A bag goes into her trolley, ready to take home."],
}), Object.freeze({
  id: 'kitchen',
  title: 'Cooking the Rice',
  text: 'Wash the rice, add water and wait. Bubble, bubble, puff! It smells so good.',
  narration: ["At home, it is time to cook the rice.","Mum and Shania wash the rice together.","The washed rice travels to the pot.","Into the pot it goes.","Pak Tani adds water.","The rice cooks as the pot bubbles.","Puff! The rice is ready and smells so good."],
}), Object.freeze({
  id: 'dinner',
  title: 'Rice for Everyone',
  text: 'Thank you, Pak Tani! From one tiny seed came dinner for everyone.',
  narration: ["Lanterns glow as friends gather for dinner.","People from the rice's journey come to the table.","Pak Tani brings a big bowl of rice.","He places it on the table.","Rice is served onto the plates.","Everyone enjoys the meal together.","From a tiny seed to dinner: thank you, everyone!"],
}), closing]);
export const metadata = Object.freeze({ id: 'seed-to-rice', title: 'From Rice Seed to Plate',
  canvasLabel: 'From Rice Seed to Plate interactive 3D story', scenes });
