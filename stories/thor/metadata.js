// "Thor and the Missing Hammer": plan in stories/thor/PLAN.md. Thor is in every scene
// (user, 2026-12-23). Scenes are added here as they are built.
export const scenes = Object.freeze([Object.freeze({
  id: 'training',
  title: 'Thor and His Hammer',
  text: 'High in golden Asgard lived Thor, the god of thunder. Every morning he threw his magic hammer, Mjolnir, and it always flew back to his hand!',
}), Object.freeze({
  id: 'missing',
  title: 'The Missing Hammer',
  text: 'One morning Thor woke up and reached for his hammer. It was gone! He looked under the bed, and even in his big red beard.',
})]);

export const metadata = Object.freeze({
  id: 'thor',
  title: 'Thor and the Missing Hammer',
  canvasLabel: 'Thor and the Missing Hammer interactive 3D legend',
  scenes,
});
