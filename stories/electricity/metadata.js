import { completeStoryMetadata } from '../../core/story-reading.js';

export const closing=Object.freeze({...completeStoryMetadata,text:'Read the whole journey of electricity and explore how it reaches our homes.'});

export const scenes = Object.freeze([Object.freeze({
  id: 'power-outage',
  title: 'A World Without Electricity',
  text: 'Niko and Lumi walk through the brightly lit city at night. Suddenly the electricity goes out, and people use flashlights to see in the dark! Niko and Lumi decide to find out where electricity comes from.',
  narration:["The city glows with lights at night.","Niko and Lumi walk through the bright plaza.","Streetlights and windows shine all around them.","Suddenly the electricity goes out!","People switch on flashlights to see in the dark.","Lumi stays lit because the robot uses a battery.","Niko and Lumi wonder where electricity comes from."],
}), Object.freeze({
  id: 'hydropower',
  title: 'Power from Water',
  text: 'Niko and Lumi visit a big dam. Flowing water spins a turbine, which turns a generator to make electricity. Look, the lights in the village are glowing!',
  narration:["Niko and Lumi visit a big dam.","Water is held behind the dam.","The gate opens for the water.","Flowing water travels toward the turbine.","The moving water spins the turbine.","The turbine turns a generator to make electricity.","Look! Electricity makes the village lights glow."],
}), Object.freeze({
  id: 'windpower',
  title: 'Power from Wind',
  text: 'Whoosh! Niko and Lumi watch the wind spin the giant blades. The blades turn a generator to make electricity.',
  narration:["Niko and Lumi visit a wind farm.","The turbine waits for the wind.","A breeze begins to blow across the farm.","The moving air turns the turbine blades.","The blades turn a shaft connected to a generator.","The generator makes electricity as it turns.","The power station's indicator begins to glow."],
}), Object.freeze({
  id: 'solarpower',
  title: 'Power from the Sun',
  text: 'Solar panels turn sunlight directly into electricity, without a spinning turbine. Passing clouds reduce the electricity they make. Niko and Lumi watch the little lamp brighten as the sun comes out!',
  narration:["Niko and Lumi visit a solar farm.","A cloud shades the panels, so they make less electricity.","The cloud begins to pass.","More sunlight reaches the solar panels.","Solar cells turn sunlight directly into electricity.","The output grows as the sunlight returns.","Look! The demonstration lamp shines brighter."],
}), Object.freeze({
  id: 'steampower',
  title: 'Power from Steam',
  text: 'Niko and Lumi see how heat turns water into steam. The steam spins a turbine connected to a generator, which makes electricity. After the steam cools back into water, it can be used again!',
  narration:["Niko and Lumi explore a steam power model.","Heat begins warming the water.","The water grows hot enough to make steam.","Steam flows toward the turbine.","The moving steam turns the turbine.","The turbine turns a generator to make electricity.","The steam cools back into water and can be used again."],
}), Object.freeze({
  id: 'generator',
  title: 'The Generator',
  text: 'Look inside the generator with Niko and Lumi! A spinning magnet changes the magnetic field through the fixed copper coils, making electricity. When the magnet spins faster, the little lamp shines brighter.',
  narration:["Niko and Lumi look inside a generator model.","A drive will start the generator turning.","The drive begins to turn the magnet.","The magnet spins inside fixed copper coils.","Its moving magnetic field changes through the coils.","This change makes electricity; faster rotation increases output.","The lamp grows brighter as the generator turns faster."],
}), Object.freeze({
  id: 'powerlines',
  title: 'The Power Lines',
  text: 'Niko and Lumi follow electricity from a power station along tall power lines. Transformers raise the voltage so electricity can travel efficiently over long distances, then lower it for towns. Look, the smaller power lines carry energy to the buildings!',
  narration:["Electricity begins its journey at a power station.","A transformer raises the voltage for the long trip.","Energy travels along high-voltage lines.","Tall towers carry the lines across the landscape.","Another transformer lowers the voltage near town.","Local lines distribute electricity to buildings.","Now the town's windows can light up."],
}), Object.freeze({
  id: 'townpower',
  title: 'Electricity in Our Town',
  text: 'As evening arrives, electricity lights up the streets, shops, homes and clinic. It also powers traffic signals and the pump that makes the fountain dance. Niko and Lumi see how electricity helps the whole town!',
  narration:["Evening comes to the town.","Electricity begins to light the streets.","Streetlights glow around Niko and Lumi.","Shops, homes and the clinic light up.","Electricity also powers the traffic signals.","A pump begins moving water in the fountain.","The fountain dances as electricity helps the town."],
 }), Object.freeze({
  id: 'homepower',
  title: 'Electricity at Home',
  text: 'Electricity reaches our home through a meter. It powers lamps, computers, fans, televisions, refrigerators, microwaves and washing machines. Niko and Lumi discover how electricity helps us in every room!',
  narration:["Electricity reaches a home through a meter.","The meter records the electricity the home uses.","In the bedroom, electricity powers a lamp and computer.","In the living room, it powers the fan and television.","The kitchen has a refrigerator and microwave.","Opening the refrigerator door turns on its inside light.","In the laundry room, electricity runs the washing machine."],
 }), Object.freeze({
  id: 'saving-energy',
  title: 'Saving Energy',
  text: 'Niko and Lumi open the curtains to let sunshine in. They turn off the lights and the TV and fan when no one needs them. Using electricity wisely helps save energy and care for our planet!',
  narration:["Niko and Lumi think about saving energy.","They open the curtains.","Sunshine brightens the room.","They switch off the lamp when it is not needed.","They turn off the television when no one is watching.","They turn off the fan when no one needs it.","Using electricity wisely helps save energy."],
}), closing]);

export const metadata = Object.freeze({
  id: 'electricity', title: 'How Electricity Reaches Our Homes',
  canvasLabel: 'How Electricity Reaches Our Homes interactive 3D story', scenes,
});
