import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { buildNaiveThemeOverrides } from '@/theme/naive'
import { THEME_PRESETS, type ThemePreset } from '@/theme/presets'

const STORAGE_KEY = 'cow-management-theme'
const DEFAULT_THEME_ID = 'pasture-green'
const DEFAULT_BORDER_RADIUS = '0.375rem'

interface ThemeStorage {
  themeId: string
  borderRadius: string
}

function loadStorage(): ThemeStorage {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as ThemeStorage
  } catch {
    // ignore
  }
  return { themeId: DEFAULT_THEME_ID, borderRadius: DEFAULT_BORDER_RADIUS }
}

function saveStorage(data: ThemeStorage) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

/** #RRGGBB → "r, g, b" 供 Element Plus var(--el-color-primary-rgb) 混色 */
function hexToRgbTriplet(hex: string): string {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  const r = (n >> 16) & 0xff
  const g = (n >> 8) & 0xff
  const b = n & 0xff
  return `${r}, ${g}, ${b}`
}

function applyPresetToDocument(preset: ThemePreset) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const p = preset.primary
  root.style.setProperty('--theme-primary', p)
  root.style.setProperty('--theme-primary-hover', preset.primaryHover)
  root.style.setProperty('--theme-primary-pressed', preset.primaryPressed)
  root.style.setProperty('--theme-primary-suppl', preset.primarySuppl)
  root.style.setProperty('--el-color-primary', p)
  root.style.setProperty('--el-color-primary-rgb', hexToRgbTriplet(p))
}

export const useThemeStore = defineStore('theme', () => {
  const stored = loadStorage()

  const currentThemeId = ref(stored.themeId)
  const borderRadius = ref(stored.borderRadius)

  const fallbackPreset: ThemePreset = THEME_PRESETS.find((p) => p.id === DEFAULT_THEME_ID)!

  const currentPreset = computed<ThemePreset>(() => {
    return THEME_PRESETS.find((p) => p.id === currentThemeId.value) ?? fallbackPreset
  })

  const themeOverrides = computed(() =>
    buildNaiveThemeOverrides(currentPreset.value, borderRadius.value),
  )

  function persist() {
    saveStorage({ themeId: currentThemeId.value, borderRadius: borderRadius.value })
  }

  function setTheme(id: string) {
    const preset = THEME_PRESETS.find((p) => p.id === id)
    if (!preset) return
    currentThemeId.value = id
    applyPresetToDocument(preset)
    persist()
  }

  function setBorderRadius(radius: string) {
    borderRadius.value = radius
    persist()
  }

  applyPresetToDocument(currentPreset.value)

  return {
    themePresets: THEME_PRESETS,
    currentThemeId,
    currentPreset,
    borderRadius,
    themeOverrides,
    setTheme,
    setBorderRadius,
  }
})
