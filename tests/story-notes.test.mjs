import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { readStories } from '../scripts/test-plan.mjs';

// Every story's SCENES.md has the same sections in the same order (docs/NEW-STORY.md, "SCENES.md").
const SECTIONS = ['Aturan', 'Kamera', 'Tokoh', 'Modul bersama', 'Scene', 'Penutup dan AR', 'Belum dikerjakan'];

for (const id of readStories()) {
  test(`${id}: SCENES.md follows the shared format`, async () => {
    const lines = readFileSync(new URL(`../stories/${id}/SCENES.md`, import.meta.url), 'utf8').split('\n');
    const { default: story } = await import(`../stories/${id}/index.js`);
    assert.match(lines[0], /^# .+: catatan kode$/);
    const sections = lines.filter(line => line.startsWith('## ')).map(line => line.slice(3));
    assert.deepEqual(sections, SECTIONS.filter(name => sections.includes(name)), 'known sections, in order, once each');
    assert.ok(sections.includes('Aturan'));

    const scenes = lines.filter(line => /^#+ Scene \d/.test(line));
    let last = 0;
    for (const line of scenes) {
      const number = Number(line.match(/\d+/)[0]), scene = story.scenes[number - 1];
      assert.ok(number > last, `${line}: in order`);
      assert.equal(line, `### Scene ${number}: ${scene?.title} (\`${scene?.id}\`)`);
      last = number;
    }
  });
}
