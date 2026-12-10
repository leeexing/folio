import type { App } from 'vue'
import NuxSelect from './nuxSelect.vue'

export { NuxSelect }
export { selectEffectGroups, type NuxSelectEffect, type NuxSelectOption, type SelectValue } from './options'
export default {
  install(app: App) { app.component('nux-select', NuxSelect) }
}
