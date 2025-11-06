import { App } from 'vue'
import vAuth from './permission'
import vScrollBar from './scrollbar'

export default {
  install(app: App) {
    app.use(vAuth)
    app.use(vScrollBar)
  }
}
