import { completeStoryMetadata } from '../../core/story-reading.js';

// "Thor and the Missing Hammer": notes in stories/thor/SCENES.md. Thor is in every scene
// (user, 2026-12-23). The reading page (The Complete Story) closes it.
export const scenes = Object.freeze([Object.freeze({
  id: 'training',
  title: 'Thor and His Hammer',
  text: 'High in golden Asgard lived Thor, the god of thunder. Every morning he threw his magic hammer, Mjolnir, and it always flew back to his hand!',
  narration: ["High in golden Asgard lives Thor, the god of thunder.","Each morning Thor walks out to practice with his magic hammer.","His children watch as he prepares to throw Mjolnir.","The hammer flies around the training ring.","It knocks down the practice stones and returns to Thor's hand!","Thor lifts Mjolnir high, and a bolt of lightning answers.","His children cheer as the stones stand up again."],
}), Object.freeze({
  id: 'missing',
  title: 'The Missing Hammer',
  text: 'One morning Thor woke up and reached for his hammer. It was gone! He looked under the bed, and even in his big red beard.',
  narration: ["One morning Thor is fast asleep in his great bed.","He wakes up and sits on the edge of the bed.","Thor stretches and reaches for his hammer.","His hand finds only the empty stand. Mjolnir is gone!","Thor gets up and looks around the room.","He peers under the bed, but finds only a pair of blinking eyes.","He even searches his big red beard. Where could the hammer be?"],
}), Object.freeze({
  id: 'search',
  title: 'Searching with Loki',
  text: 'Thor and his clever friend Loki searched everywhere: in the barrel, in the hay, and behind the shields. No hammer! So Loki put on his cloak of feathers and flew up to look from the sky.',
  narration: ["Thor and his clever friend Loki set out to find the missing hammer.","Thor peeks into a barrel. A hen pops out!","Loki looks behind the shields, but finds no hammer.","Thor searches through the hay. A goat peeks out instead.","The friends look everywhere, but Mjolnir is still missing.","Loki spreads his cloak of feathers.","He flies above Thor to search from the sky."],
}), Object.freeze({
  id: 'giant',
  title: 'The Giant’s Wish',
  text: 'In the snowy land of giants, King Thrym laughed so hard that the ground shook. “I hid your hammer deep under the ground! You can have it back if beautiful Freya marries me.”',
  narration: ["Thor and Loki travel through the snow to the land of giants.","They find Thrym, the king of the giants.","Thrym laughs so hard that the ground shakes.","He points to the ground. He has hidden Thor's hammer deep below!","Thrym dreams of beautiful Freya.","He says Thor can have the hammer back if Freya marries him.","Thor clutches his beard in surprise. What can they do?"],
}), Object.freeze({
  id: 'freya',
  title: 'Asking Freya',
  text: 'Thor brought Freya his prettiest flowers. “Please, will you marry the giant?” he begged. “NO!” Freya snorted, so hard that her golden necklace swung and all the petals flew away.',
  narration: ["Thor brings his prettiest flowers to Freya's garden.","He walks up to Freya with the bouquet.","Thor asks Freya to marry the giant so he can get his hammer back.","Freya listens to his surprising request.","“No!” she snorts, and her golden necklace swings.","The gust sends petals flying and pushes Thor back.","Thor looks down at the bare stems in surprise."],
}), Object.freeze({
  id: 'bride',
  title: 'The Funny Bride',
  text: 'Loki had a clever plan: Thor would dress up as the bride! Freya lent him a long white dress and her golden necklace. But the veil was much too short to hide his big red beard.',
  narration: ["Loki has a clever plan. Thor will dress up as the bride!","Thor goes behind Freya's folding screen.","Clothes fly over the screen as Thor changes.","Freya lends Thor a long white dress and her golden necklace.","Thor comes out dressed as a bride.","Two doves bring the veil down over his face.","But the veil is much too short to hide his big red beard!"],
}), Object.freeze({
  id: 'chariot',
  title: 'The Goat Chariot',
  text: 'Thor jumped into his chariot with Loki, and his two strong goats galloped across the sky. Thunder rolled, lightning flashed, and the bride’s veil flew in the wind. “Faster!” roared Thor.',
  narration: ["Thor climbs into his chariot with Loki, still dressed as a bride.","His two strong goats pull the chariot into the sky.","The goats gallop through the clouds toward the giants' land.","“Faster!” calls Thor as the wind blows his veil.","Thunder rolls and lightning flashes across the sky.","The goats leap over a great cloud.","Thor and Loki ride on through the storm."],
}), Object.freeze({
  id: 'feast',
  title: 'The Giant Feast',
  text: 'At the wedding feast, the bride gobbled up all the fish, the bread and the cakes, and drank a whole barrel of juice! “What a hungry bride!” gasped Thrym. “She was too excited to eat for eight days,” said Loki quickly.',
  narration: ["At Thrym's wedding feast, the guests welcome the bride.","Thor lifts his veil and looks at the food.","The hungry bride gobbles up the fish and bread.","Cakes disappear too, one after another.","Thor drinks a whole barrel of juice!","“What a hungry bride!” gasps Thrym.","Loki quickly says she was too excited to eat for eight days."],
}), Object.freeze({
  id: 'thunder',
  title: 'Thunder Returns',
  text: 'Proud Thrym brought out the magic hammer as a gift for his bride. Mjolnir flew straight into Thor’s hand! Off flew the veil, down came the lightning, and all the giants tumbled away.',
  narration: ["Proud King Thrym brings a gift for his bride.","On a velvet cushion lies Thor's missing hammer, Mjolnir!","The hammer trembles when Thor reaches for it.","Mjolnir flies straight back into Thor's hand!","Thor raises his hammer. The veil flies off and lightning flashes.","The startled giants tumble away through the snow.","Thor and Loki laugh, happy to have the hammer back."],
}), Object.freeze({
  id: 'rainbow',
  title: 'Rain and Rainbow',
  text: 'Home at last! Thor lifted his hammer, and warm rain fell on the thirsty fields. Flowers bloomed, a bright rainbow filled the sky, and everyone cheered, “Hooray for Thor!”',
  narration: ["At last, Thor comes home to Asgard.","His family and friends greet him beside the thirsty fields.","Thor lifts Mjolnir high above his head.","A soft bolt of lightning answers the raised hammer.","Warm rain falls and the dry fields turn green.","Flowers bloom and a bright rainbow fills the sky.","Everyone cheers, “Hooray for Thor!”"],
})]);

export const metadata = Object.freeze({
  id: 'thor',
  title: 'Thor and the Missing Hammer',
  canvasLabel: 'Thor and the Missing Hammer interactive 3D legend',
  scenes: Object.freeze([...scenes, completeStoryMetadata]),
});
