import type { App } from 'vue'
import SvgIcon from './SvgIcon.vue'

import 'virtual:svg-icons-register'

export default {
  install(app: App<Element>): void {
    // 注册组件
    app.component('SvgIcon', SvgIcon)
  }
}
