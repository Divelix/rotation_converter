<script setup lang="ts">
import { ref, watch } from 'vue'
import IconPi from './icons/IconPi.vue'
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
    Snap
    <select aria-label="Snap mode" v-model="snapMode">
      <option value="fraction">π/n</option>
      <option value="custom">Custom</option>
    </select>
  </label>
  <template v-if="snapMode === 'fraction'">
    <div class="frac">
      <div class="pi">
        <IconPi :class="{ active: isAlt }" />
      </div>
      <hr :class="{ active_hr: isAlt }" />
      <div class="denom" :class="{ active: isAlt }">{{ snapDenom }}</div>
    </div>
    <div class="buttons">
      <button class="plus" aria-label="Increase snap size" @click="adjustSnap(1)">+</button>
      <button class="minus" aria-label="Decrease snap size" @click="adjustSnap(-1)">-</button>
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
input,
select {
  color: var(--c-text-accent);
  background: var(--c-btn-bg);
  border: 1px solid var(--c-btn-border);
  border-radius: 6px;
  padding: 0.3em;
  font: inherit;
}

input {
  width: 6em;
}
small {
  flex-basis: 100%;
  text-align: center;
}
.frac {
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1;
  gap: 0.2em;
  user-select: none;
}

.pi {
  width: 15px;
  height: 15px;
}

hr {
  width: 100%;
  border: 1px solid var(--c-text-main);
}

.active_hr {
  border-color: var(--c-text-accent);
}

.active {
  color: var(--c-text-accent);
}

.buttons {
  display: flex;
}

button {
  min-width: 44px;
  min-height: 32px;
  font-size: 12pt;
  cursor: pointer;
  color: var(--c-text-main);
  border: 1px solid var(--c-btn-border);
  background-color: var(--c-btn-bg);
}

button:hover {
  background-color: var(--c-btn-bg-hover);
}

button:active {
  background-color: var(--c-btn-bg-active);
}

.plus {
  border-radius: 16px 0 0 16px;
}

.minus {
  border-radius: 0 16px 16px 0;
}
</style>
