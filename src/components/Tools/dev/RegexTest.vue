<script setup lang="ts">
import { ref, computed } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'
import { translateLiteral } from '../../../i18n/literals'

const pattern = ref('(\\w+)@(\\w+)\\.(\\w+)')
const flags = ref('g')
const text = ref('联系：alice@example.com 或 bob@test.org')

const error = ref('')
const matches = computed<{ value: string; groups: string[]; index: number }[]>(() => {
  error.value = ''
  if (!pattern.value) return []
  let re: RegExp
  try {
    re = new RegExp(pattern.value, flags.value)
  } catch (e) {
    error.value = translateLiteral('正则语法错误：') + (e as Error).message
    return []
  }
  const out: { value: string; groups: string[]; index: number }[] = []
  let m: RegExpExecArray | null
  // 防止零宽匹配死循环
  let guard = 0
  while ((m = re.exec(text.value)) !== null) {
    out.push({ value: m[0], groups: m.slice(1).map(String), index: m.index })
    if (m.index === re.lastIndex) re.lastIndex++
    if (++guard > 5000) break
  }
  return out
})

// 高亮：把匹配片段包成标记
const highlighted = computed(() => {
  if (!matches.value.length) return escapeHtml(text.value)
  const ps = matches.value.map(x => x.index).sort((a, b) => a - b)
  let html = ''
  let cursor = 0
  for (const mt of matches.value) {
    html += escapeHtml(text.value.slice(cursor, mt.index))
    html += '<mark class="comic-mark">' + escapeHtml(mt.value) + '</mark>'
    cursor = mt.index + mt.value.length
  }
  html += escapeHtml(text.value.slice(cursor))
  return html
})

function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

async function copyRes() {
  await copyText(matches.value.map(x => x.value).join('\n'))
}
function clearAll() { text.value = ''; pattern.value = '' }
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="正则测试" icon="🔍" badge="开发" category="开发工具" />

    <div class="comic-paper p-4 rounded-2xl">
      <div class="flex items-center gap-2 flex-wrap">
        <span class="comic-monospace">/</span>
        <input v-model="pattern" class="comic-input flex-1 comic-monospace" :placeholder="$tr('正则表达式')" />
        <span class="comic-monospace">/</span>
        <input v-model="flags" class="comic-input w-20 comic-monospace" placeholder="gim" />
      </div>

      <div v-if="error" class="comic-bubble comic-bubble-red mt-2">{{ error }}</div>

      <label class="comic-label mt-3">{{ $tr('测试文本') }}</label>
      <textarea v-model="text" class="comic-input h-32" :placeholder="$tr('在此粘贴待匹配文本')" />

      <label class="comic-label mt-3">{{ $tr('高亮预览') }}</label>
      <div class="comic-input h-32 overflow-auto whitespace-pre-wrap break-words bg-white" v-html="highlighted" />

      <div class="flex gap-3 mt-3 items-center flex-wrap">
        <button class="comic-btn comic-btn-sm" @click="copyRes">📋 {{ $tr('复制匹配') }}</button>
        <button class="comic-btn comic-btn-sm comic-btn-red" @click="clearAll">🗑 {{ $tr('清空') }}</button>
        <span class="comic-stat-box">{{ $tr('匹配到') }} {{ matches.length }} {{ $tr('处') }}</span>
      </div>

      <div v-if="matches.length" class="mt-3">
        <div class="comic-label">{{ $tr('捕获组明细') }}</div>
        <div v-for="(m, i) in matches" :key="i" class="comic-cap-row">
          <span class="comic-cap-idx">#{{ i + 1 }}</span>
          <span class="comic-cap-val">{{ m.value }}</span>
          <span v-if="m.groups.length" class="comic-cap-groups">{{ $tr('组:') }} {{ m.groups.join(' | ') }}</span>
        </div>
      </div>
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">实时测试 JavaScript 正则表达式，支持 g/i/m 标志，高亮所有匹配并展开捕获组。用于校验提取规则、清洗文本。</p>
    </ToolDetail>
  </div>
</template>
