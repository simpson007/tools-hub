<script setup lang="ts">
import { ref, computed } from 'vue'
import { Converter } from 'opencc-js'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'

const input = ref('鼠标都是用來點擊的，程序員用繁體寫註釋。')
const mode = ref<'t2s' | 's2t' | 's2tw' | 'tw2s'>('t2s')

const converters: Record<string, (s: string) => string> = {
  t2s: Converter({ from: 'tw', to: 'cn' }),
  s2t: Converter({ from: 'cn', to: 'tw' }),
  s2tw: Converter({ from: 'cn', to: 'tw' }),
  tw2s: Converter({ from: 'tw', to: 'cn' }),
}

const result = computed(() => converters[mode.value](input.value))

function clearAll() { input.value = '' }
async function copyRes() { await copyText(result.value) }
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="繁简转换" icon="🔤" badge="文本" category="文本处理" />

    <div class="comic-paper p-4 rounded-2xl">
      <div class="flex gap-2 flex-wrap mb-3">
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': mode === 't2s' }" @click="mode = 't2s'">{{ $tr('繁→简') }}</button>
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': mode === 's2t' }" @click="mode = 's2t'">{{ $tr('简→繁') }}</button>
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': mode === 's2tw' }" @click="mode = 's2tw'">{{ $tr('简→台') }}</button>
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': mode === 'tw2s' }" @click="mode = 'tw2s'">{{ $tr('台→简') }}</button>
      </div>

      <label class="comic-label">{{ $tr('原始文本') }}</label>
      <textarea v-model="input" class="comic-input h-36" :placeholder="$tr('输入要转换的文字')" />

      <div class="flex gap-3 mt-3">
        <button class="comic-btn comic-btn-sm" @click="copyRes">📋 {{ $tr('复制结果') }}</button>
        <button class="comic-btn comic-btn-sm comic-btn-red" @click="clearAll">🗑 {{ $tr('清空') }}</button>
      </div>

      <label class="comic-label mt-4">{{ $tr('转换结果') }}</label>
      <textarea :value="result" class="comic-input h-36 bg-yellow-50" readonly />
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">基于 OpenCC 的繁简/台湾正体互转，区分「台」与「繁」用词差异（如「软件/軟體」），比简单字表更准确。</p>
    </ToolDetail>
  </div>
</template>
