# Kids Story

Kids Story is a landscape-only interactive 3D story for young children. Each story is
told in a few scenes. Drag across the screen to turn a scene all the way around, and
tap the characters and objects to see them react: fish blow bubbles, the octopus
waves all of its tentacles.

The first story is **Little Mermaid**. Scene 1 shows her life under the sea with
fish, crabs, starfish, an octopus and her two older sisters.

## Status

Stage 1 (foundation) is in place: the CORE modules copied from
[Kids-World](https://github.com/harboot/Kids-World) and their tests. The story shell,
the first scene and the offline PWA follow in the next stages.

## Development

The project uses native JavaScript modules and vendored Three.js and needs WebGL 2.
There is no build step. Tests need Node.js 22.

```sh
node --test
python3 -m http.server 8080
```

- [Repository instructions](AGENTS.md)
- [CORE source and local changes](core/SOURCE.md)
