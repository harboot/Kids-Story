import { createMonkey, PALETTES } from './characters.js';

// The three monkeys at the sizes they have in every scene. `set` is what a scene's build gets.
export const miko = ({ THREE, scene, kit, sound }, more = {}) => createMonkey(THREE, scene, kit, { id: 'miko', name: 'Miko', sound, ...more });
export const lulu = ({ THREE, scene, kit, sound }, more = {}) => createMonkey(THREE, scene, kit, { id: 'lulu', name: 'Lulu', size: .74, palette: PALETTES.lulu, bow: 0xff7fa8, phase: .8, sound, ...more });
export const koko = ({ THREE, scene, kit, sound }, more = {}) => createMonkey(THREE, scene, kit, { id: 'koko', name: 'Koko', size: .78, palette: PALETTES.koko, phase: 2.1, sound, ...more });
