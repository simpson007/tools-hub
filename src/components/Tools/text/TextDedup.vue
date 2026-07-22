<script setup lang="ts">
import { ref, computed } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'

const input = ref('苹果\n香蕉\n苹果\n橙子\n香蕉')
const ignoreCase = ref(false)
const ignoreSpace = ref(false)

const lines = computed(() => input.value.split('\n'))

const deduped = computed(() => {
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of lines.value) {
    let key = raw
    if (ignoreSpace.value) key = key.trim()
    if (ignoreCase.value) key = key.toLowerCase()
    if (key === '' && raw === '') {
      // 保留空行但不过滤重复空行
      out.push(raw)
      continue
    }
    if (seen.has(key)) continue
    seen.add(key)
    out.push(raw)
  }
  return out
})

const result = computed(() => deduped.value.join('\n'))
const removed = computed(() => lines.value.length - deduped.value.length)

function clearAll() { input.value = '' }
async function copyRes() { await copyText(result.value) }
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="文本去重" icon="🧹" badge="文本" category="文本处理" />

    <div class="comic-paper p-4 rounded-2xl">
      <label class="comic-label">{{ $tr('原始文本（每行一条）') }}</label>
      <textarea v-model="input" class="comic-input h-40" :placeholder="$tr('每行一条，自动去除重复行')" />

      <div class="flex flex-wrap gap-4 mt-3">
        <label class="comic-check">
          <input type="checkbox" v-model="ignoreCase" /> {{ $tr('忽略大小写') }}
        </label>
        <label class="comic-check">
          <input type="checkbox" v-model="ignoreSpace" /> {{ $tr('忽略首尾空格') }}
        </label>
      </div>

      <div class="flex gap-3 mt-3">
        <button class="comic-btn comic-btn-sm" @click="copyRes">📋 {{ $tr('复制结果') }}</button>
        <button class="comic-btn comic-btn-sm comic-btn-red" @click="clearAll">🗑 {{ $tr('清空') }}</button>
        <span class="comic-stat-box">{{ $tr('共') }} {{ lines.length }} {{ $tr('行 · 去除') }} {{ removed }} {{ $tr('行重复') }}</span>
      </div>

      <label class="comic-label mt-4">{{ $tr('去重结果') }}</label>
      <textarea :value="result" class="comic-input h-40 bg-yellow-50" readonly />
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">按行对文本去重，支持忽略大小写与首尾空格。常用于清洗日志、名单、关键词列表。</p>
    </ToolDetail>
  </div>
</template>
