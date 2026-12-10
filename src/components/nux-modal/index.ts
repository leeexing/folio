import type { App } from 'vue'
import NuxModal from './nuxModal.vue'

export { NuxModal }
export { effectGroups, type NuxModalEffect, type Preset } from '../nux-motion/effects'
export default {
  install(app: App) {
    app.component('nux-modal', NuxModal)
  }
}
