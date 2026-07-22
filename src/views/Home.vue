<template>
  <div class="space-y-10">
    <!-- 顶部 Banner 区域 (漫画格样式) - 升级为 4px 描边并引入动态动作线与音效震动大字 -->
    <div class="comic-panel p-6 bg-comic-yellow relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
      <!-- 动态放射动作线 (置于黄色背景卡片底层) -->
      <div class="comic-action-lines"></div>
      
      <!-- 装饰用网点底纹 -->
      <div class="absolute inset-0 comic-dots-pattern opacity-10 pointer-events-none z-10"></div>
      
      <div class="relative z-10 max-w-xl space-y-3">
        <div class="inline-block bg-comic-red text-white font-black text-xs px-3 py-1 border-2 border-comic-ink rounded shadow-comic-sm uppercase tracking-wide -skew-x-6">
          {{ t('home.kicker') }}
        </div>
        <div class="flex items-center gap-3">
          <div class="comic-sound-effect select-none filter drop-shadow-[2px_2px_0px_#000000]">POW!</div>
          <h1 class="text-4xl md:text-6xl tracking-wider comic-title-hero leading-none py-1.5">
            COMIC BOX!
          </h1>
        </div>
        <p class="font-extrabold text-sm md:text-base text-comic-ink leading-relaxed pt-1">
          {{ t('home.intro') }}
        </p>
      </div>

      <!-- 漫画助理发声气泡 -->
      <div class="relative z-10 flex-shrink-0 flex items-center gap-4">
        <ComicBubble direction="right" class="max-w-xs">
          <p class="text-xs font-bold leading-normal">
            {{ t('home.privacyBubble') }}
          </p>
        </ComicBubble>
        <div class="hidden md:flex flex-col items-center">
          <div class="w-16 h-16 rounded-full border-3 border-comic-ink bg-white flex items-center justify-center shadow-comic-sm overflow-hidden">
            <img :src="brandIcons.assistant" alt="" width="64" height="64" class="w-full h-full object-contain" />
          </div>
          <span class="text-xs font-black text-comic-ink mt-1">{{ t('home.assistant') }}</span>
        </div>
      </div>
    </div>

    <!-- 搜索过滤结果展示 -->
    <div v-if="store.searchQuery.trim()" class="space-y-6">
      <div class="flex items-center gap-3">
        <ComicBurst type="red" size="sm" skew="left">SEARCH</ComicBurst>
        <h2 class="text-xl md:text-2xl font-black text-comic-ink">
          {{ t('home.results', { count: filteredTools.length }) }}
        </h2>
      </div>

      <div v-if="filteredTools.length > 0" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <div
          v-for="(tool, index) in filteredTools"
          :key="tool.key"
          class="relative"
        >
          <router-link
            :to="'/' + tool.key"
            class="comic-panel comic-panel-hover p-5 bg-white relative flex flex-col justify-between min-h-[160px] cursor-pointer block"
            :class="[index % 2 === 0 ? 'hover:rotate-1' : 'hover:-rotate-1']"
          >
            <div>
              <div class="flex items-center justify-between mb-3">
                <img
                  :src="tool.icon"
                  alt=""
                  width="56"
                  height="56"
                  loading="lazy"
                  decoding="async"
                  class="w-14 h-14 object-contain select-none pointer-events-none"
                />
              </div>
              <h3 class="font-black text-lg text-comic-ink mb-1 group-hover:text-comic-blue">
                {{ getToolTitle(tool) }}
              </h3>
              <p class="text-xs font-bold text-comic-ink/75 line-clamp-2">
                {{ getToolDescription(tool) }}
              </p>
            </div>
            <div class="text-[10px] font-black text-comic-ink/50 uppercase mt-4">
              {{ t('common.category') }}: {{ getCategoryName(tool.category) }}
            </div>
          </router-link>
          <button
            @click.stop.prevent="toggleFav(tool.key)"
            class="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full border-2 border-comic-ink bg-white shadow-comic-sm hover:scale-110 transition-transform"
            :title="isFav(tool.key) ? t('common.removeFavorite') : t('common.addFavorite')"
          >
            <span class="text-base leading-none">{{ isFav(tool.key) ? '⭐' : '☆' }}</span>
          </button>
        </div>
      </div>

      <div v-else class="comic-panel p-12 bg-white text-center">
        <img :src="brandIcons.emptyState" alt="" width="112" height="112" class="w-28 h-28 object-contain mx-auto mb-4" />
        <h3 class="text-xl font-black text-comic-ink mb-2">{{ t('home.noResults') }}</h3>
        <p class="text-sm font-bold text-comic-ink/65">{{ t('home.noResultsHint') }}</p>
        <button 
          @click="store.searchQuery = ''"
          class="comic-btn text-xs py-2 px-4 mt-4"
        >
          {{ t('home.clearSearch') }}
        </button>
      </div>
    </div>

    <!-- 我的收藏 / 最近使用 -->
    <div v-if="!store.searchQuery.trim() && (favTools.length || recentTools.length)" class="space-y-8">
      <div v-if="favTools.length" class="space-y-6">
        <div class="flex items-center gap-3">
          <ComicBurst type="red" size="sm" skew="left">FAV</ComicBurst>
          <h2 class="text-xl md:text-2xl font-black text-comic-ink">{{ t('home.favorites') }}</h2>
        </div>
        <ToolGrid :tools="favTools" :isfav="isFav" :toggle="toggleFav" />
      </div>

      <div v-if="recentTools.length" class="space-y-6">
        <div class="flex items-center gap-3">
          <ComicBurst type="blue" size="sm" skew="left">RECENT</ComicBurst>
          <h2 class="text-xl md:text-2xl font-black text-comic-ink">{{ t('home.recent') }}</h2>
        </div>
        <ToolGrid :tools="recentTools" :isfav="isFav" :toggle="toggleFav" />
      </div>
    </div>

    <!-- 正常分类列表 -->
    <div v-if="!store.searchQuery.trim()" class="space-y-12">
      <div 
        v-for="cat in categories" 
        :key="cat.key" 
        :id="'category-' + cat.key"
        class="space-y-6 scroll-mt-24"
      >
        <!-- 分类标志 (全新重构：美漫云朵心声气泡，以渐变小圆泡作为方向指引，视觉圆润生动且保证排版对齐) -->
        <div class="flex items-center pt-4 pb-3">
          <div class="relative inline-block transform rotate-[-2.5deg] hover:rotate-1 hover:scale-105 transition-all duration-200 cursor-pointer select-none">
            
            <!-- 底层偏置黑色块投影 (圆角胶囊舱尺寸同步，平移 5px，产生三维悬浮浮雕感) -->
            <div class="absolute inset-0 bg-comic-ink rounded-full translate-x-1.5 translate-y-1.5 border-4 border-comic-ink"></div>
            
            <!-- 上层主体胶囊卡片 (4px 描边，线性渐变底，圆角 rounded-full，视觉饱满圆滑) -->
            <div 
              class="relative z-10 flex items-center gap-3.5 px-7 py-3 border-4 border-comic-ink rounded-full select-none"
              :style="getCategoryBgStyle(cat.key)"
            >
              <!-- 主体背景的网点点缀 -->
              <div class="absolute inset-0 comic-dots-pattern opacity-10 pointer-events-none z-10 rounded-full"></div>
              
              <!-- 气泡内容：分类图标 + 汉字大字 (大字号，高反差对比，字字清晰) -->
              <img
                :src="cat.icon"
                alt=""
                width="40"
                height="40"
                loading="lazy"
                decoding="async"
                class="relative z-20 w-10 h-10 object-contain filter drop-shadow-[1.5px_1.5px_0px_#000]"
              />
              <span 
                class="relative z-20 tracking-widest text-lg md:text-xl font-black whitespace-nowrap" 
                :style="getCategoryTextStyle(cat.key)"
              >
                {{ getCategoryTitle(cat) }}
              </span>
              
            </div>

            <!-- 左下角点缀：漫画心声气泡小圆圈 (Thought Bubble Circles) -->
            <!-- 中型指引圆泡 -->
            <div class="absolute left-[24px] bottom-[-14px] z-20 flex items-center justify-center">
              <div class="absolute inset-0 bg-comic-ink rounded-full translate-x-1 translate-y-1"></div>
              <div 
                class="relative w-4 h-4 border-3 border-comic-ink rounded-full"
                :style="{ background: getCategoryBubbleTailBg(cat.key) }"
              ></div>
            </div>
            <!-- 小型指引圆泡 -->
            <div class="absolute left-[10px] bottom-[-22px] z-20 flex items-center justify-center">
              <div class="absolute inset-0 bg-comic-ink rounded-full translate-x-0.5 translate-y-0.5"></div>
              <div 
                class="relative w-2.5 h-2.5 border-3 border-comic-ink rounded-full"
                :style="{ background: getCategoryBubbleTailBg(cat.key) }"
              ></div>
            </div>
          </div>
        </div>

        <!-- 工具网格 -->
        <ToolGrid :tools="getToolsByCategory(cat.key)" :isfav="isFav" :toggle="toggleFav" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { categories, tools } from '../data/tools'
import { getCategoryTitle, getToolDescription, getToolTitle } from '../i18n/catalog'
import { useComponentStore } from '../store/component'
import { useFavorites } from '../composables/useFavorites'
import { brandIcons } from '../utils/iconAssets'
import ComicBubble from '../components/Layout/ComicBubble.vue'
import ComicBurst from '../components/Layout/ComicBurst.vue'
import ToolGrid from '../components/Layout/ToolGrid.vue'

const store = useComponentStore()
const { t } = useI18n()
const { favorites, recent, isFav, toggleFav } = useFavorites()

const toolMap = computed(() => {
  const m: Record<string, typeof tools[number]> = {}
  tools.forEach((t) => (m[t.key] = t))
  return m
})

const favTools = computed(() => favorites.value.map((k) => toolMap.value[k]).filter(Boolean))
const recentTools = computed(() => recent.value.map((k) => toolMap.value[k]).filter(Boolean))

// 根据搜索关键词进行前端过滤
const filteredTools = computed(() => {
  const query = store.searchQuery.trim().toLowerCase()
  if (!query) return []
  return tools.filter(tool => {
    return getToolTitle(tool, 'zh-CN').toLowerCase().includes(query) ||
           getToolTitle(tool, 'en-US').toLowerCase().includes(query) ||
           getToolDescription(tool, 'zh-CN').toLowerCase().includes(query) ||
           getToolDescription(tool, 'en-US').toLowerCase().includes(query) ||
           tool.key.toLowerCase().includes(query)
  })
})

const getToolsByCategory = (catKey: string) => {
  return tools.filter(tool => tool.category === catKey)
}

const getCategoryName = (catKey: string) => {
  const cat = categories.find(c => c.key === catKey)
  return cat ? getCategoryTitle(cat) : catKey
}

// 不同的分类赋予不同的爆炸星颜色
const getCategoryColor = (catKey: string) => {
  switch (catKey) {
    case 'text': return 'yellow'
    case 'dev': return 'blue'
    case 'image': return 'red'
    case 'data': return 'green'
    case 'life': return 'white'
    case 'fun':
    default:
      return 'yellow'
  }
}

// 不同的分类赋予高饱和渐变背景（杰克·科比美漫视觉）
const getCategoryBgStyle = (catKey: string) => {
  switch (catKey) {
    case 'text': 
      return { background: 'linear-gradient(135deg, #FFD700 0%, #FF8C00 100%)' }
    case 'dev': 
      return { background: 'linear-gradient(135deg, #1E90FF 0%, #0052D4 100%)' }
    case 'image': 
      return { background: 'linear-gradient(135deg, #E23636 0%, #9B0000 100%)' }
    case 'data': 
      return { background: 'linear-gradient(135deg, #2ECC40 0%, #11998e 100%)' }
    case 'life': 
      return { background: 'linear-gradient(135deg, #FFFEF0 0%, #D8D8C0 100%)' }
    case 'fun':
    default:
      return { background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%)' }
  }
}

// 动态计算中文字体样式，避免细字笔画在描边下糊化
const getCategoryTextStyle = (catKey: string) => {
  // 深色底板：纯白字 + 黑色单向3D阴影
  if (['dev', 'image', 'data'].includes(catKey)) {
    return {
      color: '#FFFFFF',
      textShadow: '2.5px 2.5px 0px #000000',
      fontFamily: '"Impact", "Arial Black", "PingFang SC", "Heiti SC", "Microsoft YaHei", sans-serif',
      fontWeight: '900'
    }
  } else {
    // 浅色底板：纯黑字 + 白色单向3D阴影 (对比强烈，绝不粘连)
    return {
      color: '#000000',
      textShadow: '2.5px 2.5px 0px #FFFFFF',
      fontFamily: '"Impact", "Arial Black", "PingFang SC", "Heiti SC", "Microsoft YaHei", sans-serif',
      fontWeight: '900'
    }
  }
}

// 不同的分类气泡三角形尾部对应的底色 (与渐变底色融合，呈现一体化的呼喊气泡)
const getCategoryBubbleTailBg = (catKey: string) => {
  switch (catKey) {
    case 'text': return '#FF8C00'  // 黄色卡片底部深黄色
    case 'dev': return '#0052D4'   // 蓝色卡片底部深蓝色
    case 'image': return '#9B0000'  // 红色卡片底部深红色
    case 'data': return '#11998e'   // 绿色卡片底部深绿
    case 'life': return '#D8D8C0'   // 白色卡片底部灰泥白
    case 'fun':
    default:
      return '#FF8E53'             // 粉红卡片底部橙红
  }
}
</script>
