// The games on the homepage's Mini Games list, in the shape of a story card (core/story-picker.js).
// `page` is opened as a page of its own, relative to the app. A test keeps the titles equal to each
// game's own title in core/lang/.
export const miniGames = Object.freeze({
  faucet: Object.freeze({
    title: 'Stop the Splash!', titles: Object.freeze({ id: 'Jangan Sampai Meluap!' }),
    thumbnail: './minigames/faucet/thumbnail.webp',
    page: './minigames/faucet/',
  }),
  gardener: Object.freeze({
    title: 'Little Gardener', titles: Object.freeze({ id: 'Tukang Kebun Cilik' }),
    thumbnail: './minigames/gardener/thumbnail.webp',
    page: './minigames/gardener/',
  }),
});
