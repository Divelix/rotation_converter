<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useEditors } from '@/composables/useEditors'
import { useRotation } from '@/composables/useRotation'
import { serialize, defaultSettings, type Representation } from '@/utils/format'
import type { ParseResult } from '@/utils/rotation'
import ActionButton from './ActionButton.vue'
import IconCopy from './icons/IconCopy.vue'
import IconEdit from './icons/IconEdit.vue'
import IconYes from './icons/IconYes.vue'
import IconNo from './icons/IconNo.vue'

const props = defineProps<{
  title: string
  data: Representation
  parse: (text: string) => ParseResult
  normalize?: (text: string) => string | undefined
}>()
const id = Symbol()
const { settings, active, isEditing, copy, notify, clear } = useEditors()
const { applyRotation } = useRotation()
const editing = computed(() => active.value === id)
const draft = ref('')
const invalid = ref(false)
const editButton = ref<InstanceType<typeof ActionButton>>()
const textarea = ref<HTMLTextAreaElement>()
const preview = computed(() => editing.value && props.normalize?.(draft.value))

function open() {
  if (isEditing.value) return
  clear()
  active.value = id
  draft.value = serialize(props.data, { ...defaultSettings, order: settings.order })
  invalid.value = false
  nextTick(() => {
    textarea.value?.focus()
    textarea.value?.select()
  })
}

function close() {
  clear()
  active.value = undefined
  nextTick(() => editButton.value?.focus())
}

function apply() {
  if (!editing.value) return
  const result = props.parse(draft.value)
  if ('error' in result) {
    invalid.value = true
    notify(result.error, true)
    return
  }
  applyRotation(result.quaternion)
  close()
}

function applyNormalization() {
  if (!preview.value) return
  draft.value = preview.value
  clearError()
}

function clearError() {
  invalid.value = false
  clear()
}
</script>

<template>
  <section class="representation">
    <h2>{{ title }}</h2>
    <slot name="settings" />
    <div class="content" v-if="editing">
      <div class="draft">
        <textarea
          ref="textarea"
          v-model="draft"
          :aria-label="title"
          :aria-invalid="invalid"
          @input="clearError"
        ></textarea>
        <div v-if="preview" class="preview">
          <button @click="applyNormalization">Normalize</button>
          <code>{{ preview }}</code>
        </div>
      </div>
      <div class="action-buttons">
        <ActionButton :aria-label="'Apply ' + title" @click="apply"><IconYes /></ActionButton>
        <ActionButton :aria-label="'Cancel ' + title" @click="close"><IconNo /></ActionButton>
      </div>
    </div>
    <div class="content" v-else>
      <slot />
      <div class="action-buttons">
        <ActionButton
          :aria-label="'Copy ' + title"
          :disabled="isEditing"
          @click="copy(serialize(data, settings), title)"
          ><IconCopy
        /></ActionButton>
        <ActionButton
          ref="editButton"
          :aria-label="'Edit ' + title"
          :disabled="isEditing"
          @click="open"
          ><IconEdit
        /></ActionButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.representation {
  background-color: var(--c-bg-accent);
  border-radius: var(--cont-border-radius);
  padding: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.content {
  width: 100%;
  justify-content: center;
  display: flex;
  gap: 1em;
  align-items: center;
}

.draft {
  width: min(100%, 360px);
  min-width: 0;
  overflow-wrap: anywhere;
}

textarea {
  resize: vertical;
  background-color: var(--c-btn-bg);
  border: 1px solid var(--c-btn-border);
  border-radius: 10px;
  color: var(--c-text-accent);
  width: 100%;
  height: 120px;
  padding: 10px;
}

.preview {
  display: grid;
  gap: 5px;
  color: var(--c-text-accent);
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 1em;
}

textarea[aria-invalid='true'] {
  border-color: var(--c-error);
}

@media (max-width: 580px) {
  .content {
    flex-direction: column;
  }

  .action-buttons {
    flex-direction: row;
  }
}
</style>
