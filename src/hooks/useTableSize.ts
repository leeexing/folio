import { ref, watch, computed, onMounted, onUnmounted } from 'vue'
import { useAppStore } from '@/store'
import { debounce } from 'lodash'

const useTableSize = (defaultH = 300, defaultW = 1200) => {

  const tableH = ref(defaultH)
  const tableW = ref(defaultW)
  const mainDomPadding = 32
  const tableHeaderH = 40
  const calcTableSize = () => {
    try {
      const mainDom = document.querySelector('main')
      const searchDom = document.querySelector('.m-search')
      const pageDom = document.querySelector('.m-pagination')
      if (mainDom && searchDom && pageDom) {
        const { height: mainH, width: mainW } = mainDom.getBoundingClientRect()
        const searchH = searchDom.getBoundingClientRect().height
        const pageH = pageDom.getBoundingClientRect().height
        tableH.value = mainH  - searchH - pageH - mainDomPadding - tableHeaderH
        tableW.value = mainW - mainDomPadding
        document.documentElement.style.setProperty('--table-height', tableH.value + 'px')
      }
    } catch (error) {
      console.log('Error calculating table size:', error)
    }
  }

  const appStore = useAppStore()
  watch(
    () => appStore.isMenuCollapsed,
    () => {
      setTimeout(() => {
        calcTableSize()
      }, 700)
    }
  )

  const reCheck = () => {
    const tbodyDom = document.querySelector('.ant-table-tbody')
    if (tbodyDom) {
      const { height } = tbodyDom.getBoundingClientRect()
      if (height > tableH.value) {
        needScroll.value = true
      }
    }
  }

  const debounceCal = debounce(calcTableSize, 300)
  onMounted(() => {
    calcTableSize()
    window.addEventListener('resize', debounceCal, false)
    setTimeout(() => {
      reCheck()
    }, 500)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', debounceCal, false)
  })

  const needScroll = ref(false)
  if (document.body.clientHeight > 800) {
    needScroll.value = false
  } else {
    needScroll.value = true
  }

  return {
    tableH,
    tableW,
    needScroll,
    calcTableSize
  }
}

export default useTableSize
