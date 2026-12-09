<template>
  <div class="m-app m-app-home">
    <nav>
      <span></span>
      <span class="title">
        <SvgIcon name="logo" size="32" class="mr-2" />
        {{ APP_TITLE }} · 首页
      </span>
      <span></span>
    </nav>
    <main>
      <div
        class="app-item"
        v-for="item in appList"
        :key="item.applicationId"
        @click="handleClick(item)"
      >
        <div class="icon">
          <img v-if="item.applicationIconUrl" :src="item.applicationIconUrl" />
          <SvgIcon v-else name="defaultAppIcon" size="32" />
        </div>
        <div class="name">{{ item.applicationName }}</div>
      </div>
    </main>
  </div>

  <a-drawer
    placement="left"
    class="m-menu"
    :width="width"
    :closable="false"
    :maskClosable="false"
    :open="open"
    @close="onClose"
  >
    <p class="text-right">
      <CloseOutlined @click="onClose" />
    </p>
    <div class="menu-item username">
      <SvgIcon name="user" size="28" />
      <span>admin</span>
    </div>
    <div class="menu-item setting" @click="router.push({ name: 'system' })">
      <SvgIcon name="system" size="16" />
      <span>资料设置</span>
    </div>
    <div class="menu-item setting" @click="router.push({ name: 'account' })">
      <MobileOutlined />
      <span>账号设置</span>
    </div>
    <div class="menu-item" @click="logout">
      <LoginOutlined />
      <span>退出登录</span>
    </div>
  </a-drawer>
</template>

<script setup lang="ts">
  import { APP_TITLE } from '@/config/app'
  import { h, ref, onMounted } from 'vue'
  import {
    CloseOutlined,
    LoginOutlined,
    MobileOutlined,
    WarningOutlined,
  } from '@ant-design/icons-vue'
  import { useRouter } from 'vue-router'
  import { Modal, message } from 'ant-design-vue'
  import { useAppStore } from '@/store'
  import api from '@/api'

  const router = useRouter()
  const appList = ref([
    // {id: 1, name: '卫生检疫标准手册', icon: 'https://cdn-icons-png.flaticon.com/128/619/619131.png'},
    // {id: 2, name: '小动物', icon: 'https://cdn-icons-png.flaticon.com/128/1142/1142682.png'},
    // {id: 3, name: '进出境', icon: 'https://cdn-icons-png.flaticon.com/128/10479/10479785.png'},
    // {id: 4, name: '智行', icon: 'https://cdn-icons-png.flaticon.com/128/3050/3050426.png'},
    // {id: 5, name: '豆包快速开发多端工具类应用', icon: 'https://cdn-icons-png.flaticon.com/128/3558/3558858.png'},
    // {id: 6, name: '南京禄口', icon: 'https://cdn-icons-png.flaticon.com/128/11371/11371515.png'},
  ])

  const handleClick = (item: any) => {
    router.push({
      name: 'appChat',
      query: {
        appId: item.applicationId
      }
    })
  }
  const width = ref(200)
  const open = ref(false)
  const onClose = () => {
    open.value = false
  }
  const logout = () => {
    open.value = false
    Modal.confirm({
      // title: '提示',
      // icon: h(ExclamationCircleOutlined),
      icon: null,
      wrapClassName: 'm-confirm-modal',
      content: h('div', { class: 'my-2' }, [
        h('p', { style: { display: 'flex', 'align-items': 'center', 'justify-content': 'center'} }, [
          h(WarningOutlined, { style: 'color: #ffa644; margin-right: 8px;' }),
          '确定退出登录？'
        ]),
        h('p', { style: 'color: #66676f;' }, '退出登录不会丢失任何数据，您仍可以登录此账号。'),
      ]),
      okText: '确定',
      cancelText: '取消',
      centered: true,
      onOk: async () => {
        router.push({
          name: 'oldPhone'
        })
      },
      onCancel() {}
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
.m-app-home {
  background: linear-gradient(#e3f0fe, #f6f9ff);
  padding: 0 16px 16px;

  main {
    // height: calc(100vh - 72px);
    display: grid;
    // grid-template-columns: repeat(3, 1fr);
    grid-template-columns: repeat(2, minmax(160px, 1fr));
    gap: clamp(20px, 5vw, 30px);
    // margin-top: 20px;
    overflow: auto;
    background-color: #fff;

    .app-item {
      padding: 12px;
      cursor: pointer;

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
}
</style>
