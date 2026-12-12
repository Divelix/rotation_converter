<script setup lang="ts">
import { Box, Ellipsis } from 'lucide-vue-next'
import { onClickOutside } from '@vueuse/core'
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

const menu = ref<HTMLDetailsElement>()
function hideMenu() {
  if (menu.value) menu.value.open = false
}
onClickOutside(menu, hideMenu)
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
  <header class="bar">
    <span class="logo"><Box /></span>
    <h1>Rotation Converter</h1>
    <RotationLink />
    <ColorMode />
    <details ref="menu" @keydown.esc="hideMenu">
      <summary aria-label="More options"><Ellipsis /></summary>
      <div class="actions panel" @click="hideMenu"><Help /><Links /></div>
    </details>
  </header>
  <main>
    <div class="left">
      <VisControls @reset="reset"><Vis3D ref="viewport" @reset="reset" /></VisControls>
      <ExportSettings />
    </div>
    <div class="repr"><VisMat /><VisQuat /><VisAxisAngle /><VisEuler /></div>
  </main>
  <Toast />
</template>
<style scoped>
header {
  min-height: 84px;
  gap: 6px;
}
.logo {
  display: grid;
  place-items: center;
  background: #4f46e5;
  color: white;
  border-radius: 10px;
  width: 34px;
  height: 34px;
  margin-right: 5px;
}
.logo svg {
  width: 23px;
  height: 23px;
}
details {
  position: relative;
}
.actions {
  position: absolute;
  right: 0;
  top: 100%;
  z-index: 2;
  padding: 6px;
  min-width: 150px;
  box-shadow: 0 8px 26px #1621441a;
}
.actions :deep(:is(a, button)) {
  width: 100%;
  padding: 0 12px;
  justify-content: flex-start;
}
main,
.left,
.repr {
  display: grid;
  gap: 14px;
  min-width: 0;
}
main {
  align-items: start;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
  gap: 22px;
}
@media (min-width: 920px) and (min-height: 740px) {
  .left:not(:has(details[open])) {
    position: sticky;
    top: 16px;
  }
}
@media (max-width: 919px) {
  main,
  header {
    max-width: 620px;
    margin: auto;
  }
  main {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
}
@media (max-width: 700px) {
  header {
    min-height: 64px;
    gap: 0;
  }
  .logo {
    width: 27px;
    height: 27px;
    border-radius: 8px;
    margin-right: 8px;
  }
  .logo svg {
    width: 18px;
    height: 18px;
  }
}
@media (max-width: 359px) {
  .logo {
    display: none;
  }
}
</style>
