# Poke Voxel

A browser-based voxel Pokémon prototype built with React, Three.js, and TypeScript.

## Cobblemon content

The imported roster and assets are generated from the Cobblemon source checkout. The current import includes the 905 species marked `implemented: true` in its source data, with their models, textures, animations, resolver-selected shiny variants, and texture layers. Bounsweet and Pyukumuku do not have source animation files; 120 other species in that source revision are not marked implemented and have no complete model/texture set.

The import preserves source asset and license files. Source revision and import counts are recorded in [the source manifest](./src/assets/cobblemon/source/source-manifest.json).

To regenerate the data and assets from a Cobblemon checkout:

```sh
bun run import:cobblemon /path/to/cobblemon
```

Species and asset manifests are generated in `src/data/`; imported source files are stored under `src/assets/cobblemon/source/` and loaded on demand by the game. A production build copies these assets into the output.

Ambient effects are placed in world space: fireflies appear in meadows at night, leaves fall around trees in autumn, and subtle dust drifts over dry beaches. Rain and snow remain weather effects.

## Development

```sh
bun install
bun run dev
```

Run `bun run lint`, `bun test`, and `bun run build` to validate the project.

## Local setup and launch

On Linux or macOS, install [Bun](https://bun.sh), then run:

```sh
./setup.sh
./start.sh
```

The setup script installs locked dependencies and builds the production app. The launch script starts the production server; it listens on port `3000` by default. To use another port, set `PORT`, for example `PORT=8080 ./start.sh`. For development with hot reload, use `bun run dev`.
