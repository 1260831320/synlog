import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

import { pinia } from '@/stores'
import { useAuthStore } from '@/stores/auth'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/modules/system/views/LoginView.vue'),
    meta: {
      title: 'Login',
    },
  },
  {
    path: '/403',
    name: 'forbidden',
    component: () => import('@/modules/system/views/ForbiddenView.vue'),
    meta: {
      title: 'Forbidden',
    },
  },
  {
    path: '/',
    component: () => import('@/layout/AppLayout.vue'),
    redirect: '/inventory',
    meta: {
      title: 'Synlog',
      requiresAuth: true,
    },
    children: [
      {
        path: 'inventory',
        name: 'inventory',
        component: () => import('@/modules/inventory/views/InventoryListView.vue'),
        meta: {
          title: 'Inventory Ledger',
          requiresAuth: true,
        },
      },
      {
        path: 'import-tasks',
        name: 'import-tasks',
        component: () => import('@/modules/import-task/views/ImportTaskView.vue'),
        meta: {
          title: 'Import Tasks',
          requiresAuth: true,
        },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/inventory',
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

  if (to.path === '/login' && authStore.isAuthenticated) {
    return '/inventory'
  }

  return true
})

router.afterEach((to) => {
  document.title = `${String(to.meta.title)} | Synlog`
})

export default router
