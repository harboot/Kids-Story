// Original gentle instrumental score for the electricity story, using the shared score engine.
const chords = [[48,55,64],[45,52,60],[41,48,57],[43,50,62],[48,55,64],[50,57,65],[43,50,62],[48,55,64]];
const tune = [
  [[0,72,1],[1.5,76,.5],[2,74,1],[3,67,.75]],
  [[0,69,1.5],[2,72,.75],[3,76,.75]],
  [[0,77,1],[1,74,1],[2.5,72,1]],
  [[0,71,1.5],[2,69,.75],[3,67,.75]],
  [[0,72,.75],[1,79,1],[2.5,76,1]],
  [[0,74,1],[1.5,77,1],[3,74,.75]],
  [[0,71,1],[1.5,74,.5],[2,76,1],[3,71,.75]],
  [[0,72,3]],
];
const accompaniment = [
  {instrument:'harp',pattern:[[0,1,.8],[1,2,.8],[2,3,.8],[3,2,.8]],level:.26,pan:.25},
  {instrument:'guitar',pattern:[[0,0,1.4],[2,1,1.4]],level:.23,pan:-.25},
];
const THEMES = Object.freeze({ home:{beat:.42,beatsPerBar:4,room:.18,sections:[
  {chords,tunes:{theme:tune},parts:[{instrument:'flute',tune:'theme',level:.32},...accompaniment]},
  {chords,tunes:{theme:tune},parts:[{instrument:'glockenspiel',tune:'theme',level:.24},...accompaniment]},
]}, hydro:{beat:.38,beatsPerBar:4,room:.22,sections:[
  {chords:[[48,55,64],[53,60,69],[50,57,65],[43,55,62],[48,55,64],[45,52,60],[53,60,65],[43,55,62]],
    tunes:{current:[[[0,67,1],[1,72,1],[2,74,1],[3,76,.7]],[[0,77,1.5],[2,76,.75],[3,72,.75]],[[0,74,1],[1.5,77,.5],[2,81,1]],[[0,79,1],[1.5,74,.75],[3,71,.7]],[[0,72,1],[1,76,1],[2.5,79,.75]],[[0,76,1.5],[2,72,1],[3,69,.7]],[[0,77,1],[1,74,1],[2,72,1]],[[0,71,1],[1,74,1],[2,79,1.5]]]},
    parts:[{instrument:'flute',tune:'current',level:.31},{instrument:'harp',pattern:[[0,0,.8],[.5,1,.6],[1,2,.8],[2,3,.8],[3,2,.7]],level:.27},{instrument:'guitar',pattern:[[0,0,1.5],[2,1,1.5]],level:.22}]},
  {chords:[[48,55,64],[53,60,69],[45,52,60],[43,50,62]],parts:[{instrument:'glockenspiel',pattern:[[0,2,1],[1.5,3,.6],[2.5,4,.8]],level:.22},...accompaniment]},
]}, wind:{beat:.40,beatsPerBar:4,room:.20,sections:[
  {chords:[[48,55,64],[50,57,65],[45,52,60],[53,60,69],[48,55,64],[43,50,62],[53,60,65],[48,55,64]],
    tunes:{breeze:[[[0,76,.75],[1,72,1],[2.5,79,1]],[[0,77,1],[1.5,74,.75],[3,69,.75]],[[0,72,1.5],[2,76,1],[3,72,.75]],[[0,77,.75],[1,81,1.25],[3,79,.75]],[[0,76,1],[1,74,1],[2.5,72,1]],[[0,71,.75],[1.5,74,.75],[2.5,79,1]],[[0,77,1.5],[2,76,.75],[3,74,.75]],[[0,72,3]]]},
    parts:[{instrument:'flute',tune:'breeze',level:.30},{instrument:'harp',pattern:[[0,1,1],[1,2,.65],[2,3,.8],[3,2,.75]],level:.26,pan:.3},{instrument:'guitar',pattern:[[0,0,1.6],[2,1,1.3]],level:.21,pan:-.25}]},
  {chords:[[48,55,64],[53,60,69],[50,57,65],[43,50,62]],parts:[{instrument:'glockenspiel',pattern:[[0,3,.8],[1.5,2,.7],[2.5,4,.9]],level:.23},...accompaniment]},
]}});

// The status player walks Object.values(MUSIC) in story order. Each scene
// registers the score it actually plays; several scenes intentionally reuse a theme.
export const MUSIC = Object.freeze({
  'power-outage': THEMES.home,
  hydropower: THEMES.hydro,
  windpower: THEMES.wind,
  solarpower: THEMES.home,
  steampower: THEMES.hydro,
  generator: THEMES.wind,
  powerlines: THEMES.hydro,
  townpower: THEMES.home,
  homepower: THEMES.home,
  'saving-energy': THEMES.home,
});
