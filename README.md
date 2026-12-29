# Kids Story

An interactive 3D story app for young children, in landscape and portrait. Pick a story under
Choose Story; each story is told in short scenes. Drag to turn a scene, tap characters and
objects to see them react. The stories are listed in `stories/catalog.js`.

Live site: https://harboot.github.io/Kids-Story/ (deployed by hand with the
"Deploy to GitHub Pages" workflow). The workflow picks the tests by itself from what
changed since the last release:

- only pictures, CSS or notes: no tests, it deploys at once;
- one or more stories: a quick test of those stories;
- CORE or the app shell: the full test.

Model page: `racing-duck.html` (no link from the app) shows the racing duck alone, turned by dragging.

Status page: `status.html` on the live site (no link from the app, not kept offline) shows the
totals and, per story, scenes, AR scenes, files, sizes and the last update. Its Music
button plays the first five seconds or so of every scene's music, one after another. Its figures
(`status.json`) are made at every deploy by `scripts/build-status.mjs`; to see it locally run
`node scripts/build-status.mjs .` first.

## Structure

- `story.js` registers the stories; `core/story-shell.js` plays one story.
- `core/story-scene.js` is the scene template (`createStoryScene(...).complete({ tapTargets, update, reset, unload, music })`).
- `core/story-picker.js` renders Choose Story; `core/story-framing.js` adapts the camera to portrait.
- `core/story-intro.js` plays each scene's opening cinematic from camera keys in the scene (replay button on the story card).
- `core/tap-focus.js` moves the camera 30% toward a tapped object while it reacts, then back (further for a small object, and 50% on a double tap); a tap on anything else in the scene moves it toward that point too.
- `core/scene-orbit.js` turns the camera around the scene when the child drags.
- `core/tap-reactions.js` runs short, repeatable tap reactions.
- `core/scene-loader.js` builds one scene at a time and disposes it on leave.
- `stories/<story-id>/` holds a story's `metadata.js`, `index.js` and scene modules.
- `stories/<story-id>/SCENES.md` holds the story's rules, decisions and code notes.

## Links for testing

- `?story=<id>&scene=<scene id>` opens a scene (ids in the story's `metadata.js`).
- `&view=drone` shows a top-down map: tap a surface to read its coordinates, then **Start
  Camera** to look round from there; **Top View** returns to the map.
- `&view=fps` shows the frame rate meter.
- `&arDebug=1` shows AR status, see [docs/AR.md](docs/AR.md).

## Development

The project uses native JavaScript modules and vendored Three.js and needs WebGL 2.
Development runs directly from the source files; install the pinned dev dependency with
`npm ci` before running tests. Tests need Node.js 22.
Deployment bundles a disposable site copy with esbuild (one lazy entry per story,
shared chunks and separate score-worker/music entries) before generating the published
service worker. Source modules stay separate in git; the published status page counts
shared chunks with CORE.

```sh
node scripts/test-plan.mjs quick   # only what changed since origin/main
node --test                        # everything
python3 -m http.server 8080
```

After changing any runtime file (HTML, CSS, JS, images), regenerate the offline
service worker with `node scripts/generate-sw.mjs`; a test fails while `sw.js` is
out of date. The service worker is not registered on localhost. App icons come
from `python3 scripts/make-icons.py`.

- [Repository instructions](AGENTS.md)
- [CORE source and local changes](core/SOURCE.md)
- [Adding a new story](docs/NEW-STORY.md)
- [AR](docs/AR.md)
