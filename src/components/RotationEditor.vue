<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useEditors } from '@/composables/useEditors'
import { useRotation } from '@/composables/useRotation'
import { serialize, defaultSettings, type Representation } from '@/utils/format'
import type { ParseResult } from '@/utils/rotation'
import { Check, ChevronDown, Copy, Pencil } from 'lucide-vue-next'

const props = defineProps<{
  title: string
  data: Representation
  parse: (text: string) => ParseResult
  normalize?: (text: string) => string | undefined
}>()
const id = Symbol()
const { settings, active, isEditing, copy, toast, clear } = useEditors()
const { applyRotation } = useRotation()
const editing = computed(() => active.value === id)
const draft = ref('')
const collapsed = ref(false)
const dialog = ref<HTMLDialogElement>()
const error = ref('')
const copied = computed(() => toast.value?.copied === props.title)
const editButton = ref<HTMLButtonElement>()
const textarea = ref<HTMLTextAreaElement>()
const preview = computed(() => editing.value && props.normalize?.(draft.value))

function open() {
  if (isEditing.value) return
  clear()
  active.value = id
  draft.value = serialize(props.data, { ...defaultSettings, order: settings.order })
  error.value = ''
  nextTick(() => {
    dialog.value?.showModal()
    textarea.value?.focus()
    textarea.value?.select()
  })
}

function close() {
  clear()
  dialog.value?.close()
  active.value = undefined
  nextTick(() => editButton.value?.focus())
}

function apply() {
  if (!editing.value) return
  const result = props.parse(draft.value)
  if ('error' in result) {
    error.value = result.error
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
  error.value = ''
  clear()
}
</script>

<template>
  <section class="panel">
    <div class="bar">
      <h2>
        <button :aria-expanded="!collapsed" @click="collapsed = !collapsed">
          {{ title }}<ChevronDown />
        </button>
      </h2>
      <div class="options" v-if="$slots.settings" v-show="!collapsed"><slot name="settings" /></div>
      <button
        ref="editButton"
        :aria-label="'Edit ' + title"
        title="Edit"
        :disabled="isEditing"
        @click="open"
      >
        <Pencil />
      </button>
      <button
        :aria-label="'Copy ' + title"
        title="Copy"
        :disabled="isEditing"
        @click="copy(serialize(data, settings), title)"
      >
        <Check v-if="copied" class="check" /><Copy v-else />
      </button>
    </div>
    <div class="content" v-show="!collapsed"><slot /></div>
    <dialog v-if="editing" ref="dialog" :aria-label="'Edit ' + title" @cancel.prevent="close">
      <h2>Edit {{ title }}</h2>
      <slot name="settings" />
      <textarea
        ref="textarea"
        v-model="draft"
        :aria-label="title"
        :aria-invalid="!!error"
        @input="clearError"
      ></textarea>
      <p v-if="error" role="alert">{{ error }}</p>
      <div v-if="preview" class="preview">
        <button @click="applyNormalization">Normalize</button><code>{{ preview }}</code>
      </div>
      <div class="footer">
        <button :aria-label="'Cancel ' + title" @click="close">Cancel</button>
        <button class="primary" :aria-label="'Apply ' + title" @click="apply">Apply</button>
      </div>
    </dialog>
  </section>
</template>
<style scoped>
section {
  padding: 10px 16px 16px;
  container-type: inline-size;
}
section:has([aria-expanded='false']) {
  padding-bottom: 10px;
}
.bar {
  flex-wrap: wrap;
}
h2 button {
  color: inherit;
  font-weight: inherit;
  letter-spacing: inherit;
}
h2 svg {
  width: 15px;
  color: var(--muted);
}
[aria-expanded='false'] svg {
  transform: rotate(-90deg);
}
.bar > button svg {
  width: 16px;
}
.options {
  margin-right: 8px;
}
.content {
  padding-top: 10px;
}
.check {
  color: var(--c-y);
}
dialog h2 {
  margin-bottom: 10px;
}
textarea {
  display: block;
  width: 100%;
  height: 120px;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  color: var(--ink);
  background: var(--page);
  resize: vertical;
  font: 16px/1.6 monospace;
  margin: 12px 0;
}
textarea[aria-invalid='true'] {
  border-color: var(--c-error);
}
p {
  color: var(--c-error);
}
.preview {
  display: grid;
  overflow-wrap: anywhere;
  gap: 6px;
}
.preview button {
  color: var(--accent);
}
.footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 16px;
}
.footer button {
  padding: 0 20px;
}
@container (max-width:415px) {
  .options:has(select + small),
  .options:has(label + label) {
    order: 1;
    width: 100%;
    margin: 2px 0 0;
  }
}
@container (max-width:312px) {
  .options {
    order: 1;
    width: 100%;
    margin: 2px 0 0;
  }
}
@media (max-width: 700px) {
  section {
    padding: 4px 12px 14px;
  }
  .content {
    padding-top: 6px;
  }
  dialog {
    width: 100%;
    max-width: 100%;
    margin: auto 0 0;
    border-radius: 20px 20px 0 0;
    padding-bottom: calc(18px + env(safe-area-inset-bottom));
  }
  .footer button {
    flex: 1;
  }
}
</style>
