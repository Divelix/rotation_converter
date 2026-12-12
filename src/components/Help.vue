<script setup lang="ts">
import { shallowRef } from 'vue'
import { CircleHelp, X } from 'lucide-vue-next'

const dialog = shallowRef<HTMLDialogElement>()
</script>

<template>
  <button aria-label="Help" @click="dialog?.showModal()"><CircleHelp />Help</button>
  <Teleport to="body"
    ><dialog ref="dialog" aria-label="Help">
      <div class="bar">
        <h2>Keyboard shortcuts</h2>
        <button aria-label="Close help" @click="dialog?.close()"><X /></button>
      </div>
      <table>
        <tr class="header-row">
          <td>Action</td>
          <td>Key</td>
        </tr>
        <tr>
          <td>Hold to adjust π/n via wheel</td>
          <td>Alt</td>
        </tr>
        <tr>
          <td>Hold for Y</td>
          <td>Shift</td>
        </tr>
        <tr>
          <td>Hold for Z</td>
          <td>Ctrl</td>
        </tr>
        <tr>
          <td>Focus X axis</td>
          <td>X / S / 1</td>
        </tr>
        <tr>
          <td>Focus Y axis</td>
          <td>Y / D / 2</td>
        </tr>
        <tr>
          <td>Focus Z axis</td>
          <td>Z / F / 3</td>
        </tr>
        <tr>
          <td>Increase π/n step</td>
          <td>Up / K</td>
        </tr>
        <tr>
          <td>Decrease π/n step</td>
          <td>Down / J</td>
        </tr>
        <tr>
          <td>Rotate plus</td>
          <td>Left / H</td>
        </tr>
        <tr>
          <td>Rotate minus</td>
          <td>Right / L</td>
        </tr>
        <tr>
          <td>Switch local rotation</td>
          <td>A / G</td>
        </tr>
        <tr>
          <td>Reset</td>
          <td>Space / R / C</td>
        </tr>
        <tr>
          <td>Undo rotation</td>
          <td>Ctrl/Cmd + Z</td>
        </tr>
        <tr>
          <td>Redo rotation</td>
          <td>Ctrl/Cmd + Shift + Z or Ctrl + Y</td>
        </tr>
      </table>
      <p>
        Enter axis-angle as [x, y, z, angle] with a unit axis in the selected angle units. A
        rotation vector is the axis multiplied by the angle in radians.
      </p>
      <p>
        Euler values are always [X, Y, Z]. Order selects intrinsic turns about moving axes. Use
        radians or degrees. Near gimbal lock (middle angle ±90°), different triples can describe the
        same orientation.
      </p>
      <p>
        Copy uses 0–15 decimals. Paste plain arrays or JSON. NumPy and C++ Eigen are export-only.
        Quaternion input and output follow the selected order, except Eigen always copies WXYZ.
      </p>
      <p>Copy link shares the current rotation at full precision. Open the link to restore it.</p>
      <p>
        In Custom mode enter a positive step up to 360° or 2π radians. Snap shortcuts only adjust
        π/n. Each mode remembers its step.
      </p>
      <p>
        The thin lines labeled X, Y and Z are the fixed reference axes. The thick arms rotate. Drag
        to orbit the camera.
      </p>
      <p>Use the wheel over the preview to rotate the selected axis.</p>
    </dialog></Teleport
  >
</template>
<style scoped>
table {
  border-collapse: collapse;
  width: 100%;
}
td {
  padding: 6px;
  border-bottom: 1px solid var(--line);
}
.header-row {
  color: var(--muted);
  background: var(--page);
}
p {
  margin-top: 14px;
}
</style>
