import { defineStore } from 'pinia'

type dictTypeEnum =
  'goodsDicts' |
  'dealSuggestionDicts' |
  'dealStatusDicts' |
  'departmentPersonDicts'

const useSystemStore = defineStore({
  id: 'dict',
  persist: true,
  state: () => ({
    deviceModalFlag: false,
    goodsDicts: [],
    dealSuggestionDicts: [],
    dealStatusDicts: [],
    departmentPersonDicts: [],
  }),
  actions: {
    openDeviceModal() {
      this.deviceModalFlag = true
    },
    closeDeviceModal() {
      this.deviceModalFlag = false
    },
    setDicts(dictType: dictTypeEnum, data: any) {
      console.log(dictType, data)
      this[dictType] = data
    }
  }
})

export default useSystemStore
