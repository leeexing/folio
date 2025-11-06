/**
 * 给元素添加滚动条
*/
import { App } from 'vue'
import PerfectScrollbar from 'perfect-scrollbar'
import 'perfect-scrollbar/css/perfect-scrollbar.css'

const useScrollBar = () => {
  let ps: null | PerfectScrollbar
  const reSize = () => {
    ps && ps.update()
  }

  const install = (el: Element | string, suppressX = false, suppressY=false) => {
    if (el) {
      ps = new PerfectScrollbar(el, {
        wheelSpeed: 0.5,
        wheelPropagation: false,
        suppressScrollX: suppressX, // 是否禁用横向滚动
        suppressScrollY: suppressY  // 是否禁用纵向滚动
      })
      window.addEventListener('resize', reSize, false)
      return ps
    }
  }

  const uninstall = () => {
    window.removeEventListener('resize', reSize, false)
    ps && ps.destroy()
  }

  return {
    install,
    uninstall
  }
}

export default {
  install(app: App) {
    const { install, uninstall } = useScrollBar()
    app.directive('scrollbar', {
      mounted(el: HTMLElement, binding) {
        el.style.position = 'relative'
        const suppressArg = binding.arg
        if (suppressArg === 'y') {
          install(el, true, false)
        } else if (suppressArg === 'x') {
          install(el, false, true)
        } else {
          install(el)
        }
      },
      beforeUnmount() {
        uninstall()
      }
    })
  }
}
