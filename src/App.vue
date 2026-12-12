<script setup lang="ts">
import { onUnmounted, provide, ref } from 'vue'
import { darkModeKey } from './composables/useTheme'
import { useDark } from '@vueuse/core'
import Toast from './components/Toast.vue'
import { createEditors, editorsKey } from './composables/useEditors'
import Vis3D from './components/Vis3D.vue'
import VisControls from './components/VisControls.vue'
import ExportSettings from './components/ExportSettings.vue'
import VisMat from './components/VisMat.vue'
import VisAxisAngle from './components/VisAxisAngle.vue'
import VisEuler from './components/VisEuler.vue'
import VisQuat from './components/VisQuat.vue'
import RotationLink from './components/RotationLink.vue'
import Help from './components/Help.vue'
import Links from './components/Links.vue'
import ColorMode from './components/ColorMode.vue'

import { createRotation, rotationKey } from './composables/useRotation'

const rotation = createRotation()
const viewport = ref<InstanceType<typeof Vis3D> | null>(null)
function reset() {
  rotation.reset()
  viewport.value?.resetCamera()
}

provide(rotationKey, rotation)
const editors = createEditors()
provide(editorsKey, editors)
onUnmounted(editors.clear)
provide(darkModeKey, useDark())
</script>

<template>
  <header>
    <h1>Rotation Converter</h1>
    <RotationLink />
    <Help />
    <Links />
    <ColorMode />
  </header>

  <main>
    <div class="vis">
      <Vis3D ref="viewport" @reset="reset" />
      <VisControls @reset="reset" />
    </div>
    <div class="repr">
      <ExportSettings />
      <VisMat />
      <VisQuat />
      <VisAxisAngle />
      <VisEuler />
    </div>
  </main>
  <Toast />
</template>

<style scoped>
header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 1rem 0;
  text-align: center;
}

h1 {
  margin-right: auto;
  font-size: clamp(1.5rem, 5vw, 2rem);
}

main,
.repr {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.vis {
  display: grid;
  width: min(100%, 566px);
  gap: 1rem;
  grid-template-columns: minmax(0, 1fr) auto;
}

.repr {
  width: min(100%, 566px);
  align-items: stretch;
}

@media (max-width: 580px) {
  h1 {
    width: 100%;
  }

  .vis {
    grid-template-columns: minmax(0, 500px);
    justify-content: center;
  }
}

@media (min-width: 1180px) {
  main {
    flex-direction: row;
    justify-content: space-evenly;
    align-items: flex-start;
  }
}
</style>
