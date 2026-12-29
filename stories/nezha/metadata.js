import { completeStoryMetadata } from '../../core/story-reading.js';

const narration=Object.freeze({
  "birth": [
    "In Chentang, a golden light shines at Li Jing and Lady Yin's home.",
    "A magical pearl glows in the courtyard.",
    "The pearl begins to open like a flower.",
    "Its golden petals unfold, little by little.",
    "Inside is a baby boy. His name is Nezha!",
    "His mother and father welcome their magical child.",
    "They smile together as Nezha rests in the open pearl."
  ],
  "child": [
    "Nezha grows into a playful child in Chentang.",
    "He hops happily through the busy market.",
    "Oh! His great strength knocks the baskets over.",
    "Nezha goes to see what has spilled.",
    "He bends down and helps put everything back.",
    "The fruit seller and Nezha greet each other.",
    "Nezha has learned to help his neighbors."
  ],
"master":["Nezha visits the wise immortal Taiyi Zhenren.","Taiyi shows him how to use his magic carefully.","Nezha prepares his golden Universe Ring.","The ring flies toward the training target and comes back.","Nezha practices a big hop by the wooden posts.","Taiyi sits quietly and teaches Nezha to be calm.","With practice, Nezha learns to control his magic."],"sea":["One day Nezha visits the shore of the Eastern Sea.","He walks toward the water, holding his red sash.","Nezha plays with the sash, and it stretches toward the sea.","The magical sash stirs the water into a swirling whirlpool.","Far below, the waters of the Dragon Kingdom are shaken.","Nezha lets the sash settle and the waves grow calm.","He walks back as the water settles beside the shore."],
"palace":["Nezha dives beneath the waves of the Eastern Sea.","He swims down through clear water and schools of fish.","On the seabed, he finds a shining palace.","The palace gate opens before him.","A blue dragon swims out to meet Nezha.","The dragon transforms into Ao Bing, the young Dragon Prince!","Nezha and Ao Bing greet each other in the palace."],"prince":["A great storm rises over the sea.","Nezha sends his golden ring toward Ao Bing, who turns it away.","The two have misunderstood each other.","Ao Bing changes into a dragon and sprays water.","Nezha raises his sash and leaps over a great wave.","Ao Bing flies above Nezha and heads toward the sea.","Both get home safely after testing their magic."],
"storm":["The Dragon King sends dark clouds and rain over Chentang.","The warning gong sounds as water rises through the town.","The townspeople hurry to higher ground while the Dragon King arrives.","Nezha spreads his red sash as a shield over his neighbors.","He keeps the people sheltered from the storm.","Nezha offers his magic ring and sash to calm the Dragon King.","The rain eases and the town is safe again."],"lotus":["Above the clouds lies a peaceful lake and a closed lotus.","Taiyi remembers Nezha and sends petals of light to the flower.","The glowing petals gather around the lotus.","Slowly, the lotus opens.","Nezha rises in new lotus armor, holding a fire-tipped spear.","Wind Fire Wheels appear beneath his feet.","Nezha flies over the lake and returns to the lotus."],
"hero":["High above the clouds, Nezha flies to meet the Dragon King.","The Dragon King arrives through the storm clouds.","Nezha raises his sash to shield himself from the water.","He spins his spear and blows the storm away with fire and wind.","Ao Bing circles them as the clouds begin to clear.","Nezha and the Dragon King bow to each other.","At last, they are all friends."],"festival":["Chentang holds a festival to thank its young guardian.","Nezha flies down to join the celebration.","The townspeople dance and release glowing lanterns.","Fireworks light the sky over Chentang.","The joyful celebration continues into the night.","Nezha calls Ao Bing, who flies in to join him.","As the sky turns pink, they fly toward the sunrise together."]
});

// The ten 3D scenes of the story; the reading page (The Complete Story) closes it.
export const plannedScenes=Object.freeze([
  ['birth','The Magical Birth','A golden light fills the home of Li Jing and Lady Yin. Their magical child Nezha arrives!'],
  ['child','The Mischievous Child','Nezha grows into a playful child with enormous strength. He learns to help his neighbors.'],
  ['master','The Immortal Master','Taiyi Zhenren teaches Nezha how to control his magic.'],
  ['sea','Trouble at the Eastern Sea','Nezha plays with his red sash by the sea. Its magic stirs the waters of the Dragon Kingdom.'],
  ['palace','The Dragon Palace','Nezha dives to the bottom of the sea and finds a shining palace. There he meets Ao Bing, the young Dragon Prince!'],
  ['prince','Battle of the Dragon Prince','A great storm rises, and Nezha and Ao Bing misunderstand each other. They test their magic on the waves, and both get home safely.'],
  ['storm','The Dragon King’s Wrath','The angry Dragon King sends a great storm, and the water rises. Nezha shields the townspeople, then gives up his magic to stop the rain.'],
  ['lotus','Rebirth of the Lotus','On a lake in the sky, Taiyi wakes Nezha inside a magical lotus. Nezha gets a fire spear and flying wheels!'],
  ['hero','The Hero of Fire and Wind','Nezha meets the Dragon King high above the clouds. This time he only shields himself and blows the storm away, and they all become friends.'],
  ['festival','The Guardian of Chentang','Chentang thanks its young guardian with lanterns, dancing and fireworks. Then Nezha and Ao Bing fly toward the sunrise, ready for a new adventure!'],
].map(([id,title,text])=>Object.freeze({id,title,text,...(narration[id]?{narration:narration[id]}:{})})));

export const metadata=Object.freeze({
  id:'nezha',title:'Nezha: The Little Fire Hero',canvasLabel:'Nezha interactive 3D legend',
  scenes:Object.freeze([...plannedScenes,completeStoryMetadata]),
});
