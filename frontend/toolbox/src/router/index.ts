import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

import { getDefaultWorkspacePath } from '@/modules/system/toolbox'
import { pinia } from '@/stores'
import { useAuthStore } from '@/stores/auth'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/modules/system/views/HomeView.vue'),
    meta: {
      title: '首页',
    },
  },
  {
    path: '/intro',
    name: 'intro',
    component: () => import('@/modules/system/views/LandingView.vue'),
    meta: {
      title: '业务说明',
    },
  },
  {
    path: '/manual',
    name: 'manual',
    component: () => import('@/modules/system/views/ManualView.vue'),
    meta: {
      title: '使用手册',
    },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/modules/system/views/LoginView.vue'),
    meta: {
      title: '登录',
    },
  },
  {
    path: '/403',
    name: 'forbidden',
    component: () => import('@/modules/system/views/ForbiddenView.vue'),
    meta: {
      title: '无权限',
    },
  },
  {
    path: '/workspace',
    component: () => import('@/layout/AppLayout.vue'),
    redirect: getDefaultWorkspacePath(),
    meta: {
      title: '工作台',
      requiresAuth: true,
    },
    children: [
      {
        path: 'inventory',
        name: 'inventory',
        component: () => import('@/modules/inventory/views/InventoryListView.vue'),
        meta: {
          title: '库存台账',
          requiresAuth: true,
        },
      },
      {
        path: 'import-tasks',
        name: 'import-tasks',
        component: () => import('@/modules/import-task/views/ImportTaskView.vue'),
        meta: {
          title: '导入任务',
          requiresAuth: true,
        },
      },
      {
        path: 'document-center',
        name: 'document-center',
        component: () => import('@/modules/system/views/ToolPlaceholderView.vue'),
        meta: {
          title: '资料中心',
          requiresAuth: true,
        },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return {
      left: 0,
      top: 0,
    }
  },
})

router.beforeEach((to) => {
  const authStore = useAuthStore(pinia)

  if (authStore.token && !authStore.isAuthenticated) {
    authStore.clearSession()
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return {
      path: '/login',
      query: {
        redirect: to.fullPath,
      },
    }
  }

  return true
})

router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : 'ToolBox'
  document.title = `${title} | Synlog`
})

export default router
