import js from '@eslint/js'
import { defineConfig } from 'eslint/config'
import vue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'

export default defineConfig(
  { ignores: ['dist/**', 'dist-ssr/**', 'coverage/**', 'node_modules/**'] },
  js.configs.recommended,
  {
    files: ['**/*.{ts,vue}'],
    extends: [tseslint.configs.recommended],
  },
  vue.configs['flat/essential'],
  {
    files: ['**/*.vue'],
    rules: {
      // vue-tsc resolves the TypeScript and DOM types in script setup.
      'no-undef': 'off',
      'vue/multi-word-component-names': ['error', { ignores: ['Help', 'Links', 'Snap', 'Toast'] }],
    },
    languageOptions: { parserOptions: { parser: tseslint.parser } },
  }
)
