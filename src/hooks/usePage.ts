import { ref } from 'vue'

const usePagination = () => {
  const page = ref(1)
  const pageSize = ref(20)
  const total = ref(0)

  return {
    page,
    pageSize,
    total
  }
}

export default usePagination
