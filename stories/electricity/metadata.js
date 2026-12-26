export const scenes = Object.freeze([Object.freeze({
  id: 'power-outage',
  title: 'A World Without Electricity',
  text: 'Oh no, the lamp goes dark, the fan stops and the TV turns off. When electricity returns, Niko and Lumi see the room come alive again. Where does all that electricity come from?',
}), Object.freeze({
  id: 'hydropower',
  title: 'Power from Water',
  text: 'Niko and Lumi visit a big dam. Flowing water spins a turbine, which turns a generator to make electricity. Look, the lights in the village are glowing!',
}), Object.freeze({
  id: 'windpower',
  title: 'Power from Wind',
  text: 'Whoosh! Niko and Lumi watch the wind spin the giant blades. The blades turn a generator to make electricity.',
})]);

export const metadata = Object.freeze({
  id: 'electricity', title: 'How Electricity Reaches Our Homes',
  canvasLabel: 'How Electricity Reaches Our Homes interactive 3D story', scenes,
});
