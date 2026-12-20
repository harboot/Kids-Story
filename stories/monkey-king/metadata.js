
// "The Monkey King" (Kera Sakti): plan in stories/monkey-king/PLAN.md. Scenes are
// added phase by phase (Phase 2: scenes 1 and 2; Phase 3: scene 3).
const scenes = Object.freeze([Object.freeze({
  id: 'stone',
  title: 'Born from a Stone',
  text: 'High on Flower Fruit Mountain sat a magic stone. One sunny morning it cracked open, and out jumped a little stone monkey!',
}), Object.freeze({
  id: 'cave',
  title: 'King of the Monkeys',
  text: 'The monkey leaped through the big waterfall and found a cave behind it. All the happy monkeys made him their king!',
}), Object.freeze({
  id: 'temple',
  title: 'Learning Magic',
  text: 'The Monkey King climbed to a mountain temple to learn from wise Master Subodhi. He learned to change shape, jump very high and fly on a magic cloud.',
})]);

export const metadata = Object.freeze({
  id: 'monkey-king',
  title: 'The Monkey King',
  canvasLabel: 'The Monkey King interactive 3D legend',
  scenes,
});
