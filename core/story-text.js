// The words of a story in the current language. English is the story's own text; a
// translation is `translations.<code>` on the story module (stories/<id>/lang/<code>.js).
// Whatever a translation lacks stays English.
import { getLanguage, t } from './i18n.js';

export const storyText = story => story?.translations?.[getLanguage()] ?? null;

/** Title, card text, description pages and reading page of a built scene. */
export function sceneText(story, scene) {
  const words = storyText(story), own = words?.scenes?.[scene.id];
  // The closing page's card reads the same in every story, so its words are CORE's.
  const closing = words && scene.reading;
  return {
    title: own?.title ?? (closing ? t('reading.cardTitle') : scene.config.title),
    text: own?.text ?? (closing ? words.reading.cardText ?? t('reading.cardText') : scene.config.text),
    descriptionPages: own?.descriptionPages ?? scene.descriptionPages,
    // Watch mode's subtitles, one line per moment; without them the film shows `text`.
    narration: own?.narration ?? story?.scenes?.find(entry => entry.id === scene.id)?.narration,
    reading: scene.reading && (words?.reading ? { ...scene.reading, ...words.reading } : scene.reading),
  };
}
