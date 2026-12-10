import { effectGroups, modalPresets, type Preset } from '../nux-motion/effects'

export type SelectValue = string | number
export interface NuxSelectOption {
  value: SelectValue
  label: string
  code?: string
  description?: string
  disabled?: boolean
}

export type SelectPreset = 'top' | Preset
export type NuxSelectEffect = SelectPreset | 'shuffle'
export const selectEffectGroups = [
  ['目的地下拉', [['top', '顶部光波', '从顶部向下展开，沿原方向收起。']]],
  ...effectGroups
] as const
export const selectPresets: SelectPreset[] = ['top', ...modalPresets]

