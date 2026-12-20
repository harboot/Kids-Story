import { completeStoryMetadata } from '../../core/story-reading.js';

// Scenes are added one by one as they are built (plan: stories/ugly-duckling/PLAN.md).
const scenes = Object.freeze([Object.freeze({
  id: 'hatch',
  title: 'The Big Egg',
  text: 'Mother Duck’s eggs hatched one by one. The last egg was big. Out came a duckling who was grey and different.',
}), completeStoryMetadata]);

export const metadata = Object.freeze({
  id: 'ugly-duckling',
  title: 'The Ugly Duckling',
  canvasLabel: 'The Ugly Duckling interactive 3D fairy tale',
  scenes,
});
