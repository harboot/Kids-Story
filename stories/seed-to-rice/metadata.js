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
}), Object.freeze({
  id: 'mill',
  title: 'The Rice Mill',
  text: 'Rumble, rumble! The mill takes off the brown husks. Out comes shiny white rice.',
}), Object.freeze({
  id: 'warehouse',
  title: 'Into the Sacks',
  text: 'Fill it, weigh it, sew it shut! The sacks of rice are ready to travel.',
}), Object.freeze({
  id: 'road',
  title: 'On the Road',
  text: 'Beep, beep! The truck carries the rice past villages, over hills and across the big bridge.',
}), Object.freeze({
  id: 'harbour',
  title: 'The Harbour',
  text: 'Up go the sacks, high in the air! The big ship takes the rice across the sea.',
}), Object.freeze({
  id: 'market',
  title: 'The City Market',
  text: 'The rice is in the city now. People choose their favourite, and Mum takes a bag home.',
}), Object.freeze({
  id: 'kitchen',
  title: 'Cooking the Rice',
  text: 'Wash the rice, add water and wait. Bubble, bubble, puff! It smells so good.',
}), Object.freeze({
  id: 'dinner',
  title: 'Rice for Everyone',
  text: 'Thank you, Pak Tani! From one tiny seed came dinner for everyone.',
}), closing]);
export const metadata = Object.freeze({ id: 'seed-to-rice', title: 'From Rice Seed to Plate',
  canvasLabel: 'From Rice Seed to Plate interactive 3D story', scenes });
