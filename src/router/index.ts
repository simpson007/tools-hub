import { watch } from 'vue'
import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import { tools } from '../data/tools'
import { i18n } from '../i18n'
import { getToolTitle } from '../i18n/catalog'

// 静态页面路由
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { titleKey: 'meta.homeTitle' }
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('@/views/About.vue'),
    meta: { titleKey: 'meta.aboutTitle' }
  }
]

// 遍历 tools 动态注册路由
tools.forEach(tool => {
  routes.push({
    path: `/${tool.key}`,
    name: tool.key,
    component: tool.component,
    meta: {
      toolInfo: tool
    }
  })
})

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  async scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    if (to.hash) {
      await waitForHashTarget(to.hash)
      return { el: to.hash, top: 80, behavior: 'smooth' }
    }
    return { top: 0 }
  }
})

function waitForHashTarget(hash: string, timeout = 2000): Promise<void> {
  const id = hash.slice(1)
  if (document.getElementById(id)) return Promise.resolve()

  return new Promise((resolve) => {
    let timer: number | undefined
    const observer = new MutationObserver(() => {
      if (document.getElementById(id)) finish()
    })
    const finish = () => {
      observer.disconnect()
      if (timer) window.clearTimeout(timer)
      resolve()
    }

    observer.observe(document.body, { childList: true, subtree: true })
    timer = window.setTimeout(finish, timeout)
  })
}

router.beforeEach((to, _from, next) => {
  if ((to.meta as any)?.toolInfo?.key) {
    try {
      const raw = localStorage.getItem('comicbox:recent')
      const arr: string[] = raw ? JSON.parse(raw).filter((x: unknown) => typeof x === 'string') : []
      const key = (to.meta as any).toolInfo.key as string
      const i = arr.indexOf(key)
      if (i >= 0) arr.splice(i, 1)
      arr.unshift(key)
      if (arr.length > 8) arr.length = 8
      localStorage.setItem('comicbox:recent', JSON.stringify(arr))
    } catch { /* ignore */ }
  }
  next()
})

function updateDocumentTitle() {
  const route = router.currentRoute.value
  const tool = route.meta?.toolInfo as typeof tools[number] | undefined
  if (tool) {
    document.title = `${getToolTitle(tool)} - COMIC BOX`
    return
  }
  const titleKey = route.meta?.titleKey as string | undefined
  document.title = titleKey ? i18n.global.t(titleKey) : 'COMIC BOX'
}

router.afterEach(updateDocumentTitle)
watch(i18n.global.locale, updateDocumentTitle)

export default router
