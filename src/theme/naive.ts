import type { GlobalThemeOverrides } from 'naive-ui'
import type { ThemePreset } from './presets'

function hexToRgba(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 0xff
  const g = (n >> 8) & 0xff
  const b = n & 0xff
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function buildNaiveThemeOverrides(
  preset: ThemePreset,
  borderRadius: string,
): GlobalThemeOverrides {
  const { primary, primaryHover, primaryPressed, primarySuppl } = preset

  return {
    common: {
      primaryColor: primary,
      primaryColorHover: primaryHover,
      primaryColorPressed: primaryPressed,
      primaryColorSuppl: primarySuppl,
      bodyColor: '#f2f4f0',
      cardColor: '#ffffff',
      borderColor: '#e8eae5',
      borderRadius,
      boxShadow1: '0 1px 2px rgba(15, 23, 42, 0.05)',
      boxShadow2: '0 4px 20px rgba(15, 23, 42, 0.06)',
    },
    Layout: {
      color: '#f2f4f0',
      siderColor: '#ffffff',
      siderBorderColor: '#e8eae5',
      headerColor: '#ffffff',
      headerBorderColor: '#e8eae5',
    },
    Menu: {
      borderRadius,
      itemColorActive: hexToRgba(primary, 0.08),
      itemColorActiveHover: hexToRgba(primary, 0.12),
      itemColorHover: '#f7f8fa',
      itemTextColor: '#4e5969',
      itemTextColorHover: '#1d2129',
      itemTextColorActive: primary,
      itemTextColorActiveHover: primary,
      itemTextColorChildActive: primary,
      itemTextColorChildActiveHover: primary,
      itemIconColor: '#86909c',
      itemIconColorHover: '#1d2129',
      itemIconColorActive: primary,
      itemIconColorActiveHover: primary,
      itemIconColorChildActive: primary,
      itemIconColorChildActiveHover: primary,
      groupTextColor: '#86909c',
      arrowColor: '#86909c',
      arrowColorHover: '#1d2129',
      arrowColorActive: primary,
      arrowColorActiveHover: primaryHover,
      arrowColorChildActive: primary,
      arrowColorChildActiveHover: primaryHover,
    },
    Card: {
      borderColor: '#e8eae5',
      borderRadius: '0.625rem',
      titleFontWeight: '600',
      boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05), 0 6px 28px rgba(15, 23, 42, 0.05)',
    },
    Modal: {
      boxShadow: '0 12px 48px rgba(15, 23, 42, 0.12)',
    },
    DataTable: {
      thColor: hexToRgba(primary, 0.08),
    },
  }
}
