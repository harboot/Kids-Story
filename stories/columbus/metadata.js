import { completeStoryMetadata } from '../../core/story-reading.js';

// "Christopher Columbus: Ocean Exploration": the life of a real sailor, told honestly
// (notes in stories/columbus/SCENES.md). Christopher is in the middle of every scene.
/** The closing page: the shared reading page, with a line that fits a true story. */
export const closing = Object.freeze({ ...completeStoryMetadata, text: 'Read the whole life of Christopher Columbus and discover true facts about his voyages.' });

export const scenes = Object.freeze([Object.freeze({
  id: 'harbour',
  title: 'The Boy by the Harbour',
  text: 'In the city of Genoa, little Christopher lived with a family of wool weavers. What he loved most was watching the ships come and go.',
  narration: ["In Genoa, ships sailed in and out of the harbour.","Young Christopher loved to watch them.","His family worked with wool in their home.","When a ship came by, Christopher ran to the quay.","He waved to the sailors from the shore.","The ship answered as it came into the harbour.","Christopher watched, delighted by the busy sea."],
}), Object.freeze({
  id: 'shore',
  title: 'Swimming to Shore',
  text: 'One day his ship sank! Christopher held on to a piece of wood and swam to the shore of Portugal.',
  narration: ["Years later, Christopher was sailing at sea.","In 1476, his ship sank off Portugal.","He held on to a piece of wood.","With the wood to support him, he swam toward shore.","At last he reached the shallow water.","He walked onto the shore of Portugal.","Safe on land, Christopher could rest."],
}), Object.freeze({
  id: 'idea',
  title: 'The Big Idea',
  text: 'Columbus wanted to reach Asia by sailing west. He was right that the Earth is round, but he thought it was much smaller.',
  narration: ["In Lisbon, Columbus thought about a voyage to Asia.","He looked at a globe and considered the round Earth.","People already knew the Earth was round.","Columbus moved to his map to study a westward route.","He thought the Earth was much smaller than it really is.","He imagined ships sailing west across the sea.","Columbus hoped this route would bring him to Asia."],
}), Object.freeze({
  id: 'court',
  title: 'No, No, Yes!',
  text: 'The king of Portugal said no. The queen and king of Spain said no at first too. After many years, they finally said yes!',
  narration: ["The king of Portugal had already refused Columbus's plan.","Columbus brought his proposal to the rulers of Spain.","Queen Isabella and King Ferdinand said no at first.","After years of waiting, Columbus began to leave.","The queen called him back.","In 1492, Isabella and Ferdinand agreed to support the voyage.","Columbus could now prepare for his journey."],
}), Object.freeze({
  id: 'sail',
  title: 'Three Ships Set Sail',
  text: 'The Niña, the Pinta and the Santa María raised their sails. Nearly ninety sailors set out across the wide sea.',
  narration: ["On 3 August 1492, the ships were ready at Palos.","Sailors made their last preparations at the harbour.","Christopher walked toward the quay.","He signalled to the ships as people waved goodbye.","The Niña, the Pinta and the Santa María raised their sails.","Nearly ninety sailors set out across the wide sea.","The three ships sailed away from Palos."],
}), Object.freeze({
  id: 'deck',
  title: 'Where Is the Land?',
  text: 'Day after day there was only sea. The sailors wanted to go home. Then one night Rodrigo shouted, “Land!”',
  narration: ["Day after day the sailors saw only sea.","Some sailors worried and wanted to go home.","Columbus came to speak with the crew.","He asked them to hold on a little longer.","Birds flew past as the evening grew darker.","Night fell over the open sea.","Then Rodrigo de Triana shouted, “Land!”"],
}), Object.freeze({
  id: 'island',
  title: 'The Island of Guanahani',
  text: 'This island already had a name and a people: the Taíno of Guanahani. They brought parrots and cotton. Columbus thought he had reached Asia.',
  narration: ["The Taíno people already lived on an island they called Guanahani.","A child looks out from the village, where parrots live too.","On 12 October 1492, three unfamiliar ships appeared offshore.","Columbus and a sailor came ashore.","They met the Taíno people who lived there.","The visitors offered beads; Taíno people brought cotton and parrots.","Columbus thought he had reached Asia."],
}), Object.freeze({
  id: 'reef',
  title: 'Help from Guacanagarí',
  text: 'The Santa María ran onto a reef. The Taíno leader Guacanagarí sent his people to save everything on board.',
  narration: ["On Christmas night in 1492, the Santa María sailed near Hispaniola.","The ship ran onto a reef and began to lean.","Columbus came ashore and approached Guacanagarí.","He asked the Taíno leader for help.","Guacanagarí sent his people to help the sailors.","Canoes carried people and cargo from the stranded ship.","The people of Guacanagarí helped save what was aboard."],
}), Object.freeze({
  id: 'unfair',
  title: 'What Was Not Fair',
  text: 'Columbus came back with many settlers. They took away the Taíno people’s freedom and forced them to work, and many fell sick and died. That was wrong.',
  narration: ["Columbus returned with many settlers.","They took away the Taíno people's freedom.","They forced Taíno people to work.","Many Taíno people fell sick and died.","This was wrong and caused great sadness.","In the quiet village, a child goes to their mother.","They hold each other close."],
}), Object.freeze({
  id: 'today',
  title: 'We Are Still Here',
  text: 'Columbus’s voyages changed the world. Taíno descendants still live today. The words “canoe” and “barbecue” come from their language!',
  narration: ["Today, Taíno descendants live in many places.","A family and their neighbors gather in a city park.","They share music and dance together.","The Taíno language gave words to other languages.","The words “canoe” and “barbecue” come from Taíno.","Columbus's voyages changed the world.","Taíno people and culture are still here today."],
}), closing]);
export const metadata = Object.freeze({ id: 'columbus', title: 'Christopher Columbus: Ocean Exploration',
  canvasLabel: 'Christopher Columbus: Ocean Exploration interactive 3D story', scenes });
