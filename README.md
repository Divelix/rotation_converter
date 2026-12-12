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

## Axis-angle and rotation vector

Enter axis-angle as `[x, y, z, angle]` with a unit axis and an angle in radians. A rotation vector is the unit axis multiplied by that angle. For example, `[0, 0, 1, 1.57080]` and the rotation vector `[0, 0, 1.57080]` both represent approximately +90° about Z.

Display and copy use angles from 0 to π. Identity uses `[1, 0, 0, 0]` and the zero vector. A zero axis is valid only for a zero angle. At π, the first nonzero axis component is positive. Opposite quaternion signs give the same axis-angle and rotation vector.

## Tech stack
- Vue 3 Composition API
- TypeScript
- Vite
- Bun

## Contribution
### Local development

Install [Bun](https://bun.sh/) (CI uses 1.3.11). From the repository root, run `bun install --frozen-lockfile` to install dependencies.

- Run `bun run dev` and open [the converter](http://localhost:5173/rotation_converter/).
- Run `bun run lint` to check Vue and TypeScript with ESLint.
- Run `bun run format:check` to check formatting or `bun run format` to apply Prettier.
- Run `bun test` to check the rotation conversions and input validation.
- Run `bun run build` to type-check the app and build it into `dist/`.

### Optional VS Code dev container

1. Install VSCode
1. Install these VS Code extensions
    - ms-azuretools.vscode-docker
    - ms-vscode-remote.remote-containers
    - Vue.volar
1. `Ctrl+Shift+P` -> `Reopen in container`
1. `bun run dev` (inside devcontainer terminal)
