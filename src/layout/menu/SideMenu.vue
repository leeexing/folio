<template>
  <div class="m-side-menu" :class="{isMenuCollapsed}">
    <!-- 头部logo -->
    <div class="title">
      <transition name="list" mode="out-in">
        <img
          v-if="!isMenuCollapsed"
          src="../../assets/images/logo.png"
          alt="logo"
        />
        <img
          v-else
          class="logo-mini mr-2"
          src="../../assets/images/logo_mini.png"
          alt="mini logo"
        />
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
      @mousedown="(e) => { e.preventDefault() }"
      @openChange="handleOpenChange"
    >
      <template v-for="item in userMenus" :key="item.id">
        <a-menu-item v-if="item.children && item.children.length < 1" :key="item.actionName">
          <template #icon>
            <SvgIcon :name="item.actionName" colorFromCss />
          </template>
          {{ item.name }}
        </a-menu-item>
        <a-sub-menu v-else :key="item.actionName">
          <template #icon>
            <SvgIcon :name="item.actionName" colorFromCss />
          </template>
          <template #title>{{ item.name }}</template>
          <template v-for="subItem in item.children" :key="subItem.id">
            <a-menu-item
              v-if="subItem.children && subItem.children.length < 1"
              :key="subItem.actionName"
            >
              {{ subItem.name }}
            </a-menu-item>
            <a-sub-menu
              v-else
              :key="subItem.actionName"
              :title="subItem.name"
              class="nuc-menu"
            >
              <a-menu-item
                v-for="childItem in subItem.children"
                :key="childItem.actionName"
              >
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
  const { userMenus } = storeToRefs(userStore)
  const router = useRouter()
  const route = useRoute()
  const rootSubMenuKeys = userMenus.value.map(it => it.actionName)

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
  const handleOpenChange = (openKeyList: string[]) => {
    const latestOpenKey = openKeyList.find(key => openKeys.value.indexOf(key) === -1)
    if (rootSubMenuKeys.indexOf(latestOpenKey) === -1) {
      openKeys.value = openKeyList
    } else {
      openKeys.value = latestOpenKey ? [latestOpenKey] : []
    }
  }
  const findOpenMenus = (routeName: string) => {
    const result: any = []
    function search(menus: any, name: string) {
      for (const menu of menus) {
        if (menu.actionName.indexOf(name) > -1) {
          return true // 找到目标名称
        }
      if (menu.children) {
          if (search(menu.children, name)) {
            result.push(menu.actionName) // 记录父级名称
            return true // 继续向上查找
          }
        }
      }
      return false // 未找到
    }
    search(userMenus.value, routeName)
    return result.reverse()
  }
  watch(
    () => route.name,
    newVal => {
      current.value = [newVal]
    }
  )

  onMounted(() => {
    openKeys.value = findOpenMenus(route.name)
    // let firstLevelMenu = route.path.split('/')[1]
    // if (!openKeys.value.includes(firstLevelMenu)) {
    //   openKeys.value = [firstLevelMenu]
    // }
  })
</script>
