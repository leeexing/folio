import { defineStore } from 'pinia'
interface VisitedTab {
  name: string
  path: string
  fullPath: string
  meta: { title: string; affix?: boolean }
}

const useTabsStore = defineStore({
  id: 'tabs',
  state: () => ({
    visitedRoutes: [] as VisitedTab[]
  }),
  persist: true,
  actions: {
    clearVisitedRoutes() {
      this.visitedRoutes = []
    },
    addVisitedRoute(route: VisitedTab) {
      const target = this.visitedRoutes.find((item: VisitedTab) => item.path === route.path)
      if (target) {
        if (route.fullPath !== target.fullPath) Object.assign(target, route)
        return
      }
      this.visitedRoutes.push({ ...route })
    },
    delVisitedRoute(route: VisitedTab) {
      this.visitedRoutes = this.visitedRoutes.filter((item: VisitedTab) => item.path !== route.path)
    },
    delOthersVisitedRoutes(route: VisitedTab) {
      this.visitedRoutes = this.visitedRoutes.filter(item => item.meta.affix || item.path === route.path)
    },
    delLeftVisitedRoutes(route: VisitedTab) {
      const index = this.visitedRoutes.findIndex(item => item.path === route.path)
      if (index >= 0) this.visitedRoutes = this.visitedRoutes.filter((item, i) => item.meta.affix || i >= index)
    },
    delRightVisitedRoutes(route: VisitedTab) {
      const index = this.visitedRoutes.findIndex(item => item.path === route.path)
      if (index >= 0) this.visitedRoutes = this.visitedRoutes.filter((item, i) => item.meta.affix || i <= index)
    },
    delAllVisitedRoutes() {
      this.visitedRoutes = this.visitedRoutes.filter((item: VisitedTab) => item.meta.affix)
    },
  }
})

export default useTabsStore
