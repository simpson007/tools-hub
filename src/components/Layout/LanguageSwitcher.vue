<template>
  <div
    class="flex h-8 flex-none items-stretch overflow-hidden rounded border-3 border-comic-ink bg-white shadow-comic-sm"
    role="group"
    :aria-label="t('language.label')"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="min-w-10 px-2 text-[11px] font-black transition-colors first:border-r-2 first:border-comic-ink"
      :class="locale === option.value ? 'bg-comic-yellow' : 'bg-white hover:bg-comic-paper'"
      :aria-pressed="locale === option.value"
      :title="option.title"
      @click="setLocale(option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { setLocale, type AppLocale } from '../../i18n'

const { locale, t } = useI18n()

const options = computed<{ value: AppLocale; label: string; title: string }[]>(() => [
  { value: 'zh-CN', label: '中', title: t('language.chinese') },
  { value: 'en-US', label: 'EN', title: 'English' },
])
</script>
