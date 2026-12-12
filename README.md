# Kids Story

Kids Story is a landscape-only interactive 3D story for young children. Each story is
told in a few scenes. Drag across the screen to turn a scene all the way around, and
tap the characters and objects to see them react: fish blow bubbles, the octopus
waves all of its tentacles.

The first story is **Little Mermaid**. Scene 1 shows her life under the sea with
fish, crabs, starfish, an octopus and her two older sisters.

## Status

- Stage 1: CORE modules copied from [Kids-World](https://github.com/harboot/Kids-World).
- Stage 2: story shell with the story card, 360° finger-drag rotation, scene
  navigation and a test scene with a starfish that reacts to taps.

The full undersea scene and the offline PWA follow in the next stages.

## Structure

- `story.js` registers the stories; `core/story-shell.js` plays one story.
- `core/story-scene.js` is the scene template (`createStoryScene(...).complete({ tapTargets, update, reset, unload })`).
- `core/scene-orbit.js` turns the camera around the scene when the child drags.
- `core/tap-reactions.js` runs short, repeatable tap reactions.
- `core/scene-loader.js` builds one scene at a time and disposes it on leave.
- `stories/<story-id>/` holds a story's `metadata.js`, `index.js` and scene modules.

Open a scene directly with `?story=little-mermaid&scene=under-the-sea`. Add
`&view=fps` for the frame meter. Arrow keys also turn the scene.

## Development

The project uses native JavaScript modules and vendored Three.js and needs WebGL 2.
There is no build step. Tests need Node.js 22.

```sh
node --test
python3 -m http.server 8080
```

- [Repository instructions](AGENTS.md)
- [CORE source and local changes](core/SOURCE.md)
