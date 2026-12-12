<script setup lang="ts">
import { ref } from 'vue'

const button = ref<HTMLButtonElement>()
defineExpose({ focus: () => button.value?.focus() })
</script>

<template>
    <button ref="button" type="button"><slot /></button>
</template>

<style scoped>
button:disabled {
    opacity: 0.5;
    cursor: default;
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

button:hover {
    background-color: var(--c-btn-bg-hover);
}

button:active {
    background-color: var(--c-btn-bg-active);
}

</style>
