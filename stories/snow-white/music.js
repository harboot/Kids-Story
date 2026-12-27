// An original chamber waltz, in the project's procedural score format.
const chords = [[50,57,65],[46,53,62],[48,55,64],[45,52,61],[50,57,65],[43,50,58],[45,52,64],[50,57,65]];
const tune = [[[0,77,.75],[.75,74,.75],[1.5,69,1.25]],[[0,70,1],[1,74,1],[2,77,.8]],[[0,76,1.5],[1.5,72,.5],[2,67,.8]],[[0,69,2],[2,73,.8]],[[0,81,1],[1,77,.75],[1.75,74,1]],[[0,70,1.25],[1.5,72,.5],[2,74,.8]],[[0,76,.75],[.75,73,.75],[1.5,69,1.25]],[[0,74,2.6]]];
export const GARDEN_MUSIC = Object.freeze({beat:.49, beatsPerBar:3, room:.18, sections:[
  {chords,tunes:{garden:tune},parts:[{instrument:'flute',tune:'garden',level:.34},{instrument:'harp',pattern:[[0,0,.95],[1,1,.85],[2,2,.85]],level:.32},{instrument:'guitar',pattern:[[0,0,1.5]],level:.21}]},
  {chords,tunes:{garden:tune},parts:[{instrument:'glockenspiel',tune:'garden',level:.24},{instrument:'harp',pattern:[[0,0,.95],[.5,2,.6],[1.5,1,.65],[2.25,2,.6]],level:.28},{instrument:'guitar',pattern:[[0,0,1.5]],level:.18}]},
]});
export const MUSIC = Object.freeze({ 'royal-garden': GARDEN_MUSIC, 'magic-mirror': GARDEN_MUSIC, 'huntsman': GARDEN_MUSIC, 'little-cottage': GARDEN_MUSIC, 'seven-dwarfs': GARDEN_MUSIC, 'cottage-dinner': GARDEN_MUSIC, 'secret-workshop': GARDEN_MUSIC, 'enchanted-apple': GARDEN_MUSIC, 'sleeping-princess': GARDEN_MUSIC, 'happily-ever-after': GARDEN_MUSIC });
