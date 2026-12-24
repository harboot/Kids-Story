import { createHearthScene } from './hearth-scene.js';
import { createInvitationScene } from './invitation-scene.js';
import { metadata } from './metadata.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'hearth', build: createHearthScene },
      { id: 'invitation', build: createInvitationScene },
    ] };
  },
};
