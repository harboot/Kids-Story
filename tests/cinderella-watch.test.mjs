import story from '../stories/cinderella/index.js';
import { hearthGround } from '../stories/cinderella/hearth-scene.js';
import { invitationGround } from '../stories/cinderella/invitation-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, {
  hearth: { ground: hearthGround },
  invitation: { ground: invitationGround },
}, { hero: 'Cinderella', characters: ['Cinderella', 'Prunella', 'Marigold', 'Stepmother', 'Palace horse'] });
