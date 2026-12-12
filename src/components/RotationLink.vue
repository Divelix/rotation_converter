<script setup lang="ts">
import { Link2 } from 'lucide-vue-next'
import { onMounted } from 'vue'
import { useEventListener } from '@vueuse/core'
import { useEditors } from '@/composables/useEditors'
import { useRotation } from '@/composables/useRotation'
import { parseRotationHash, rotationLink } from '@/utils/rotationLink'

const { quat, applyRotation, initializeRotation } = useRotation()
const { copy, isEditing, notify, clear } = useEditors()

function copyLink() {
  copy(rotationLink(window.location.href, quat.value), 'rotation link')
}

function loadRotation(initial = false) {
  const hash = window.location.hash
  if (!hash) return
  const result = parseRotationHash(hash)
  if ('error' in result) {
    notify(`Invalid rotation link. ${result.error}`, true)
  } else if (isEditing.value) {
    notify('Link ignored. Finish editing before opening a rotation link.', true)
  } else {
    clear()
    if (initial) initializeRotation(result.quaternion)
    else applyRotation(result.quaternion)
  }
}

onMounted(() => loadRotation(true))
useEventListener(window, 'hashchange', () => loadRotation())
</script>

<template>
  <button
    class="share"
    aria-label="Copy link"
    title="Copy link"
    :disabled="isEditing"
    @click="copyLink"
  >
    <Link2 /><span>Copy link</span>
  </button>
</template>
<style scoped>
.share {
  color: var(--accent);
}
@media (min-width: 701px) {
  .share {
    padding: 0 12px;
    border: 1px solid var(--line);
    background: var(--panel);
    margin-right: 8px;
  }
  .share:hover {
    background: var(--hover);
  }
}
@media (max-width: 700px) {
  span {
    display: none;
  }
}
</style>
