<script setup lang="ts">
import { onUnmounted, provide, ref, shallowRef } from 'vue'
import { useDark } from '@vueuse/core'
import Toast from './components/Toast.vue'
import { createEditors, editorsKey } from './composables/useEditors'
import Vis3D from './components/Vis3D.vue'
import VisControls from './components/VisControls.vue'
import VisMat from './components/VisMat.vue'
import VisQuat from './components/VisQuat.vue'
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
provide("isEdit", editors.isEditing)
onUnmounted(editors.clear)
provide("isAlt", shallowRef(false))
provide("isDark", useDark())

</script>

<template>
  <header>
    <h1>Rotation Converter</h1>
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
      <VisMat />
      <VisQuat />
    </div>
  </main>
  <Toast />
</template>

<style scoped>
header {
  text-align: center;
  line-height: 3;
}

main {
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  align-items: center;
  gap: 15px;
}

.vis {
  padding-left: 55px;
  display: flex;
  place-content: center;
  gap: 1em;
}

.snap {
  display: flex;
  place-content: center;
  align-items: center;
}

.repr {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

@media (min-width: 1280px) {
  main {
    flex-direction: row;
    align-items: center;
    justify-content: space-evenly;
  }

  .vis {
    padding-left: 0px;
  }

  .repr {
    width: auto;
    flex-direction: column;
    align-items: center;
  }
}
</style>