<script setup lang="ts">
import { useEditors } from '@/composables/useEditors'
import { useRotation } from '@/composables/useRotation'
import { Undo2, Redo2, RotateCcw, Move3d } from 'lucide-vue-next'
import CoordControl from './CoordControl.vue'

const { isEditing } = useEditors()
const { undo, redo, canUndo, canRedo } = useRotation()
defineEmits<{ reset: [] }>()
</script>

<template>
  <section class="panel">
    <div class="bar">
      <Move3d />
      <h2>3D preview</h2>
      <button aria-label="Undo" title="Undo" :disabled="isEditing || !canUndo" @click="undo">
        <Undo2 />
      </button>
      <button aria-label="Redo" title="Redo" :disabled="isEditing || !canRedo" @click="redo">
        <Redo2 />
      </button>
      <button
        aria-label="Reset rotation and camera"
        title="Reset rotation and camera"
        :disabled="isEditing"
        @click="$emit('reset')"
      >
        <RotateCcw />
      </button>
    </div>
    <slot />
    <fieldset class="axes" :disabled="isEditing">
      <CoordControl axis="x" /><CoordControl axis="y" /><CoordControl axis="z" />
    </fieldset>
  </section>
</template>
<style scoped>
section {
  padding: 0 16px 16px;
  container-type: inline-size;
}
.bar {
  min-height: 56px;
}
.bar > svg {
  color: var(--accent);
  margin-right: 8px;
}
.axes {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
@media (max-width: 700px) {
  section {
    padding: 0 10px 10px;
  }
  .axes {
    gap: 6px;
  }
  .bar {
    min-height: 48px;
  }
}
</style>
