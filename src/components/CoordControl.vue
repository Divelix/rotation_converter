<script setup lang="ts">
import { useRotation } from '@/composables/useRotation'
import type { Axis } from '@/types'

defineProps<{ axis: Axis }>()
const { currAxis, rotate } = useRotation()
</script>

<template>
    <div class="axis_container" :class="[axis, { active: axis === currAxis }]">
        <button class="plus" :aria-label="'Rotate ' + axis.toUpperCase() + ' positive'" @click="rotate(1, axis)">+</button>
        <div class="label">
            <span>{{ axis.toUpperCase() }}</span>
        </div>
        <button class="minus" :aria-label="'Rotate ' + axis.toUpperCase() + ' negative'" @click="rotate(-1, axis)">-</button>
    </div>
</template>

<style scoped>
div {
    font-size: 16pt;
    display: flex;
    flex-direction: column;
    text-align: center;
}

.axis_container {
    border-radius: 24px;
    width: 44px;
}

.active {
    box-shadow: 0 0 0 3px var(--c-text-accent);
}

button {
    font-size: 24pt;
    padding-left: 10px;
    padding-right: 10px;
    color: black;
    min-height: 44px;
    border-width: 0px;
    cursor: pointer;
}

.plus {
    border-radius: 50% 50% 0% 0%;
}

.minus {
    border-radius: 0% 0% 50% 50%;
}

.label span {
    color: var(--c-text-accent);
}

.x .label {
    background-color: var(--c-bg-quat-x);
}

.x button {
    background-color: var(--c-x);
}

.y .label {
    background-color: var(--c-bg-quat-y);
}

.y button {
    background-color: var(--c-y);
}

.z .label {
    background-color: var(--c-bg-quat-z);
}

.z button {
    color: white;
    background-color: var(--c-z);
}
</style>