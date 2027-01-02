// The games on the homepage's Mini Games list, in the shape of a story card (core/story-picker.js).
// `page` is opened as a page of its own, relative to the app. A test keeps the titles equal to each
// game's own title in core/lang/.
export const miniGames = Object.freeze({
  faucet: Object.freeze({
    title: 'Stop the Splash!', titles: Object.freeze({ id: 'Jangan Sampai Meluap!' }),
    thumbnail: './minigames/faucet/thumbnail.webp',
    page: './minigames/faucet/',
  }),
  eggs: Object.freeze({
    title: 'Catch the Eggs!', titles: Object.freeze({ id: 'Tangkap Telurnya!' }),
    thumbnail: './minigames/eggs/thumbnail.webp',
    page: './minigames/eggs/',
  }),
  gardener: Object.freeze({
    title: 'Little Gardener', titles: Object.freeze({ id: 'Tukang Kebun Cilik' }),
    thumbnail: './minigames/gardener/thumbnail.webp',
    page: './minigames/gardener/',
  }),
  traffic: Object.freeze({
    title: 'Traffic Helper', titles: Object.freeze({ id: 'Pengatur Lalu Lintas' }),
    thumbnail: './minigames/traffic/thumbnail.webp',
    page: './minigames/traffic/',
  }),
  cleanup: Object.freeze({
    title: 'Clean Up Time!', titles: Object.freeze({ id: 'Ayo Beres-Beres!' }),
    thumbnail: './minigames/cleanup/thumbnail.webp',
    page: './minigames/cleanup/',
  }),
  animals: Object.freeze({
    title: 'Feed the Animals!', titles: Object.freeze({ id: 'Beri Makan Hewan!' }),
    thumbnail: './minigames/animals/thumbnail.webp',
    page: './minigames/animals/',
  }),
});
