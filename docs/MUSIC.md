# Music page

`music/` is a page of its own (user, 2027-01-01): it shares `core/` helpers but no story, story shell or
Watch code. Do not touch `core/story-watch.js` or `core/narration.js` for it.

## Rules (user, 2027-01-01)

- Only the song the user uploaded. No other, generated or added music.
- **A song is not published until the user approves that song's publication in so many words.** The
  repository is public, so a commit on any branch publishes it. `music/songs/` is git-ignored except for approved
  songs: `kimci-ceria.mp3` (approved 2027-01-01). Without its file the page says the song is coming. The same rule
  goes for the user's reference pictures.
- The song's second is the only clock. Everything drawn is a function of that second (no state from frame to
  frame, seeded randomness), so pause, seek and replay show the same picture.
- An opening runs before the song (she floats down under a flower and hides in the leaves) and an ending after it (she
  floats away). Their sound effects are made by code (`kimci/sounds.js`), without a melody; nothing is added under the song.
  `FILM` is what is seen, `CLIP` the song; the seconds before the song are negative.
- "Satu, dua, tiga" is the backing singer's: she does not act it out or mouth it.
- At a cut the old shot fades into the new one in half a second (`screen.js`), except where a shot goes on (`flows`). Both
  keep moving: a frozen picture looked stuck, and a band of light in between looked like an empty page (user,
  2027-01-01). `rehearsal` draws every shot once before the film starts.
- The page is not part of the app's offline download (`PAGE_ROOTS` in `scripts/sw-assets.mjs`): it loads when it is opened.
- The app's logo is at the top right.
- Left and right in the words are the viewer's: "kiri" is -x.
- The words are shown like the subtitles of Watch mode and cannot be switched off.
- Not the whole song from one place: each phrase is a new spot and angle of the same clearing, cut on the phrase.
- Animals, butterflies and fairies enliven the place; they do not dance to the music and never cover her.
- Movement follows the words; the beat only helps (knee dips, landings). Flowers lean by the bar. Jumps last about
  half a second, the camera always glides slowly.
- Reduced motion: a still camera and small movements, the song unchanged.

## Kimci

A chibi child: long white hair, blue eyes, white dress with fur trim, two long **rabbit ears** (never feathers or
antennae). The moth wings of the reference picture are left out (not in the user's description).
She has her own rig in `model.js`, because the humanoid builder has no such proportions.

## Files

- `index.html`, `music.css`, `page.js`: the page. `player.js`: Web Audio playback and the clock, with the speaker's
  delay taken off. `screen.js`: draws the film,
  its transitions, the opening veil and the closing heart. `mold.js`: shapes merged into one mesh per part.
- `kimci/song.js`: the beat grid, words and the filmed stretch (`CLIP`, the whole song). Correct a cue here.
  The grid is measured; the word times are estimated from the sung notes and need the user's ear.
- `kimci/shots.js`: eight spots in one clearing and the shots between them. She, her light and the camera move
  together to a shot's spot; `inTheWay` keeps tall scenery out of every line of sight, so a new spot needs no other change.
- `kimci/dance.js`: pose at a second, one set of tracks per part of the song (the second chorus reuses the first).
- `kimci/model.js` (her), `parasol.js` (the flower she floats with), `world.js` (clearing, grass, light), `creatures.js` (animals, butterflies, fairies), `magic.js`
  (beams, fireflies, sparkles, petals, hearts), `film.js` (`show(t, aspect)`).

## Checks

`node --test tests/music.test.mjs`, then `node scripts/generate-sw.mjs`.
