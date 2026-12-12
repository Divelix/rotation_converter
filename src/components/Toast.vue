<script setup lang="ts">
import { useEditors } from '@/composables/useEditors'

const { toast } = useEditors()
</script>

<template>
  <div class="toast-wrapper" role="status" aria-live="polite" aria-atomic="true">
    <div v-if="toast" :key="toast.id" class="toast" :class="{ error: toast.error }">
      {{ toast.message }}
    </div>
  </div>
</template>

<style scoped>
.toast-wrapper {
  position: fixed;
  pointer-events: none;
  z-index: 3;
  left: 50%;
  bottom: calc(20px + env(safe-area-inset-bottom));
  width: max-content;
  max-width: 90vw;
  transform: translate(-50%, 0);
}

.toast {
  background-color: #222b41;
  color: #fff;
  padding: 10px 16px;
  border-radius: 10px;
  text-align: center;
  max-width: 400px;
  margin: 0 auto;
}

.error {
  background-color: #a12020;
}
</style>
