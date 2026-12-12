# Rotation Converter

Rotation converter is a web page that allows to easily adjust rotation in 3D view and set/get rotation in various mathematical representations.

## Rotation conventions

Rotations are right-handed and active. They rotate column vectors by multiplication on the left (`v′ = R v`). The display, editors and clipboard use matrix rows and quaternion order `[x, y, z, w]`.

For example, starting from identity, click Z+ three times at the default step of π/6. The resulting +90° rotation about Z has matrix

```text
[[0, -1, 0],
 [1,  0, 0],
 [0,  0, 1]]
```

Multiplying by the column vector (1, 0, 0) gives (0, 1, 0), so +X rotates to +Y. The corresponding quaternion is `[0, 0, √0.5, √0.5]`. Negating all four entries represents the same rotation.

**Previously copied matrices** used columns as rows. Pasting an old export now gives the inverse rotation. Transpose the old matrix before pasting to preserve its original orientation.

## Tech stack
- Vue 3 Composition API
- TypeScript
- Vite
- Bun

## Contribution
### How to run
1. Install VSCode
1. Install VSCode Extentions:
    - ms-azuretools.vscode-docker
    - ms-vscode-remote.remote-containers
    - Vue.volar
1. `Ctrl+Shift+P` -> `Reopen in container`
1. `bun run dev` (inside devcontainer terminal)
