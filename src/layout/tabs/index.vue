<template>
  <div id="m-tabs">
    <a-dropdown :trigger="['contextmenu']">
      <div class="m-tabs-content">
        <a-tabs
          @tab-click="handleTabClick"
          @edit="handleTabRemove"
          v-model:activeKey="tabActive"
          hide-add
          type="editable-card"
        >
          <a-tab-pane
            v-for="item in visitedRoutes"
            :key="item.fullPath"
            :closable="visitedRoutes.length !== 1 && !isAffix(item)"
            :tab="item.meta.title"
          />
        </a-tabs>
      </div>

      <!-- 右键菜单 -->
      <template v-slot:overlay>
        <a-menu class="m-tabs-menu" @click="handleClick">
          <a-menu-item key="reload">
            <SyncOutlined /> <a>刷新</a>
          </a-menu-item>
          <a-menu-item key="closeOthersTabs">
            <CloseOutlined /> <a>关闭其他</a>
          </a-menu-item>
          <a-menu-item key="closeLeftTabs">
            <ArrowLeftOutlined /> <a>关闭左侧</a>
          </a-menu-item>
          <a-menu-item key="closeRightTabs">
            <ArrowRightOutlined /> <a>关闭右侧</a>
          </a-menu-item>
          <a-menu-item key="closeAllTabs">
            <CloseOutlined /> <a>关闭全部</a>
          </a-menu-item>
        </a-menu>
      </template>
    </a-dropdown>
  </div>
</template>

<script setup lang="ts">
  import { ref, watch, onMounted } from 'vue'
  import {
    SyncOutlined,
    ArrowLeftOutlined,
    ArrowRightOutlined,
    CloseOutlined,
  } from '@ant-design/icons-vue'
  import { useRoute, useRouter } from 'vue-router'
  import { storeToRefs } from 'pinia'
  import { useTabsStore, useUserStore } from '@/store'
  import { IRoute } from '@/types/route'

  const tabStore = useTabsStore()
  const { visitedRoutes } = storeToRefs(tabStore)
  const userStore = useUserStore()
  const { permissions } = storeToRefs(userStore)
  const route = useRoute()
  const router = useRouter()

  const tabActive = ref(null)

  /**
   * fullPath会写到query参数，而path不会
   * 所以只好是使用fullPath进行匹配
  */
  const handleTabClick = path => {
    const target = visitedRoutes.value.find(it => it.fullPath === path)
    if (route.fullPath !== target.fullPath) {
      router.push(target)
    }
  }
  const handleTabRemove = path => {
    const target = visitedRoutes.value.find(it => it.fullPath === path)
    if (visitedRoutes.value.length > 1) {
      tabStore.delVisitedRoute(target)
      if (isActive(target)) {
        skipToLastTab()
      }
    }
  }
  const reloadTab = () => {
    router.push({ name: 'redirect' })
  }
  const closeOthersTabs = () => {
    tabStore.delOthersVisitedRoutes(getCurrentTab())
  }
  const closeLeftTabs = () => {
    tabStore.delLeftVisitedRoutes(getCurrentTab())
  }
  const closeRightTabs = () => {
    tabStore.delRightVisitedRoutes(getCurrentTab())
  }
  const closeAllTabs = () => {
    tabStore.delAllVisitedRoutes(getCurrentTab())
  }
  const handleClick = ({ key }: { key: string}) => {
    switch (key) {
      case 'reload':
        reloadTab()
        break
      case 'closeOthersTabs':
        closeOthersTabs()
        break
      case 'closeLeftTabs':
        closeLeftTabs()
        break
      case 'closeRightTabs':
        closeRightTabs()
        break
      case 'closeAllTabs':
        closeAllTabs()
        break
    }
  }

  /**
   * 确保路由路径一些参数或者字段值没有改变
   * 路由没有变化，那就是相当于返回当前路由
  */
  const getCurrentTab = () => {
    const target = visitedRoutes.value.find(it => it.fullPath === route.fullPath)
    if (route.path !== target.path) router.push(target)
    return target
  }
  const skipToLastTab = () => {
    const last = visitedRoutes.value.at(-1)
    if (last) router.push(last)
  }
  const isActive = tab => {
    return tab.path === route.path
  }
  // 是否是需要固定，不能删除的。例如 首页
  const isAffix = () => {
    return false
  }

  watch(
    () => route.name,
    () => {
      addTabs(route)
    }
  )
  // 将项目全部路由中所有的需要固定的页面先加入
  const initAffixTabs = () => {
    // routes.forEach(route => {
    //   if (route.meta && route.meta.affix) addTabs(route)
    //   if (route.children) initAffixTabs(route.children)
    // })
  }
  const addTabs = tab => {
    if (tab.name && tab.meta && !tab.meta.tagHidden) {
      let matched = [tab.name]
      if (tab.matched) {
        matched = tab.matched.map(it => it.name)
      }
      // 优先采用后台返回的菜单名称
      const matchedPermission = permissions.value.find((it: any) => it.actionName === tab.name)
      tabStore.addVisitedRoute({
        ...tab,
        matched,
        query: { ...tab.query },
        meta: {
          ...tab.meta,
          title: matchedPermission?.name || tab.meta.title
        }
      })
      tabActive.value = tab.fullPath
    }
  }

  onMounted(() => {
    initAffixTabs()
    addTabs(route)
  })
</script>

<style lang="less">
#m-tabs {
  position: relative;
  padding: 0 20px;

  .ant-tabs-nav {
    margin-bottom: 0;

    &::before {
      border: none;
    }
  }

  .ant-tabs-tab {
    height: 38px;
    padding: 0 30px 0 30px;
    margin-top: 5.95px;
    margin-right: -20px;
    line-height: 38px;
    text-align: center;
    border: 0;
    outline: none;
    background: transparent;
    transition: padding .3s cubic-bezier(.645, .045, .355, 1) !important;

    .ant-tabs-tab-remove {
      margin-left: 0;
      padding-right: 0;
    }

    .anticon-close {
      position: relative;
      width: 0;
      display: inline-flex;
      justify-content: center;
      align-items: center;
      border-radius: 50%;
      color: #515a6e;
      transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1), color .1s;
      transform-origin: 100% 50%;

      svg {
        width: 12px;
        height: 12px;
        font-size: 12px;
      }

      &:hover {
        background: #a8abb2;
        color: #fff !important;
        transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1), color .4s;
      }
    }

    &.ant-tabs-tab-active {
      color: #1890ff !important;
      padding: 0 30px 0 30px;
      background: #e8f4ff !important;
      mask: url('/tabs_active_bg.png');
      -webkit-mask: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAANoAAAAkBAMAAAAdqzmBAAAAMFBMVEVHcEwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlTPQ5AAAAD3RSTlMAr3DvEM8wgCBA379gj5//tJBPAAAAnUlEQVRIx2NgAAM27fj/tAO/xBsYkIHyf9qCT8iWMf6nNQhAsk2f5rYheY7Dnua2/U+A28ZEe8v+F9Ax2v7/F4DbxkUH2wzgtvHTwbYPo7aN2jZq26hto7aN2jZq25Cy7Qvctnw62PYNbls9HWz7S8/G6//PsI6H4396gAUQy1je08W2jxDbpv6nD4gB2uWp+J9eYPsEhv/0BPS1DQBvoBLVZ3BppgAAAABJRU5ErkJggg==);
      mask: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAANoAAAAkBAMAAAAdqzmBAAAAMFBMVEVHcEwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlTPQ5AAAAD3RSTlMAr3DvEM8wgCBA379gj5//tJBPAAAAnUlEQVRIx2NgAAM27fj/tAO/xBsYkIHyf9qCT8iWMf6nNQhAsk2f5rYheY7Dnua2/U+A28ZEe8v+F9Ax2v7/F4DbxkUH2wzgtvHTwbYPo7aN2jZq26hto7aN2jZq25Cy7Qvctnw62PYNbls9HWz7S8/G6//PsI6H4396gAUQy1je08W2jxDbpv6nD4gB2uWp+J9eYPsEhv/0BPS1DQBvoBLVZ3BppgAAAABJRU5ErkJggg==);
      -webkit-mask-size: 100% 100%;
      mask-size: 100% 100%;

      .anticon-close {
        width: 16px;
        height: 16px;
        color: var(--color-primary);
        transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1), color .1s;
        transform-origin: 100% 50%;
      }
    }

    &:not(.ant-tabs-tab-active):nth-child(2) {
      padding-left: 20px;

      &:hover {
        padding-left: 16px;
      }
    }

    &:not(.ant-tabs-tab-active):hover {
      padding: 0 30px 0 30px;
      background: #dee1e6;
      color: var(--color-text-primary) !important;
      -webkit-mask: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAANoAAAAkBAMAAAAdqzmBAAAAMFBMVEVHcEwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlTPQ5AAAAD3RSTlMAr3DvEM8wgCBA379gj5//tJBPAAAAnUlEQVRIx2NgAAM27fj/tAO/xBsYkIHyf9qCT8iWMf6nNQhAsk2f5rYheY7Dnua2/U+A28ZEe8v+F9Ax2v7/F4DbxkUH2wzgtvHTwbYPo7aN2jZq26hto7aN2jZq25Cy7Qvctnw62PYNbls9HWz7S8/G6//PsI6H4396gAUQy1je08W2jxDbpv6nD4gB2uWp+J9eYPsEhv/0BPS1DQBvoBLVZ3BppgAAAABJRU5ErkJggg==);
      mask: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAANoAAAAkBAMAAAAdqzmBAAAAMFBMVEVHcEwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlTPQ5AAAAD3RSTlMAr3DvEM8wgCBA379gj5//tJBPAAAAnUlEQVRIx2NgAAM27fj/tAO/xBsYkIHyf9qCT8iWMf6nNQhAsk2f5rYheY7Dnua2/U+A28ZEe8v+F9Ax2v7/F4DbxkUH2wzgtvHTwbYPo7aN2jZq26hto7aN2jZq25Cy7Qvctnw62PYNbls9HWz7S8/G6//PsI6H4396gAUQy1je08W2jxDbpv6nD4gB2uWp+J9eYPsEhv/0BPS1DQBvoBLVZ3BppgAAAABJRU5ErkJggg==);
      -webkit-mask-size: 100% 100%;
      mask-size: 100% 100%;

      .anticon-close {
        width: 16px;
        height: 16px;
        transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1), color .2s;
        transform-origin: 100% 50%;
      }
    }
  }

}

.m-tabs-menu {
  padding-left: 0 !important;
  padding-right: 0 !important;

  .ant-dropdown-menu-item {
    font-size: 14px !important;
    transition: all .3s cubic-bezier(.645, .045, .355, 1), border 0s, color .1s, font-size 0s;

    &:hover {
      color: var(--color-primary);
      background: #e8f4ff !important;
    }
    a {
      margin-left: 5px;
    }
  }
}
</style>
