import { defineStore } from 'pinia'

const useRegisterStore = defineStore({
  id: 'register',
  persist: true,
  state: () => ({
    retRegPrefix: '',
    tempRegPrefix: '',
    checkInLuggageState: {
      inputTravelSystem: null,
      handleTakePhotos: [],
      taxRegList: [], // 2
      tempRegList: [], // 3
      retRegList: [], // 4
    },
    handLuggageState: {
      inputTravelSystem: null,
      handleTakePhotos: [],
      taxRegList: [], // 2
      tempRegList: [], // 3
      retRegList: [], // 4
    },
  }),
  actions: {
    updatePrefix(type: string, data: any) {
      this[type] = data
    },
    updateCheckLuggageState(type: string, data: any) {
      this.checkInLuggageState[type] = data
    },
    updateHandLuggagesState(type: string, data: any) {
      this.handLuggageState[type] = data
    },
    clearLuggages() {
      this.checkInLuggageState = {
        retRegList: [],
        taxRegList: [],
        tempRegList: []
      }
      this.handLuggageState = {
        retRegList: [],
        taxRegList: [],
        tempRegList: []
      }
    },
    // 更新登记单全量数据
    updateLuggageList(data: any) {
      let luggageState = data.luggageType === 'hand' ? this.handLuggageState : this.checkInLuggageState
      let regList = data.registrationType === 2 ? 'taxRegList' : (data.registrationType === 3 ? 'tempRegList' : 'retRegList')
      luggageState[regList] = data.orderInfo
    },
    // 更新子单号
    updateLuggages(data: any) {
      let luggageState = data.luggageType === 'hand' ? this.handLuggageState : this.checkInLuggageState
      let regList = data.registrationType === 2 ? 'taxRegList' : (data.registrationType === 3 ? 'tempRegList' : 'retRegList')
      luggageState[regList][data.orderIndex] = data.orderInfo
    },
    // 删除子单号
    deleteLuggage(data: any) {
      let luggageState = data.luggageType === 'hand' ? this.handLuggageState : this.checkInLuggageState
      let regList = data.registrationType === 2 ? 'taxRegList' : (data.registrationType === 3 ? 'tempRegList' : 'retRegList')
      if (data.orderInfo) {
        luggageState[regList][data.orderIndex] = data.orderInfo
      } else {
        luggageState[regList].splice(data.orderIndex, 1)
      }
    },
  }
})

export default useRegisterStore
