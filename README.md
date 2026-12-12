# Rotation Converter

Convert between **rotation matrices, quaternions, axis-angle, rotation vectors and Euler angles** in your browser. Edit any one of them and watch the 3D preview and the other four update together.

**[Open Rotation Converter](https://divelix.github.io/rotation_converter/)** · [Try a 30° turn around Z](https://divelix.github.io/rotation_converter/#v1=0,0,0.25881904510252074,0.9659258262890683)

<p align="center">
  <img src="docs/desktop.png" width="71%" alt="Desktop view of a 30° turn around Z with all five representations">
  <img src="docs/mobile.png" width="25%" alt="The same rotation on a phone in dark mode">
</p>

## Try your first conversion

1. On the **Axis-angle** card, select **Degrees**, then tap the pencil.
2. Paste `[0, 0, 1, 30]` and select **Apply**. The first three numbers define the Z axis. The last is the angle.
3. On **Quaternion**, keep **XYZW** selected and tap the copy icon. With the default precision, you’ll get `[0.00000, 0.00000, 0.25882, 0.96593]`.

Already have a matrix or quaternion? Use the pencil on that card instead. Paste a plain array or JSON. For a nonzero quaternion with a length other than one, review the unit quaternion preview and select **Normalize**.

## Explore the rotation

- **Drag the preview** to orbit the camera. The thin labeled lines are the fixed axes. The thick arms show the rotated frame.
- **Tap − or +** beside X, Y or Z. **Local** turns around the moving axes. **Global** turns around the fixed axes.
- **Set the step** with π/n (default π/6, or 30°) or choose **Custom** for a positive angle up to 360° or 2π radians.
- **Tap a card title** to collapse it. Use the moon or sun in the header to switch themes.

## Copy or share

Open **Copy settings** to choose a plain array, JSON, NumPy or C++ Eigen and set 0–15 decimal places. NumPy and Eigen are export-only. Keep at least five decimals if you plan to paste values back in, since rounding can cause validation errors.

Use **Copy link** in the header to share the orientation at full precision. The link stores the quaternion in the URL and leaves display and export preferences up to the recipient.

## Rotation conventions

Rotations are right-handed and active. A matrix acts on a column vector as `v′ = R v`. A positive 90° turn around Z takes +X to +Y.

| Representation | What to enter |
| --- | --- |
| Rotation matrix | Three rows of an orthonormal 3×3 matrix with determinant +1 |
| Quaternion | A unit quaternion in **XYZW** (default) or **WXYZ** order. Eigen always exports WXYZ |
| Axis-angle | `[x, y, z, angle]` with a unit axis and an angle in radians or degrees |
| Rotation vector | The unit axis multiplied by the angle in radians |
| Euler angles | `[X, Y, Z]` in radians or degrees. The order selector changes the intrinsic rotation sequence, while the input stays in X, Y, Z order |

<details>
<summary>Why might the numbers change after conversion?</summary>

- A quaternion and its negative describe the same rotation.
- Axis-angle and rotation vector output use the shortest turn, from 0 to π radians. At zero rotation, the axis defaults to X.
- Several Euler triples can give the same orientation. Near gimbal lock, a small rotation can change the outer angles sharply.
- If you saved a matrix from an older version that copied columns as rows, transpose it before pasting.

</details>

<details>
<summary>Keyboard and mouse shortcuts</summary>

| Action | Shortcut |
| --- | --- |
| Select X, Y or Z | X / Y / Z, S / D / F or 1 / 2 / 3 |
| Temporarily use Y or Z | Hold Shift or Ctrl, respectively |
| Rotate positive / negative | ← / →, H / L or scroll over the preview |
| Increase / decrease the π/n step | ↑ / ↓, K / J or Alt + scroll |
| Toggle Local / Global | A or G |
| Reset rotation and camera | Space, R or C |
| Undo | Ctrl+Z or Cmd+Z |
| Redo | Ctrl+Shift+Z, Cmd+Shift+Z or Ctrl+Y |

Inside an editor, undo and redo affect the draft. You can also find these shortcuts under **⋯ → Help**.

</details>

## Run locally

Install [Bun](https://bun.sh/) and run these commands from the repository root.

```sh
bun install --frozen-lockfile
bun run dev
```

Open [the local app](http://localhost:5173/rotation_converter/). To verify changes, run `bun run lint`, `bun run format:check`, `bun test` and `bun run build`.

Built with Vue 3, TypeScript, Three.js, Lucide and Vite. [MIT license](LICENSE).
