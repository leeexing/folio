<template>
  <a-badge
    :count="count"
    class="mr-24px cursor-pointer"
    @click="handleClick"
  >
    <SvgIcon name="goods" style="font-size: 24px;" />
  </a-badge>
</template>

<script setup lang="ts">
  import { ref, onMounted, onUnmounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { useAppStore } from '@/store'
  import api from '@/api'

  const count = ref(0)
  const router = useRouter()
  const appStore = useAppStore()
  const handleClick = () => {
    if (count.value === 0) return
    appStore.changeOverdue(true)
    router.push({
      name: 'stockcontrol'
    })
  }
  const fetchData = async () => {
    const res: any = await api.getOverdueCount()
    if (res.status === 200) {
      count.value = res.data
    }
  }
  let timerId: any = undefined
  onMounted(() => {
    fetchData()
    timerId = setInterval(() => {
      fetchData()
    }, 1000 * 60 * 5)
  })
  onUnmounted(() => {
    timerId && clearInterval(timerId)
  })
</script>
