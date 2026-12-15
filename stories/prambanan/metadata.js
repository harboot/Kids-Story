const scenes = Object.freeze([Object.freeze({
  id: 'thousand-temples',
  title: 'A Thousand Temples',
  text: 'Bandung Bondowoso asked Rara Jonggrang to marry him. She gave him one condition. He must build a thousand temples before sunrise.',
}), Object.freeze({
  id: 'midnight-builders',
  title: 'The Midnight Builders',
  text: 'At midnight, Bandung called for help. The spirits lifted stones into the air and worked quickly. Before dawn, they had built 999 temples.',
}), Object.freeze({
  id: 'false-dawn',
  title: 'The False Dawn',
  text: 'Rara asked the villagers to pound rice and make the sky look bright. The roosters crowed. Thinking morning had come, the spirits fled and left the last temple unfinished.',
})]);

export const metadata = Object.freeze({
  id: 'prambanan',
  title: 'Prambanan: The Legend of Rara Jonggrang',
  canvasLabel: 'Prambanan interactive 3D legend',
  scenes,
});
