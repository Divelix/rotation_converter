<script setup lang="ts">
import { useToggle } from '@vueuse/core'
import { Moon, Sun } from 'lucide-vue-next'
import { useTheme } from '@/composables/useTheme'

const isDark = useTheme()
const toggleDark = useToggle(isDark)
</script>

<template>
  <button aria-label="Dark mode" title="Toggle theme" :aria-pressed="isDark" @click="toggleDark()">
    <Sun v-if="isDark" /><Moon v-else />
  </button>
</template>
