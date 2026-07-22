<template>
  <div class="mt-8 border-t-3 border-comic-ink pt-6">
    <div class="flex items-center gap-2 mb-4">
      <span class="text-xl">💡</span>
      <h3 class="font-black text-lg text-comic-ink">{{ t('detail.noteTitle') }}</h3>
    </div>
    
    <div class="flex items-start gap-4">
      <!-- 漫画风机器人，作为气泡的说话者 -->
      <div class="hidden sm:flex flex-shrink-0 flex-col items-center">
        <div class="w-12 h-12 rounded-full border-3 border-comic-ink bg-white flex items-center justify-center shadow-comic-sm overflow-hidden">
          <img :src="brandIcons.assistant" alt="" width="48" height="48" class="w-full h-full object-contain" />
        </div>
        <span class="text-[10px] font-black text-comic-ink mt-1">{{ t('detail.assistant') }}</span>
      </div>
      
      <!-- 气泡 -->
      <ComicBubble direction="left" class="flex-1">
        <div class="text-comic-ink space-y-2">
          <slot v-if="locale === 'zh-CN'">
            <p>{{ t('detail.defaultNote') }}</p>
          </slot>
          <p v-else>{{ englishDescription }}</p>
        </div>
      </ComicBubble>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { getToolDescription } from '../../i18n/catalog'
import type { ToolItem } from '../../types/tool'
import { brandIcons } from '../../utils/iconAssets'
import ComicBubble from './ComicBubble.vue'

defineProps<{ title?: string }>()

const route = useRoute()
const { locale, t } = useI18n()
const englishDescription = computed(() => {
  const tool = route.meta?.toolInfo as ToolItem | undefined
  return tool ? getToolDescription(tool, 'en-US') : t('detail.defaultNote')
})
</script>
