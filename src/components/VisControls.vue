<script setup lang="ts">
import { useEditors } from '@/composables/useEditors'
import { useRotation } from '@/composables/useRotation'
import IconReset from './icons/IconReset.vue'
import CoordControl from './CoordControl.vue'

const { isEditing } = useEditors()
const { isLocal, undo, redo, canUndo, canRedo } = useRotation()
defineEmits<{ reset: [] }>()
</script>

<template>
  <fieldset class="vis_controls" :disabled="isEditing">
    <label class="tooltip">
      <input type="checkbox" aria-label="Local rotation" v-model="isLocal" />
      Local
      <span class="tooltiptext">
        Rotation mode: <br />
        on = local <br />
        off = global
      </span>
    </label>
    <CoordControl axis="x" />
    <CoordControl axis="y" />
    <CoordControl axis="z" />
    <button class="reset" aria-label="Reset rotation and camera" @click="$emit('reset')">
      <IconReset />
    </button>
  </fieldset>
  <div class="history">
    <button :disabled="isEditing || !canUndo" @click="undo">Undo</button>
    <button :disabled="isEditing || !canRedo" @click="redo">Redo</button>
  </div>
</template>

<style scoped>
.vis_controls {
  border: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  align-items: center;
}

.vis_controls .tooltip {
  display: grid;
  justify-items: center;
}

.vis_controls input[type='checkbox'] {
  width: 30px;
  height: 30px;
}

button {
  width: 50px;
  height: 50px;
  text-align: center;
  justify-content: center;
  padding: 10px;
  border-radius: 20%;
  cursor: pointer;
  border: 1px solid var(--c-btn-border);
  background-color: var(--c-btn-bg);
}

.history {
  grid-column: 1 / -1;
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}

.history button {
  width: auto;
  height: auto;
  border-radius: var(--cont-border-radius);
  font: inherit;
  color: var(--c-text-accent);
  padding: 0.5rem 1rem;
}

button:disabled {
  opacity: 0.5;
  cursor: default;
}

button:hover:enabled {
  background-color: var(--c-btn-bg-hover);
}

button:active {
  background-color: var(--c-btn-bg-active);
}

@media (max-width: 580px) {
  .vis_controls {
    flex-direction: row;
  }
}
</style>
