import { defineStore } from 'pinia'
import { IRoute } from '@/types/route'

const useTabsStore = defineStore({
  id: 'tabs',
  state: () => ({
    visitedRoutes: []
  }),
  persist: true,
  actions: {
    clearVisitedRoutes() {
      this.visitedRoutes = []
    },
    addVisitedRoute(route: IRoute) {
      const target = this.visitedRoutes.find((item: IRoute) => item.path === route.path)
      if (target) {
        if (route.fullPath !== target.fullPath) Object.assign(target, route)
        return
      }
      this.visitedRoutes.push({ ...route })
    },
    delVisitedRoute(route: IRoute) {
      this.visitedRoutes = this.visitedRoutes.filter((item: IRoute) => item.path !== route.path)
    },
    delOthersVisitedRoutes(route: IRoute) {
      this.visitedRoutes = this.visitedRoutes.filter((item: IRoute) => item.path === route.path)
    },
    delLeftVisitedRoutes(route: IRoute) {
      let index = this.visitedRoutes.length
      this.visitedRoutes = this.visitedRoutes.filter((item: IRoute) => {
        if (item.name === route.name) index = this.visitedRoutes.indexOf(item)
        return index <= this.visitedRoutes.indexOf(item)
      })
    },
    delRightVisitedRoutes(route: IRoute) {
      let index = this.visitedRoutes.length
      this.visitedRoutes = this.visitedRoutes.filter((item: IRoute) => {
        if (item.name === route.name) index = this.visitedRoutes.indexOf(item)
        return index >= this.visitedRoutes.indexOf(item)
      })
    },
    delAllVisitedRoutes() {
      this.visitedRoutes = this.visitedRoutes.filter((item: IRoute) => item.meta.affix)
    },
  }
})

export default useTabsStore
