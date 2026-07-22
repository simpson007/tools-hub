<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
    <div
      v-for="(tool, index) in tools"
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
          <h3 class="font-black text-lg text-comic-ink mb-1">
            {{ getToolTitle(tool) }}
          </h3>
          <p class="text-xs font-bold text-comic-ink/75 line-clamp-2">
            {{ getToolDescription(tool) }}
          </p>
        </div>
        <div class="text-[10px] font-black text-comic-ink/50 uppercase mt-4">
          {{ categoryName(tool.category) }}
        </div>
      </router-link>

      <!-- 收藏按钮 -->
      <button
        @click.stop.prevent="toggle(tool.key)"
        class="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full border-2 border-comic-ink bg-white shadow-comic-sm hover:scale-110 transition-transform"
        :title="isfav(tool.key) ? t('common.removeFavorite') : t('common.addFavorite')"
      >
        <span class="text-base leading-none">{{ isfav(tool.key) ? '⭐' : '☆' }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { categories } from '../../data/tools'
import { getCategoryTitle, getToolDescription, getToolTitle } from '../../i18n/catalog'
import type { ToolItem } from '../../types/tool'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps<{
  tools: ToolItem[]
  isfav: (key: string) => boolean
  toggle: (key: string) => void
}>()

function categoryName(catKey: string) {
  const cat = categories.find((c) => c.key === catKey)
  return cat ? getCategoryTitle(cat) : catKey
}
</script>
