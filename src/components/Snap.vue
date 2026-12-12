<script setup lang="ts">
import IconPi from './icons/IconPi.vue';
import { useRotation } from '@/composables/useRotation'
const { snapDenom, adjustSnap } = useRotation()
defineProps<{ isAlt: boolean }>()
</script>

<template>
    <div class="label">
        <span>Snap size: </span>
    </div>
    <div class="frac">
        <div class="pi">
            <IconPi :class="{ active: isAlt }" />
        </div>
        <hr :class="{ active_hr: isAlt }">
        <div class="denom" :class="{ active: isAlt }">
            {{ snapDenom }}
        </div>
    </div>
    <div class="buttons">
        <button class="plus" aria-label="Increase snap size" @click="adjustSnap(1)">+</button>
        <button class="minus" aria-label="Decrease snap size" @click="adjustSnap(-1)">-</button>
    </div>
</template>

<style scoped>
.frac {
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 1;
    gap: 0.2em;
    user-select: none;
}

.label {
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
    border-width: 0px;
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