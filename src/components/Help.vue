<script setup lang="ts">
import { shallowRef } from 'vue'
import IconQuestion from './icons/IconQuestion.vue'

const active = shallowRef(false)
</script>

<template>
  <div class="help btn">
    <button aria-label="Help" :aria-expanded="active" @click="active = !active">
      <IconQuestion />
    </button>
  </div>
  <div class="help content" v-if="active">
    <div class="hotkeys">
      <h2>Hotkeys</h2>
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
    </div>
    <div>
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
    </div>
  </div>
</template>

<style scoped>
button {
  width: 50px;
  height: 50px;
  padding: 0 15px 0 15px;
  border: 1px solid var(--c-btn-border);
  background-color: var(--c-btn-bg);
  border-radius: 50%;
  cursor: pointer;
  z-index: 2;
}

button:hover {
  background-color: var(--c-btn-bg-hover);
}

button:active {
  background-color: var(--c-btn-bg-active);
}

.content {
  position: absolute;
  z-index: 2;
  top: 100%;
  right: 0;
  width: min(100%, 420px);
  max-height: 70dvh;
  overflow: auto;
  color: var(--c-text-help);
  border-radius: var(--cont-border-radius);
  border: 1px solid var(--c-table-border);
  background-color: var(--c-table-bg);
  padding: 12px;
  display: flex;
  flex-direction: column;
}

table {
  width: 100%;
  border-collapse: collapse;
  line-height: 1;
  color: var(--c-text-help);
}

.header-row {
  color: var(--c-text-accent);
  background-color: var(--c-table-header);
}

td {
  border: 1px solid var(--c-table-border);
  padding: 10px;
}
</style>
