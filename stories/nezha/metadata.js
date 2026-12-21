// Phase 1 registers the playable model preview only. Phase 2 replaces it with
// the actual birth scene and adds the city; no empty or broken scene factories.
export const plannedScenes=Object.freeze([
  ['birth','The Magical Birth','A golden light fills the home of Li Jing and Lady Yin. Their magical child Nezha arrives!'],
  ['child','The Mischievous Child','Nezha grows into a playful child with enormous strength. He learns to help his neighbors.'],
  ['master','The Immortal Master','Taiyi Zhenren teaches Nezha how to control his magic.'],
  ['sea','Trouble at the Eastern Sea','Nezha plays with his red sash by the sea. Its magic stirs the waters of the Dragon Kingdom.'],
  ['palace','The Dragon Palace','Nezha visits the beautiful underwater palace and meets Prince Ao Bing.'],
  ['prince','Battle of the Dragon Prince','The two children misunderstand each other and challenge each other. Both return safely.'],
  ['storm','The Dragon King’s Wrath','The Dragon King sends a great storm. Nezha gives up his magic to protect the town.'],
  ['lotus','Rebirth of the Lotus','Taiyi restores Nezha with a magical lotus and gives him a fire spear and flying wheels.'],
  ['hero','The Hero of Fire and Wind','Nezha learns to use his power wisely. He and Ao Bing make peace with the Dragon King.'],
  ['festival','The Guardian of Chentang','The town celebrates with lanterns. Nezha and Ao Bing fly off on a new adventure!'],
].map(([id,title,text])=>Object.freeze({id,title,text})));

export const metadata=Object.freeze({
  id:'nezha',title:'Nezha: The Little Fire Hero',canvasLabel:'Nezha interactive 3D legend',
  scenes:Object.freeze([Object.freeze({id:'birth',title:'Meet Nezha',text:'Meet Nezha and his family. Tap them or the magic pearl to see a little magic!'})]),
});
