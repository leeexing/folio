import { defineStore } from 'pinia'
import { IRoute } from '@/types/route'
import { IUserState, IPermiItem } from '@/types/user'
import Auth from '@/utils/auth'
import { appRoutes } from '@/router'

const useUserStore = defineStore({
  id: 'user',
  state: () => ({
    token: '',
    userId: 0,
    name: '',
    userName: 'admin',
    userMenus: appRoutes,
    permissions: [],
  }),
  persist: {
    paths: [
      'token',
      'userId',
      'name',
      'userName',
      'userMenus',
      'permissions',
    ]
  },
  actions: {
    login(token: string) {
      this.token = token
      Auth.setToken(token)
    },
    logout() {
      this.userMenus = []
      this.permissions = []
      Auth.removeToken()
    },
    setUserinfo(userinfo: any) {
      this.userId = userinfo.userId
      this.name = userinfo.name
      this.userName = userinfo.userName
    },
    setUserMenus(userMenus: Array<IPermiItem>) {
      this.userMenus = userMenus
    },
    setUserPermission(myPermissions: Array<IPermiItem>) {
      this.permissions = myPermissions
    },
    clearUserPermission() {
      this.permissions = []
    },
    canNextTo(nextRoute: IRoute) {
      if (nextRoute.name === 'redirect') return true
      if (nextRoute.meta && nextRoute.meta.noPermission) return true
      return this.permissions.findIndex((item: IPermiItem) => item.actionName === nextRoute.name) > -1
    },
    // 获取页面具有的一些按钮操作权限
    getPagePermi(routeName: string, action: string) {
      const pagePermi: any = this.permissions.find((item: IPermiItem) => item.actionName === routeName)
      if (!pagePermi || !pagePermi.subNode) return true
      if (pagePermi.subNode.find((item: IPermiItem) => item.btnTag === action)) return true
      return false
    },
  }
})

export default useUserStore
