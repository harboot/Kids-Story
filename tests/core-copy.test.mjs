import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { test } from 'node:test';

const root = new URL('../core/', import.meta.url);

async function modules(dir = root, prefix = '') {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) found.push(...await modules(new URL(`${entry.name}/`, dir), `${prefix}${entry.name}/`));
    else if (entry.name.endsWith('.js')) found.push(`${prefix}${entry.name}`);
  }
  return found.sort();
}

test('every copied CORE module loads without missing imports', async () => {
  const files = await modules();
  assert.ok(files.length > 30);
  for (const file of files) await import(new URL(file, root));
});

test('arranging gameplay and hand guide modules from Kids-World stay out of CORE', async () => {
  const files = await modules();
  for (const name of ['drag-drop.js', 'object-queue.js', 'object-inventory.js', 'object-placement.js',
    'collision-grid.js', 'object-spawner.js', 'game.js', 'tap-guide.js', 'hand-guide.js', 'tutorial.js']) assert.ok(!files.includes(name), name);
  for (const folder of ['room/', 'shop/', 'outdoor/']) assert.ok(!files.some(file => file.startsWith(folder)), folder);
});
