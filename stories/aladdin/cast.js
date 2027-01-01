import { createPerson } from './people.js';
import { dressAladdin, dressBadra, dressCustomer, dressMagician, dressMother, dressMusician, dressSpiceSeller } from './wardrobe.js';

// Who is who in "Aladdin and the Magic Lamp": looks for createPerson (people.js). All
// original designs after the old tale, not a film: Aladdin wears a stitched round cap and an
// orange tunic full of patches his mother sewed on. The clothes are in wardrobe.js.
export const LOOKS = Object.freeze({
  aladdin: { id: 'aladdin', name: 'Aladdin', young: true, height: 2.02, headSize: 1.32, preset: 'slim', skin: '#d29a6c', hair: { style: 'short', color: '#2c1c1a' }, face: { noseSize: .85, eyebrowShape: 'arched', eyebrowColor: '#2c1c1a' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f08a2c' }, bottom: { style: 'trousers', color: '#fff0d0' }, footwear: { style: 'shoes', color: '#8a3f8f' } },
    reactions: ['wave', 'cheer'], dress: dressAladdin },
  mother: { id: 'mother', name: 'Mother', stride: .29, height: 1.7, headSize: 1.22, preset: 'female', skin: '#d8a276', hair: { style: 'bald', color: '#2c1c1a' }, face: { noseSize: .85, eyebrowShape: 'arched', eyebrowColor: '#3a2622' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#b8406a' }, bottom: { style: 'trousers', color: '#8a2f50' }, footwear: { style: 'shoes', color: '#6a3a5a' } },
    reactions: ['wave', 'clap'], dress: dressMother },
  magician: { id: 'magician', name: 'Magician', stride: .29, height: 2.12, headSize: 1.12, preset: 'slim', skin: '#c49a78', hair: { style: 'short', color: '#2a2632' }, face: { noseSize: 1.35, eyebrowShape: 'angled', eyebrowColor: '#2a2632' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#6d6a86' }, bottom: { style: 'trousers', color: '#3c3850' }, footwear: { style: 'shoes', color: '#f2c230' } },
    reactions: ['spell', 'laugh'], sounds: ['magic', 'chuckle'], dress: dressMagician },
  badra: { id: 'badra', name: 'Princess Badra', stride: .29, young: true, height: 1.74, headSize: 1.28, preset: 'female', skin: '#c98a60', hair: { style: 'bald', color: '#3a1e28' }, face: { noseSize: .8, eyebrowShape: 'arched', eyebrowColor: '#3a1e28' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#e0305a' }, bottom: { style: 'trousers', color: '#b81e4c' }, footwear: { style: 'shoes', color: '#ffc93c' } },
    reactions: ['wave', 'cheer'], dress: dressBadra },
  customer: { id: 'customer', name: 'Customer', stride: .29, height: 1.76, preset: 'normal', skin: '#a86c46', hair: { style: 'short', color: '#2a1e1c' }, face: { facialHair: 'mustache', facialHairColor: '#2a1e1c' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#3f74c8' }, bottom: { style: 'trousers', color: '#2f4f8a' }, footwear: { style: 'shoes', color: '#6a4630' } },
    reactions: ['nod', 'cheer'], dress: dressCustomer },
  musician: { id: 'musician', name: 'Musician', height: 1.84, preset: 'slim', skin: '#b87e54', hair: { style: 'buzz_cut', color: '#e4e4e8' }, face: { facialHair: 'beard', facialHairColor: '#f0f0f2', eyebrowColor: '#dcdce0' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#fff6e4' }, bottom: { style: 'trousers', color: '#7a5aa8' }, footwear: { style: 'shoes', color: '#6a4630' } },
    reactions: ['strum'], sounds: ['oud'], idle: 'strum', dress: dressMusician },
  'spice-seller': { id: 'spice-seller', name: 'Spice seller', stride: .29, height: 1.72, preset: 'female', skin: '#9a623e', hair: { style: 'bald', color: '#241818' }, face: { eyeSize: 1.25 },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f0b030' }, bottom: { style: 'trousers', color: '#b87820' }, footwear: { style: 'sandals', color: '#6a4630' } },
    reactions: ['wave', 'cheer'], dress: dressSpiceSeller },
});

export const createCharacter = (THREE, parent, kit, who, options) => createPerson(THREE, parent, kit, LOOKS[who], options);
