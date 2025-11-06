<template>
  <div class="m-side-menu local" :class="{isMenuCollapsed}">
    <!-- 头部logo -->
    <div class="title" style="justify-content: start; padding-left: 20px;">
      <transition name="list" mode="out-in">
        <div v-if="!isMenuCollapsed" class="flex items-center">
          <SvgIcon name="logo" size="30" class="mr-2" />
          无锡海关
        </div>
        <SvgIcon v-else name="logo" size="30" class="mr-2" />
        <!-- <img
          v-else
          class="logo-mini mr-2"
          src="../../assets/images/logo_mini.png"
          alt="mini logo"
        /> -->
      </transition>
    </div>
    <!-- 菜单列表 -->
    <a-menu
      id="nuc-menu"
      v-model:selectedKeys="current"
      :openKeys="openKeys"
      mode="inline"
      :inline-collapsed="isMenuCollapsed"
      popupClassName="menu-class"
      @click="handleClick"
      @openChange="handleOpenChange"
    >
      <template v-for="item in userMenus" :key="item.name">
        <a-menu-item v-if="item.children && item.children.length < 1" :key="item.name">
          <template #icon v-if="item.icon">
            <SvgIcon :name="item.icon" colorFromCss />
          </template>
          <template #icon v-else>
            <SvgIcon name="menuIcon" colorFromCss />
          </template>
          {{ item.title }}
        </a-menu-item>
        <a-sub-menu v-else :key="item.name">
          <template #icon v-if="item.icon">
            <SvgIcon :name="item.icon" colorFromCss />
          </template>
          <template #icon v-else>
            <SvgIcon name="menuIcon" colorFromCss />
          </template>
          <template #title>{{ item.title }}</template>
          <template v-for="subItem in item.children" :key="subItem.id">
            <a-menu-item
              v-if="!subItem.children"
              :key="subItem.path"
            >
              {{ subItem.title }}
            </a-menu-item>
            <a-sub-menu
              v-else
              :key="subItem.name"
              :title="subItem.title"
              class="nuc-menu"
            >
              <a-menu-item v-for="childItem in subItem.children" :key="childItem.name">
                {{ childItem.name }}
              </a-menu-item>
            </a-sub-menu>
          </template>
        </a-sub-menu>
      </template>
    </a-menu>
  </div>
</template>

<script setup lang="ts">
  import { ref, watch, onMounted } from 'vue'
  import { useRouter, useRoute } from 'vue-router'
  import { storeToRefs } from 'pinia'
  import { useAppStore, useUserStore } from '@/store'

  const appStore = useAppStore()
  const userStore = useUserStore()
  const { isMenuCollapsed } = storeToRefs(appStore)
  // const { userMenus } = storeToRefs(userStore)
  const userMenus = ref([
    {
      title: '首页',
      path: 'home',
      name: 'home',
      icon: 'home',
      children: []
    },
    {
      title: '应用管理',
      path: '/appManage',
      name: 'appManage',
      icon: 'appManage',
      children: []
    },
    {
      title: '用户管理',
      path: '/user',
      name: 'userManage',
      icon: 'userManage',
      children: []
    },
  ])
  const router = useRouter()
  const route = useRoute()
  const rootSubMenuKeys = userMenus.value.map(it => it.path)

  const current = ref([route.name])
  const openKeys = ref<string[]>([])
  const handleClick = ({ key }: { key: string }) => {
    console.log('key', key)
    if (key === route.name) {
      router.push({ name: 'redirect' })
    } else {
      router.push({ name: key })
    }
  }
  // const rootMenuKeys = userMenus.value.map(it => it.actionName)
  const handleOpenChange = (openKeyList: string[]) => {
    console.log(openKeyList, '>>>', JSON.stringify(openKeys.value))
    const latestOpenKey = openKeyList.find(key => openKeys.value.indexOf(key) === -1)
    console.log(latestOpenKey, rootSubMenuKeys.indexOf(latestOpenKey))
    if (rootSubMenuKeys.indexOf(latestOpenKey) === -1) {
      openKeys.value = openKeyList
    } else {
      openKeys.value = latestOpenKey ? [latestOpenKey] : []
    }
  }
  const findOpenMenus = (routeName: string) => {
    console.log(routeName, '=======')
    let result: any = []
    function search(menus, name) {
      for (const menu of menus) {
          if (menu.path.indexOf(name) > -1) {
          // if (menu.name === name) {
              return true; // 找到目标名称
          }
          if (menu.children) {
              if (search(menu.children, name)) {
                  result.push(menu.path); // 记录父级名称
                  return true; // 继续向上查找
              }
          }
      }
      return false; // 未找到
    }
    search(userMenus.value, routeName)
    console.log(result.reverse())
    return result.reverse()
  }
  watch(
    () => route.name,
    newVal => {
      current.value = [newVal]
      // let firstLevelMenu = '/' + route.path.split('/')[1]
      // console.log('firstLevelMenu', firstLevelMenu)
      // if (!openKeys.value.includes(firstLevelMenu)) {
      //   openKeys.value = [firstLevelMenu]
      // }
    }
  )

  onMounted(() => {
    console.log(route, '>>>')
    openKeys.value = findOpenMenus(route.name)
    // let firstLevelMenu = '/' + route.path.split('/')[1]
    // if (!openKeys.value.includes(firstLevelMenu)) {
    //   openKeys.value = [firstLevelMenu]
    // }
  })
</script>
