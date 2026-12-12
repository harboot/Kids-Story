import { createFishSchool, createJellyfish } from './swimmers.js';
import { createCrab, createStarfish, createClam } from './seabed-creatures.js';
import { createOctopus } from './octopus.js';

// Where the creatures of scene 1 live. Angles are measured from +Z (the starting
// camera) around the diorama, so every view has something to tap. The center stays
// free for the mermaids.
const polar = (r, a) => ({ x: Math.sin(a) * r, z: Math.cos(a) * r });
const facingCenter = ({ x, z }) => Math.atan2(-x, -z);

export const CREATURE_LAYOUT = Object.freeze({
  octopus: { r: 4.2, a: .65 },
  crabs: [{ id: 'crab-1', r: 3.6, a: -.9 }, { id: 'crab-2', r: 4.6, a: 3.4, color: 0xf06a3a }],
  starfish: [
    { id: 'starfish-1', r: 2.5, a: .1, color: 0xf27c4a },
    { id: 'starfish-2', r: 4.4, a: 2.2, color: 0x9b6cff },
    { id: 'starfish-3', r: 3.8, a: 4.6, color: 0xff4f6b },
  ],
  clam: { r: 4.6, a: -2.2 },
  jellyfish: [{ id: 'jellyfish-1', r: 5.5, a: 1.8, y: 4 }, { id: 'jellyfish-2', r: 5, a: 4.2, y: 3.6, color: 0xb9a4ff }],
  fish: [
    { id: 'clownfish', kind: 'clown', count: 3, radius: 3.8, height: 1.6, speed: .9, phase: 0, scale: 1.35 },
    { id: 'blue-tang', kind: 'tang', count: 3, radius: 6.3, height: 2, speed: .8, phase: 3, scale: 1.2 },
    { id: 'yellow-tang', kind: 'yellow', count: 1, radius: 5.2, height: 2.8, speed: -1.1, phase: 1.5, scale: 1.2 },
    { id: 'pufferfish', kind: 'puffer', count: 1, radius: 2.9, height: 3.2, speed: .6, phase: 2.2, scale: 1.6 },
  ],
});

export function createSeaCreatures(ctx) {
  const L = CREATURE_LAYOUT, creatures = [];
  const at = ({ r, a }) => polar(r, a);
  const octopusSpot = at(L.octopus);
  creatures.push(createOctopus(ctx, { ...octopusSpot, yaw: facingCenter(octopusSpot) }));
  for (const crab of L.crabs) creatures.push(createCrab(ctx, { id: crab.id, ...at(crab), yaw: crab.a, color: crab.color }));
  for (const star of L.starfish) creatures.push(createStarfish(ctx, { id: star.id, ...at(star), color: star.color }));
  const clamSpot = at(L.clam);
  creatures.push(createClam(ctx, { id: 'clam', ...clamSpot, yaw: facingCenter(clamSpot) }));
  for (const jelly of L.jellyfish) creatures.push(createJellyfish(ctx, { id: jelly.id, ...at(jelly), y: jelly.y, color: jelly.color }));
  for (const fish of L.fish) creatures.push(createFishSchool(ctx, fish));

  let time = 0;
  return {
    creatures,
    tapTargets: creatures.map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
    update(dt) { time += dt; for (const creature of creatures) creature.update(dt, time); },
    reset() { time = 0; for (const creature of creatures) creature.reset(); },
  };
}
