// Original pastoral chamber score in the project's existing score format.
const chords=[[48,55,64],[53,60,65],[55,62,67],[48,55,64],[45,52,60],[50,57,65],[55,62,71],[48,55,64]];
const tune=[[[0,72,.6],[.7,76,.6],[1.5,79,1.25]],[[0,81,1.1],[1.25,77,.6],[2.0,72,.85]],[[0,74,.75],[.85,79,.8],[1.9,77,.75]],[[0,76,2.5]],[[0,69,.75],[.8,72,.75],[1.75,76,1]],[[0,77,1.5],[1.65,74,1.15]],[[0,74,.6],[.75,71,.7],[1.55,74,1.1]],[[0,72,2.7]]];
export const VILLAGE_MUSIC=Object.freeze({beat:.52,beatsPerBar:3,room:.17,sections:[
 {chords,tunes:{village:tune},parts:[{instrument:'flute',tune:'village',level:.3},{instrument:'harp',pattern:[[0,0,.92],[1,1,.85],[2,2,.85]],level:.3},{instrument:'guitar',pattern:[[0,0,1.6]],level:.2}]},
 {chords,tunes:{village:tune},parts:[{instrument:'glockenspiel',tune:'village',level:.19},{instrument:'harp',pattern:[[0,0,.8],[.5,2,.7],[1.5,1,.7],[2.25,2,.6]],level:.25},{instrument:'guitar',pattern:[[0,0,1.7]],level:.2}]},
]});
export const MUSIC=Object.freeze({ 'belles-village': VILLAGE_MUSIC, 'lost-in-the-forest': VILLAGE_MUSIC, 'the-forbidden-rose': VILLAGE_MUSIC, 'belle-meets-the-beast': VILLAGE_MUSIC, 'the-enchanted-castle': VILLAGE_MUSIC, 'a-growing-friendship': VILLAGE_MUSIC, 'a-day-together': VILLAGE_MUSIC, 'the-royal-dance': VILLAGE_MUSIC, 'the-last-petal': VILLAGE_MUSIC, 'the-broken-spell': VILLAGE_MUSIC });
