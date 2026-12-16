import { shallowRef, watchEffect } from 'vue'
import { useStorage } from '@vueuse/core'
import type { ThemeConfig } from 'ant-design-vue/es/config-provider/context'
import { theme } from 'ant-design-vue'

export const accents = {
  cyan: '青色', blue: '蓝色', violet: '紫色', amber: '琥珀色', green: '绿色', slate: '灰蓝色'
} as const

export const brightness = useStorage<'light' | 'dark'>('console-theme', 'light')
export const accent = useStorage<keyof typeof accents>('console-style', 'cyan')

export const consoleTheme = shallowRef<ThemeConfig>()

watchEffect(() => {
  const root = document.documentElement
  root.dataset.theme = brightness.value === 'dark' ? 'dark' : 'light'
  root.dataset.style = Object.prototype.hasOwnProperty.call(accents, accent.value) ? accent.value : 'cyan'

  // Ant Design 的派生色计算需要实际色值。
  const dark = brightness.value === 'dark'
  const styles = getComputedStyle(root)
  const token = (name: string) => styles.getPropertyValue(name).trim()
  const controlHeight = parseFloat(token('--control-height')) || 30
  const inputSizes = { controlHeightSM: controlHeight, controlHeightLG: controlHeight }
  consoleTheme.value = {
    algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: token('--accent'), colorLink: token('--accent'),
      colorInfo: token('--accent'), colorText: token('--text-main'),
      colorTextSecondary: token('--text-sub'), colorTextPlaceholder: token('--text-dim'),
      colorBgBase: token('--bg-panel'), colorBgContainer: token('--bg-panel'),
      colorBgElevated: token('--bg-panel'), colorBgLayout: token('--bg-root'),
      colorBorder: token('--border-line-2'), colorBorderSecondary: token('--border-line'),
      colorTextLightSolid: token('--accent-contrast'), colorPrimaryBg: token('--accent-soft'),
      fontFamily: token('--font-ui'), fontSize: 14, controlHeight, borderRadius: 4
    },
    components: {
      Input: inputSizes, Select: inputSizes,
      InputNumber: inputSizes, DatePicker: inputSizes,
      Pagination: { controlHeightSM: controlHeight },
      Modal: { borderRadiusLG: 12 }, Popover: { borderRadiusLG: 8 },
      Button: { primaryShadow: 'none', defaultShadow: 'none' }
    }
  }
}, { flush: 'sync' })
