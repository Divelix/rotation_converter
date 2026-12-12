<script setup lang="ts">
import { ref, watch } from 'vue'
import { Plus, Minus } from 'lucide-vue-next'
import { useRotation } from '@/composables/useRotation'
import { fromRadians, type AngleUnit } from '@/utils/angles'

const { snapDenom, snapMode, customStep, setCustomStep, adjustSnap } = useRotation()
defineProps<{ isAlt: boolean }>()

const unit = ref<AngleUnit>('degrees')
const invalid = ref(false)
const draft = ref('')

function inputStep(event: Event) {
  if (event.target instanceof HTMLInputElement) {
    draft.value = event.target.value
    invalid.value = !setCustomStep(event.target.valueAsNumber, unit.value)
  }
}

watch([unit, snapMode], () => {
  const angle = fromRadians(customStep.value, unit.value)
  draft.value = String(unit.value === 'degrees' ? Number(angle.toPrecision(15)) : angle)
  invalid.value = false
})
</script>

<template>
  <label>
    <span class="caption">Snap</span>
    <select aria-label="Snap mode" v-model="snapMode">
      <option value="fraction">π/n</option>
      <option value="custom">Custom</option>
    </select>
  </label>
  <template v-if="snapMode === 'fraction'">
    <div class="buttons" :class="{ active: isAlt }">
      <button aria-label="Decrease snap size" @click="adjustSnap(-1)"><Minus /></button>
      <span>π/{{ snapDenom }}</span>
      <button aria-label="Increase snap size" @click="adjustSnap(1)"><Plus /></button>
    </div>
  </template>
  <template v-else>
    <input
      :key="unit"
      aria-label="Custom snap angle"
      :aria-invalid="invalid"
      type="number"
      required
      step="any"
      :max="fromRadians(2 * Math.PI, unit)"
      :value="draft"
      @input="inputStep"
    />
    <select aria-label="Snap units" v-model="unit">
      <option value="degrees">°</option>
      <option value="radians">rad</option>
    </select>
    <small v-if="invalid" role="alert"
      >Enter a positive angle up to {{ unit === 'degrees' ? '360°' : '2π radians' }}. The last valid
      step is still active.</small
    >
  </template>
</template>

<style scoped>
label,
.buttons {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--muted);
}
.buttons {
  gap: 0;
  border: 1px solid var(--line);
  border-radius: 9px;
}
.buttons span {
  min-width: 34px;
  text-align: center;
  color: var(--ink);
  font-weight: 600;
}
.active {
  border-color: var(--accent);
}
input {
  width: 6em;
  font-size: 16px;
}
small {
  flex-basis: 100%;
  text-align: center;
  color: var(--c-error);
}
@container (max-width:410px) {
  .caption {
    display: none;
  }
  label select {
    padding-inline: 3px;
  }
  input {
    width: 5em;
  }
}
</style>
