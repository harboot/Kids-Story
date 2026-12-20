// "The Monkey King" (Kera Sakti): plan in stories/monkey-king/PLAN.md.
// Phase 1 (foundation) has one temporary preview scene, "Meet the Heroes", where the
// cast and Wukong's magic can be tried; the story's own scenes replace it from Phase 2.
// The story is hidden from Choose Story (story.js `hidden`) until it is ready and opens
// only with ?story=monkey-king.
const scenes = Object.freeze([Object.freeze({
  id: 'heroes',
  title: 'Meet the Heroes',
  text: 'Here are Sun Wukong the Monkey King, kind Tang Sanzang, hungry Zhu Bajie and strong Sha Wujing. Tap them to see their magic!',
})]);

export const metadata = Object.freeze({
  id: 'monkey-king',
  title: 'The Monkey King',
  canvasLabel: 'The Monkey King interactive 3D legend',
  scenes,
});
