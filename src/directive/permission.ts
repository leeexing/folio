/**
 * 权限指令
*/
import { App } from 'vue'
import router from '@/router'
import { IPermiItem } from '@/types/user'
import { useUserStore } from '@/store'

export default {
  install(app: App) {
    app.directive('auth', {
      mounted(el: HTMLElement, binding: any) {
        const actionType = binding.arg
        const routerName = router.currentRoute.value.name
        const { permissions } = useUserStore()
        const pagePermiss = permissions.find((item: IPermiItem) => item.actionName === routerName)
        let hasPermiss = false
        if (pagePermiss && pagePermiss.subNode) {
          if (pagePermiss.subNode.find((item: IPermiItem) => item.btnTag === actionType)) {
            hasPermiss = true
          }
        }
        if (!hasPermiss) {
          el.parentNode && el.parentNode.removeChild(el)
        }
      }
    })
  }
}
