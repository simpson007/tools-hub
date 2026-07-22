<template>
  <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 border-b-3 border-comic-ink pb-6">
    <div class="flex items-center gap-4">
      <!-- 返回首页按钮 -->
      <router-link 
        to="/" 
        class="comic-btn comic-btn-red text-xs md:text-sm py-2 px-3 flex items-center gap-1"
      >
        <span>⬅</span> <span>{{ t('common.back') }}</span>
      </router-link>
      
      <div class="flex items-center gap-2">
        <img v-if="toolIcon" :src="toolIcon" alt="" width="48" height="48" class="w-12 h-12 object-contain flex-none" />
        <h1 class="text-2xl md:text-3xl font-black text-comic-ink tracking-wide comic-title-3d">
          {{ toolTitle }}
        </h1>
      </div>
    </div>
    
    <div class="flex items-center gap-3 self-start md:self-auto">
      <ComicBurst v-if="toolBadge" :type="toolBadge === 'HOT' ? 'red' : 'yellow'" size="sm">
        {{ toolBadge }}
      </ComicBurst>
      <span class="bg-comic-blue text-white font-extrabold text-xs px-3 py-1 border-2 border-comic-ink rounded shadow-comic-sm">
        {{ categoryTitle }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { categories } from '../../data/tools'
import { getCategoryTitle, getToolTitle } from '../../i18n/catalog'
import { translateLiteral } from '../../i18n/literals'
import type { ToolItem } from '../../types/tool'
import ComicBurst from './ComicBurst.vue'

const props = defineProps<{
  title?: string
  icon?: string
  badge?: string
  category?: string
}>()

const route = useRoute()
const { t } = useI18n()

// 优先使用传入的 props，否则读取路由元数据中的 toolInfo
const toolInfo = computed(() => {
  return route.meta?.toolInfo as ToolItem | undefined
})

const toolTitle = computed(() => {
  return toolInfo.value ? getToolTitle(toolInfo.value) : props.title || t('common.unknownTool')
})

const toolIcon = computed(() => {
  return toolInfo.value?.icon || props.icon || ''
})

const toolBadge = computed(() => {
  const badge = props.badge || toolInfo.value?.badge
  return badge ? translateLiteral(badge) : null
})

const categoryTitle = computed(() => {
  const toolCategory = toolInfo.value?.category
  if (toolCategory) {
    const cat = categories.find(c => c.key === toolCategory)
    return cat ? getCategoryTitle(cat) : toolCategory
  }
  if (props.category) {
    const cat = categories.find(c => c.key === props.category)
    return cat ? getCategoryTitle(cat) : props.category
  }
  return t('common.utilities')
})
</script>
