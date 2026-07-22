<template>
  <div>
    <!-- 手机端遮罩层 -->
    <div 
      v-if="store.isSidebarOpen"
      @click="store.setSidebar(false)"
      class="fixed inset-0 bg-comic-ink/40 z-30 c-sm:hidden"
    ></div>

    <!-- 侧栏主体 -->
    <aside 
      class="fixed c-sm:sticky top-16 left-0 h-[calc(100vh-4rem)] w-60 bg-comic-paper border-r-4 border-comic-ink z-30 transition-transform duration-300 ease-in-out transform flex flex-col justify-between"
      :class="[
        store.isSidebarOpen ? 'translate-x-0' : '-translate-x-full c-sm:translate-x-0'
      ]"
    >
      <!-- 分类列表 -->
      <div class="p-4 space-y-3 overflow-y-auto flex-1">
        <div 
          class="px-2.5 py-1 bg-comic-ink text-white text-xs uppercase tracking-widest inline-block rounded shadow-comic-sm -skew-x-6"
          style="font-family: 'Bangers', cursive, sans-serif;"
        >
          ⚡ NAVIGATION ⚡
        </div>
        
        <div class="space-y-2.5 pt-2">
          <!-- 全部工具按钮 -->
          <button 
            @click="handleCategoryClick('')"
            class="w-full text-left font-black text-sm py-2 px-4 border-4 border-comic-ink rounded-lg bg-white shadow-comic-sm hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-comic-md active:translate-x-[2px] active:translate-y-[2px] active:shadow-comic-sm transition-all flex items-center gap-3"
            :class="[
              store.activeCategory === '' ? 'bg-comic-yellow' : ''
            ]"
          >
            <img :src="brandIcons.mark" alt="" width="32" height="32" class="w-8 h-8 object-contain" />
            <span class="font-extrabold">{{ t('common.allTools') }}</span>
          </button>
          
          <!-- 分类按钮 -->
          <button 
            v-for="cat in categories" 
            :key="cat.key"
            @click="handleCategoryClick(cat.key)"
            class="w-full text-left font-black text-sm py-2.5 px-4 border-4 border-comic-ink rounded-lg bg-white shadow-comic-sm hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-comic-md active:translate-x-[2px] active:translate-y-[2px] active:shadow-comic-sm transition-all flex items-center gap-3"
            :class="[
              store.activeCategory === cat.key ? 'bg-comic-yellow' : ''
            ]"
          >
            <img :src="cat.icon" alt="" width="32" height="32" loading="lazy" decoding="async" class="w-8 h-8 object-contain" />
            <span class="font-extrabold">{{ getCategoryTitle(cat) }}</span>
          </button>
        </div>
      </div>
      
      <!-- 底部关于本站 -->
      <div class="p-4 border-t-4 border-comic-ink bg-white">
        <router-link 
          to="/about"
          @click="store.setSidebar(false)"
          class="w-full py-2 px-4 text-center border-4 border-comic-ink rounded-lg bg-comic-blue text-white shadow-comic-sm hover:translate-y-[-2px] hover:shadow-comic-md active:translate-y-[2px] active:shadow-comic-sm transition-all block font-bold text-sm"
          style="font-family: 'Bangers', cursive, sans-serif; letter-spacing: 0.1em; text-shadow: 1.5px 1.5px 0px #000;"
        >
          ℹ️ ABOUT COMIC BOX
        </router-link>
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { categories } from '../../data/tools'
import { getCategoryTitle } from '../../i18n/catalog'
import { useComponentStore } from '../../store/component'
import { brandIcons } from '../../utils/iconAssets'

const store = useComponentStore()
const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const handleCategoryClick = async (key: string) => {
  store.activeCategory = key
  store.setSidebar(false)
  store.searchQuery = ''
  const hash = key ? `#category-${key}` : ''

  if (route.path !== '/' || route.hash !== hash) {
    await router.push({ path: '/', hash })
    return
  }

  await nextTick()
  requestAnimationFrame(() => scrollToCategory(key))
}

const scrollToCategory = (key: string) => {
  if (key === '') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  const el = document.getElementById(`category-${key}`)
  if (el) {
    const yOffset = -80 // 顶栏高度 64px 加上间距
    const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
    window.scrollTo({ top: y, behavior: 'smooth' })
  }
}
</script>
