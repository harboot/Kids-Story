import { createAngklungAR } from './ar-angklung.js';
import { createBromoAR } from './ar-bromo.js';
import { createHanumanAR } from './ar-hanuman.js';
import { createKomodoAR } from './ar-komodo.js';
import { createKorakoraAR } from './ar-korakora.js';
import { createMantaAR } from './ar-manta.js';
import { createPinisiAR } from './ar-pinisi.js';
import { createOrangutanAR } from './ar-orangutan.js';
import { createRafflesiaAR } from './ar-rafflesia.js';
import { createSamanAR } from './ar-saman.js';
import { createAcehScene } from './aceh-scene.js';
import { createBaliScene } from './bali-scene.js';
import { createBengkuluScene } from './bengkulu-scene.js';
import { createBromoScene } from './bromo-scene.js';
import { createKalimantanScene } from './kalimantan-scene.js';
import { createKomodoScene } from './komodo-scene.js';
import { createMalukuScene } from './maluku-scene.js';
import { createPapuaScene } from './papua-scene.js';
import id from './lang/id.js';
import { metadata } from './metadata.js';
import { createSulawesiScene } from './sulawesi-scene.js';
import { createWestJavaScene } from './west-java-scene.js';

export default {
  ...metadata,
  translations: { id },
  arModels: {
    'west-java': createAngklungAR,
    aceh: createSamanAR,
    bengkulu: createRafflesiaAR,
    bromo: createBromoAR,
    kalimantan: createOrangutanAR,
    bali: createHanumanAR,
    sulawesi: createPinisiAR,
    komodo: createKomodoAR,
    maluku: createKorakoraAR,
    papua: createMantaAR,
  },
  arText: {
    'west-java': { character: 'the five angklung', place: 'Place Angklung', placed: 'Tap an angklung to hear its note.' },
    aceh: { character: 'the Saman dancers', place: 'Place Dancers' },
    bengkulu: { character: 'the giant flower', place: 'Place Flower', placed: 'Tap the flower.' },
    bromo: { character: 'Mount Bromo', place: 'Place Volcano', placed: 'Tap the mountain.' },
    kalimantan: { character: 'the mother orangutan', place: 'Place Orangutan', placed: 'Tap her for another trick.' },
    bali: { character: 'Hanuman', place: 'Place Hanuman', placed: 'Tap him for another move.' },
    sulawesi: { character: 'the pinisi ship', place: 'Place Ship', placed: 'Tap the ship.' },
    komodo: { character: 'the Komodo dragon', place: 'Place Komodo', placed: 'Tap the Komodo.' },
    maluku: { character: 'the kora-kora boat', place: 'Place Boat', placed: 'Tap the boat.' },
    papua: { character: 'the manta ray', place: 'Place Manta', placed: 'Tap the manta.' },
  },
  load() {
    return { sceneFactories: [
      { id: 'west-java', build: createWestJavaScene },
      { id: 'aceh', build: createAcehScene },
      { id: 'bengkulu', build: createBengkuluScene },
      { id: 'bromo', build: createBromoScene },
      { id: 'kalimantan', build: createKalimantanScene },
      { id: 'bali', build: createBaliScene },
      { id: 'sulawesi', build: createSulawesiScene },
      { id: 'komodo', build: createKomodoScene },
      { id: 'maluku', build: createMalukuScene },
      { id: 'papua', build: createPapuaScene },
    ] };
  },
};
