<template>
  <header class="bg-white border-b-4 border-comic-ink h-16 sticky top-0 z-40 px-4 md:px-8 flex items-center justify-between shadow-[0_4px_0_0_#000000]">
    <!-- 左侧 Logo 与名称 -->
    <router-link 
      to="/" 
      class="flex items-center gap-2 md:gap-3 active:scale-95 transition-transform duration-100 animate-pulse"
    >
      <img :src="brandIcons.mark" alt="COMIC BOX" width="40" height="40" class="w-9 h-9 md:w-10 md:h-10 object-contain select-none pointer-events-none" />
      <span class="hidden c-sm:inline text-xl md:text-3xl tracking-widest comic-title-hero py-1">
        COMIC BOX
      </span>
    </router-link>

    <!-- 中部搜索框 -->
    <div class="flex-1 min-w-0 max-w-48 md:max-w-md mx-2 md:mx-4 relative">
      <span class="absolute left-3 top-1/2 -translate-y-1/2 text-sm select-none pointer-events-none">🔍</span>
      <input 
        v-model="store.searchQuery"
        type="text" 
        :placeholder="t('common.searchPlaceholder')"
        :aria-label="t('common.searchPlaceholder')"
        class="comic-input pl-9 pr-8 py-1 text-xs md:text-sm w-full"
      />
      <button 
        v-if="store.searchQuery"
        @click="store.searchQuery = ''"
        class="absolute right-3 top-1/2 -translate-y-1/2 hover:text-comic-red font-black text-xs"
      >
        ❌
      </button>
    </div>
    
    <LanguageSwitcher class="mr-2" />

    <!-- 右侧菜单按钮 (手机端展开侧滑抽屉) -->
    <button 
      @click="store.toggleSidebar()"
      class="c-sm:hidden w-9 h-9 flex items-center justify-center border-3 border-comic-ink rounded bg-comic-yellow shadow-comic-sm active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_0_#000000] transition-all"
    >
      <span class="text-xs font-black">{{ t('common.menu') }}</span>
    </button>
  </header>
</template>

<script setup lang="ts">
import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useComponentStore } from '../../store/component'
import { brandIcons } from '../../utils/iconAssets'
import LanguageSwitcher from './LanguageSwitcher.vue'

const store = useComponentStore()
const route = useRoute()
const router = useRouter()
const { t } = useI18n()

// 如果在详情页或关于页，输入搜索内容自动切回首页进行实时检索
watch(() => store.searchQuery, (newVal) => {
  if (newVal.trim() && route.path !== '/') {
    router.push('/')
  }
})
</script>
