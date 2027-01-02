// The stars of every mini game: three that fill up during play, and the card after a round.
// What a game counts earns 1, 2 or 3 stars; a round without one still ends in a kind film.
import { t } from '../../core/i18n.js';

export const starsFor = (count, goals) => goals.filter(goal => count >= goal).length;
/** How full each star is, 0 to 1: one star after the other. */
export const starFill = (count, goals) => goals.map((goal, i) => {
  const from = goals[i - 1] ?? 0;
  return Math.min(1, Math.max(0, (count - from) / (goal - from)));
});
/** What the card says after a round. */
export function resultWords(name, count, goals, say = t) {
  const stars = starsFor(count, goals), words = [say(count ? name + '.result' : 'minigame.again', { count })];
  if (count && stars < goals.length) words.push(say(stars ? 'minigame.next' : 'minigame.first', { count: goals[stars] - count }));
  return { stars, heading: say('minigame.stars' + stars), message: words.join(' ') };
}

/**
 * name: the game's words in core/lang/ (`instructions`, `counted`, `result`). goals: what 1, 2 and 3 stars ask for.
 * onStar(stars): a star was earned during play. The page has #goal, #stars, #tally, #medal, #heading and #message.
 */
export function createStars({ name, goals, onStar = () => {} }) {
  const $ = id => document.getElementById(id);
  const row = () => goals.map(() => { const star = document.createElement('i'); star.className = 'star'; return star; });
  const small = row();
  let shown = null, earned = 0;
  $('stars').replaceChildren(...small);
  $('message').textContent = t(name + '.instructions', { goal: goals[0] });
  return {
    /** The count so far; 0 begins again. */
    show(count) {
      if (count === shown) return;
      shown = count;
      const stars = starsFor(count, goals), fill = starFill(count, goals);
      small.forEach((star, i) => { star.style.setProperty('--fill', fill[i]); star.dataset.on = String(i < stars); });
      $('tally').textContent = stars < goals.length ? count + '/' + goals[stars] : String(count);
      $('goal').setAttribute('aria-label', `${t(name + '.counted')}: ${count} · ${t('minigame.earned', { count: stars })}`);
      const more = stars > earned; earned = stars;
      if (more) onStar(stars);
    },
    /** The card after a round: big stars, and how many more the next one asks for. */
    result(count) {
      const { stars, heading, message } = resultWords(name, count, goals), big = row();
      big.forEach((star, i) => { star.dataset.on = String(i < stars); star.style.setProperty('--fill', i < stars ? 1 : 0); star.style.animationDelay = .15 + i * .3 + 's'; });
      $('medal').replaceChildren(...big); $('heading').textContent = heading; $('message').textContent = message;
    },
  };
}
