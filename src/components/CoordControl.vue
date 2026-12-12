<script setup lang="ts">
import { Plus, Minus } from 'lucide-vue-next'
import { useRotation } from '@/composables/useRotation'
import type { Axis } from '@/types'

defineProps<{ axis: Axis }>()
const { currAxis, rotate } = useRotation()
</script>

<template>
  <div :style="{ '--axis': 'var(--c-' + axis + ')' }" :class="{ active: axis === currAxis }">
    <button :aria-label="'Rotate ' + axis.toUpperCase() + ' negative'" @click="rotate(-1, axis)">
      <Minus />
    </button>
    <span>{{ axis.toUpperCase() }}</span>
    <button :aria-label="'Rotate ' + axis.toUpperCase() + ' positive'" @click="rotate(1, axis)">
      <Plus />
    </button>
  </div>
</template>
<style scoped>
div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: color-mix(in srgb, var(--axis) 8%, var(--panel));
  color: var(--axis);
  border-radius: 10px;
  font-weight: 700;
}
.active {
  box-shadow: inset 0 0 0 1.5px var(--axis);
}
button {
  color: inherit;
  flex: 1;
  min-height: 44px;
}
button:hover:enabled {
  color: inherit;
  background: color-mix(in srgb, var(--axis) 12%, transparent);
}
@container (max-width:319px) {
  div {
    flex-wrap: wrap;
  }
  span {
    order: -1;
    text-align: center;
    width: 100%;
    padding-top: 3px;
  }
  button {
    min-width: 50%;
  }
}
</style>
