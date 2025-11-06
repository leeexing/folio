import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  state: () => ({
    menuPos: 'side',
    isMenuCollapsed: false,
    appList: []
  }),
  persist: {
    paths: [
      'isMenuCollapsed',
      'appList',
    ]
  },
  actions: {
    setApp(appList: any) {
      this.appList = appList
    },
    changeMenuCollapsed(isCollapse: boolean) {
      this.isMenuCollapsed = isCollapse
    },
  }
})

export default useAppStore
