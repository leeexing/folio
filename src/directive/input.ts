import { App } from 'vue'

// <input v-input:toFixed />
// <input v-input:integer />
export default {
  install(app: App) {
    app.directive('input', {
      mounted(el, binding) {
        let value = el.target.value
        if (binding.arg === 'toFixed') {

        }
        if (binding.arg === 'integer') {
          if (value.length === 1) {
            value = value.replace(/[^0-9]/g, '')
          } else {
            value = value.replace(/\D/g, '')
          }
        }
      },
    })
  }
}