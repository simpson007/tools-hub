<template>
  <div class="space-y-6">
    <DetailHeader title="大小写转换" icon="🔠" category="text" badge="NEW" />

    <div class="comic-panel bg-white p-6 md:p-8 space-y-5 relative overflow-hidden">
      <div class="absolute inset-0 comic-dots-pattern opacity-5 pointer-events-none"></div>
      <div class="relative z-10 space-y-4">
        <label class="font-black text-comic-ink text-lg">🔤 {{ $tr('输入英文文本') }}</label>
        <textarea
          v-model="input"
          rows="5"
          class="comic-input w-full font-mono text-sm"
          :placeholder="$tr('输入要转换的英文，例如 Hello World')"
        ></textarea>

        <div class="flex flex-wrap gap-2">
          <button class="comic-btn comic-btn-blue comic-btn-sm" @click="apply('upper')">{{ $tr('大写 ABC') }}</button>
          <button class="comic-btn comic-btn-yellow comic-btn-sm" @click="apply('lower')">{{ $tr('小写 abc') }}</button>
          <button class="comic-btn comic-btn-sm" @click="apply('title')">{{ $tr('首字母大写 Abc') }}</button>
          <button class="comic-btn comic-btn-sm" @click="apply('camel')">{{ $tr('驼峰 camelCase') }}</button>
          <button class="comic-btn comic-btn-sm" @click="apply('pascal')">{{ $tr('帕斯卡 PascalCase') }}</button>
          <button class="comic-btn comic-btn-sm" @click="apply('snake')">{{ $tr('下划线 snake_case') }}</button>
          <button class="comic-btn comic-btn-sm" @click="apply('kebab')">{{ $tr('短横 kebab-case') }}</button>
          <button class="comic-btn comic-btn-red comic-btn-sm" @click="clearAll">🧹 {{ $tr('清空') }}</button>
        </div>

        <label class="block pt-3 font-black text-comic-ink text-lg">📤 {{ $tr('转换结果') }}</label>
        <textarea
          v-model="output"
          rows="5"
          readonly
          class="comic-input w-full font-mono text-sm bg-comic-paper"
          :placeholder="$tr('转换结果将显示在这里…')"
        ></textarea>
        <div class="flex justify-end">
          <button class="comic-btn comic-btn-red comic-btn-sm" :disabled="!output" @click="copy(output)">{{ $tr('复制结果') }}</button>
        </div>
      </div>
    </div>

    <ToolDetail>
      <p class="text-sm font-bold leading-relaxed">
        支持英文大小写、首字母大写，以及编程常用的命名风格互转（驼峰、帕斯卡、蛇形、短横线）。写代码、改变量名时特别顺手！
      </p>
    </ToolDetail>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'

const input = ref('')
const output = ref('')

type Mode = 'upper' | 'lower' | 'title' | 'camel' | 'pascal' | 'snake' | 'kebab'

function words(s: string): string[] {
  return s
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
}

function apply(mode: Mode) {
  const s = input.value
  if (!s) {
    output.value = ''
    return
  }
  const ws = words(s)
  switch (mode) {
    case 'upper': output.value = s.toUpperCase(); break
    case 'lower': output.value = s.toLowerCase(); break
    case 'title':
      output.value = ws.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
      break
    case 'camel':
      output.value = ws.map((w, i) => i === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1)).join('')
      break
    case 'pascal':
      output.value = ws.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('')
      break
    case 'snake':
      output.value = ws.join('_')
      break
    case 'kebab':
      output.value = ws.join('-')
      break
  }
}

function clearAll() {
  input.value = ''
  output.value = ''
}

function copy(text: string) {
  if (text) copyText(text)
}
</script>
