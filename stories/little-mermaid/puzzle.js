import { createTreasureScene } from './treasure-scene.js';

// Only Puzzle changes these positions; the story scene retains its authored layout.
export function createMermaidPuzzle({ THREE, audio, reducedMotion }) {
  const source = new THREE.Scene();
  const storyScene = createTreasureScene({ THREE, scene: source, audio, reducedMotion });
  const wanted = ['spoon','mirror','music-box','chest','crab-1','starfish-1','clownfish','blue-tang','shipwreck','hero'];
  const icons = ['🥄','🪞','🎵','🧰','🦀','⭐','🐠','🐟','🚢','🧜‍♀️'];
  return {
    background: 0x68cbd5,
    pieces: wanted.map((id, i) => ({ id, icon: icons[i], object: storyScene.puzzlePieces[id] })),
    source,
    dispose() { storyScene.unload?.(); },
  };
}
