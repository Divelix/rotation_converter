import { inject, type InjectionKey, type Ref } from 'vue'

export const darkModeKey: InjectionKey<Ref<boolean>> = Symbol('dark mode')

export function useTheme() {
    const isDark = inject(darkModeKey)
    if (!isDark) throw new Error('Missing dark mode provider')
    return isDark
}
