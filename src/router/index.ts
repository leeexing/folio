import { createRouter, createWebHistory, RouteRecordRaw, RouteLocation } from 'vue-router'
import { message } from 'ant-design-vue'
import { useUserStore } from '@/store'
import Auth from '@/utils/auth'
import Layout from '@/layout/index.vue'
import { checkIsMobile } from '@/utils'
import api from '@/api'

const loginRoute: RouteRecordRaw = {
  path: '/login',
  name: 'login',
  component: () => import('@/views/login/Login.vue')
}

const redirectRoute: RouteRecordRaw = {
  path: '/sys',
  name: 'sys',
  component: Layout,
  children: [
    {
      path: 'redirect',
      name: 'redirect',
      meta: {
        title: '重定向',
        noPermission: true,
        tagHidden: true
      },
      component: () => import('@/views/redirect/Redirect.vue')
    }
  ]
}

const notFound: RouteRecordRaw = {
  path: '/:path(.*)*',
  name: 'notFound',
  component: () => import('@/views/not-found/NotFound.vue')
}

export const appRoutes: Array<RouteRecordRaw> = [
  {
    path: '/',
    name: 'index',
    meta: { menuGroup: '工作台' },
    redirect: to => {
      const isMobile = checkIsMobile()
      if (isMobile) {
        return { name: 'apps' }
      } else {
        return { name: 'home' }
      }
    },
    component: Layout,
    children: [
      {
        path: 'home',
        name: 'home',
        meta: {
          title: '首页',
          affix: true,
          panels: true,
        },
        component: () => import('@/views/home/Home.vue'),
      },
      {
        path: 'drag',
        name: 'drag',
        meta: {
          title: '拖动',
          menuGroup: '组件示例',
          noPadding: true,
        },
        component: () => import('@/views/bigScreen/Drag.vue'),
      },
      {
        path: 'scroll',
        name: 'scroll',
        meta: {
          title: '滚动条',
          menuGroup: '组件示例',
          noPadding: true,
        },
        // component: () => import('@/views/scroll/ScrollBar.vue'),
        // component: () => import('@/views/scroll/ScrollSeamless.vue'),
        component: () => import('@/views/scroll/Observer.vue'),
      },
      {
        path: 'table',
        name: 'table',
        meta: {
          title: '表格',
          menuGroup: '组件示例',
          noPadding: true,
        },
        component: () => import('@/views/table/TableVxe.vue'),
      },
      {
        path: 'dynamic',
        name: 'dynamic',
        meta: {
          title: '动态组件',
          menuGroup: '组件示例',
          noPadding: true,
        },
        component: () => import('@/views/dynamic-component/Dynamic.vue'),
      },
      {
        path: 'print',
        name: 'print',
        meta: {
          title: '打印',
          menuGroup: '组件示例',
        },
        component: () => import('@/views/print/Print.vue'),
      },
      {
        path: 'chat',
        name: 'chat',
        meta: {
          title: '应用对话',
        },
        component: () => import('@/views/chat/Chat.vue'),
      },
      {
        path: 'appManage',
        name: 'appManage',
        meta: {
          title: '应用管理',
          panels: true,
        },
        component: () => import('@/views/apps/AppManage.vue'),
      },
      {
        path: 'userManage',
        name: 'userManage',
        meta: {
          title: '用户管理',
          panels: true,
        },
        component: () => import('@/views/user/UserManage.vue'),
      },
    ]
  },
  {
    path: '/app',
    name: 'app',
    redirect: { name: 'apps' },
    children: [
      {
        path: '',
        name: 'apps',
        meta: {
          title: '应用管理',
        },
        component: () => import('@/views/chat/Home.vue'),
      },
      {
        path: 'chat',
        name: 'appChat',
        meta: {
          title: '应用对话',
        },
        component: () => import('@/views/chat/Chat.vue'),
      },

    ]
  },
  {
    path: '/plugin',
    name: 'plugin',
    meta: { menuGroup: '扩展工具' },
    component: Layout,
    children: [
      {
        path: 'imageView',
        name: 'imageView',
        meta: {
          title: '图片预览',
        },
        component: () => import('@/views/plugins/ImageView.vue'),
      },
      {
        path: 'j3d',
        name: 'j3d',
        meta: {
          title: 'J3D三维',
        },
        component: () => import('@/views/plugins/J3D.vue'),
      },
      {
        path: 'rokid',
        name: 'rokid',
        meta: {
          title: 'AI 眼镜',
        },
        component: () => import('@/views/plugins/Rokid.vue'),
      },

    ]
  },
  {
    path: '/3d',
    name: '3d',
    meta: { menuGroup: '三维场景' },
    component: Layout,
    children: [
      {
        path: 'xiangwang',
        name: 'xiangwang',
        meta: {
          title: '香王站',
        },
        component: () => import('@/views/3d/Xiangwang.vue'),
      },
      {
        path: 'world',
        name: 'world',
        meta: {
          title: '3D 世界',
        },
        component: () => import('@/views/3d/world/World.vue'),
      },
    ]
  },
]

const routes: Array<RouteRecordRaw> = [
  loginRoute,
  redirectRoute,
  ...appRoutes,
  // notFound
]

const router = createRouter({
  routes,
  strict: true,
  history: createWebHistory('/'),
  // history: process.env.NODE_ENV === 'development' ? createWebHistory('/') : createWebHistory('/pages/wx/'),
  scrollBehavior: () => ({ left: 0, top: 0 })
})

const whiteList = ['login', 'notFound']

router.beforeEach(async (to: RouteLocation, from: RouteLocation, next) => {
  const userStore = useUserStore()
  const token = Auth.getToken()
  next()
  return
  if (token) {
    next()
    // if (to.name === 'login') {
    //   next()
    // } else {
    //   if (userStore.permissions.length > 0) {
    //     if (userStore.canNextTo(to)) {
    //       next()
    //     } else {
    //       if (whiteList.some(it => it === to.name)) {
    //         next()
    //       } else {
    //         // next('/404')
    //         next() // FIXME: 404页面暂时不处理
    //       }
    //     }
    //   } else {
    //     next(`/login?redirect=${to.path}`)
    //   }
    // }
  } else {
    if (whiteList.some(it => it === to.name)) {
      next()
    } else {
      next(`/login?redirect=${to.path}`)
    }
  }
})

router.onError(err => {
  console.log('route error', err)
})

export default router
