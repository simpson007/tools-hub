import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { tools } from '../data/tools'

// 静态页面路由
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { title: '首页 - COMIC BOX' }
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('@/views/About.vue'),
    meta: { title: '关于本站 - COMIC BOX' }
  }
]

// 遍历 tools 动态注册路由
tools.forEach(tool => {
  routes.push({
    path: `/${tool.key}`,
    name: tool.key,
    component: tool.component,
    meta: {
      title: `${tool.title} - COMIC BOX`,
      toolInfo: tool
    }
  })
})

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// 全局路由守卫修改标题
router.beforeEach((to, _from, next) => {
  if (to.meta?.title) {
    document.title = to.meta.title as string
  }
  next()
})

export default router
