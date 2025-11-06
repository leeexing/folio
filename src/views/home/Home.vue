<template>
  <div class="m-home" v-scrollbar>
    <div
      class="app-item"
      v-for="item in appList"
      :key="item.applicationId"
      @click="handleClick(item)"
    >
      <div class="icon">
        <img v-if="item.applicationIconUrl" :src="item.applicationIconUrl" />
        <SvgIcon v-else name="defaultAppIcon" size="40" />
      </div>
      <div class="name">{{ item.applicationName }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { message } from 'ant-design-vue'
  import { useAppStore } from '@/store'
  import api from '@/api'

  const router = useRouter()
  const appList = ref([])

  const handleClick = (item: any) => {
    router.push({
      name: 'chat',
      query: {
        appId: item.applicationId
      }
    })
  }
  const appStore = useAppStore()
  const fetchData = async () => {
    const payload = {
      page: 1,
      size: 100
    }
    const ret: any = await api.getAppData(payload)
    console.log("🚀 ~ fetchData ~ ret:", ret)
    if (ret.status !== 200) return message.info(ret.message)
    appList.value = ret.data.records
    appStore.setApp(ret.data.records)
  }

  onMounted(() => {
    fetchData()
  })
</script>

<style lang="less">
.m-home {
  height: 100%;
  // overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(4, minmax(160px, 1fr));
  gap: 40px;

  .app-item {
    padding: 12px;
    cursor: pointer;
    &:hover {
      background-color: aliceblue;
      color: var(--color-primary);
    }

    .icon {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 80px;
      height: 80px;
      margin: 0 auto;
      background-color: #eaf3fe;
      border-radius: 100%;

      img {
        width: 40px;
        height: 40px;
      }
    }

    .name {
      margin-top: 10px;
      text-align: center;
      // white-space: nowrap;
      // text-overflow: ellipsis;
      // overflow: hidden;
    }
  }
}
</style>