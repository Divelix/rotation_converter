# Rotation Converter

Rotation converter is a web page that allows to easily adjust rotation in 3D view and set/get rotation in various mathematical representations.

## Reading the preview

The thin lines labeled X (red), Y (green) and Z (blue) show the fixed reference axes. The thick arms show the rotated frame in the same colors. Drag the preview to orbit the camera without changing the rotation.

## Rotation conventions

Rotations are right-handed and active. They rotate column vectors by multiplication on the left (`v′ = R v`). The display, editors and clipboard use matrix rows and default to quaternion order `[x, y, z, w]`.

For example, starting from identity, click Z+ three times at the default step of π/6. The resulting +90° rotation about Z has matrix

```text
[[0, -1, 0],
 [1,  0, 0],
 [0,  0, 1]]
```

Multiplying by the column vector (1, 0, 0) gives (0, 1, 0), so +X rotates to +Y. The corresponding quaternion is `[0, 0, √0.5, √0.5]`. Negating all four entries represents the same rotation.

**Previously copied matrices** used columns as rows. Pasting an old export now gives the inverse rotation. Transpose the old matrix before pasting to preserve its original orientation.

## Snap size

The axis buttons, rotation keys and wheel over the preview use the same step. Choose **π/n** for fractions of a half turn (n from 1 to 100). Use +/−, Up/K, Down/J or Alt+wheel to adjust the fraction.

Choose **Custom** for a finite positive angle up to 360° or 2π radians. For example, enter 15 in degrees for a π/12 step or 0.5235987755982988 in radians for a π/6 step. Invalid input keeps the last valid step. Switching modes preserves each setting. Fraction adjustment shortcuts are inactive in Custom mode. Changing the step leaves the rotation unchanged.

## Axis-angle and rotation vector

Enter axis-angle as `[x, y, z, angle]` with a unit axis and an angle in radians (default) or degrees. A rotation vector is the unit axis multiplied by the angle in radians. For example, `[0, 0, 1, 1.57080]` and the rotation vector `[0, 0, 1.57080]` both represent approximately +90° about Z.

Display and copy use angles from 0 to π radians (180°). Identity uses `[1, 0, 0, 0]` and the zero vector. A zero axis is valid only for a zero angle. At π, the first nonzero axis component is positive. Opposite quaternion signs give the same axis-angle and rotation vector.

## Euler angles

Enter and copy Euler angles as `[X, Y, Z]` in radians (default) or degrees. The order selector chooses the sequence of intrinsic rotations about moving axes. For example, XYZ (default) turns about X, then the rotated Y, then the rotated Z. It gives the matrix `Rx(X) Ry(Y) Rz(Z)`. Changing the order or units keeps the orientation and updates the displayed angles. The Euler and axis-angle editors have independent unit selectors.

Different triples can represent the same orientation. Near gimbal lock, when the middle turn approaches ±90°, the outer angles can change sharply. At the singularity, Three.js sets one of them to zero.

## Copy formats and quaternion order

Copy a plain array (default), compact JSON, a NumPy expression using `np.array`, or a C++ Eigen expression. The last two are export-only. Eigen uses row-wise matrix initialization, `Quaterniond(w, x, y, z)`, and numeric vectors for axis-angle, rotation vector and Euler values in the displayed units.

The quaternion order selector controls display, input, and array, JSON and NumPy output. Select XYZW (default) or WXYZ. Eigen always takes WXYZ. Changing format, order or copy precision leaves the stored orientation alone.

Choose 0–15 decimal places for copies. Low precision can make pasted rotations fail validation. Editors always open with plain arrays at five decimals, the default copy precision.

## Sharing a rotation

Select **Copy link** to share the current orientation. The URL fragment uses `#v1=x,y,z,w` with the full-precision normalized quaternion, independent of export format, ordering and precision. Opening the link or navigating between fragments restores that rotation. Invalid links leave the current rotation unchanged. Finish editing before following a link in the same tab.

## Undo and redo

Undo the last rotation with **Ctrl+Z** or **Cmd+Z**. Redo with **Ctrl+Shift+Z**, **Cmd+Shift+Z** or **Ctrl+Y**. In an editor these shortcuts work on the draft.

The app remembers up to 100 orientation changes per tab, starting from identity or the rotation in the opening link. Steps, applied edits, reset and valid link navigation enter history. A new rotation clears redo. Undo leaves the camera, selected axis, snap size, rotation mode and display settings alone.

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
