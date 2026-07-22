<template>
  <div class="space-y-6">
    <DetailHeader title="MD5/哈希计算" icon="🔏" category="data" />

    <div class="comic-panel bg-white p-6 md:p-8 space-y-5 relative overflow-hidden">
      <div class="absolute inset-0 comic-dots-pattern opacity-5 pointer-events-none"></div>
      <div class="relative z-10 space-y-4">
        <label class="font-black text-comic-ink text-lg">⌨️ {{ $tr('输入要计算的文本') }}</label>
        <textarea
          v-model="input"
          @input="calcAll"
          rows="6"
          class="comic-input w-full font-mono text-sm"
          :placeholder="$tr('输入任意文本，自动计算下方哈希值…')"
        ></textarea>

        <div class="flex flex-wrap gap-2">
          <button class="comic-btn comic-btn-sm" @click="fillExample">{{ $tr('填充示例') }}</button>
          <button class="comic-btn comic-btn-red comic-btn-sm" @click="clearAll">🧹 {{ $tr('清空') }}</button>
        </div>

        <div class="space-y-3">
          <div
            v-for="row in rows"
            :key="row.label"
            class="flex items-center gap-2 border-3 border-comic-ink rounded-lg bg-comic-paper px-3 py-2"
          >
            <span class="font-black text-comic-ink text-sm w-20 flex-shrink-0">{{ row.label }}</span>
            <code class="flex-1 font-mono text-xs md:text-sm text-comic-ink/80 break-all">{{ row.value || '—' }}</code>
            <button
              class="comic-btn comic-btn-sm comic-btn-blue flex-shrink-0"
              :disabled="!row.value"
              @click="copy(row.value)"
            >{{ $tr('复制') }}</button>
          </div>
        </div>
      </div>
    </div>

    <ToolDetail>
      <p class="text-sm font-bold leading-relaxed">
        哈希（散列）把任意长度文本变成固定长度指纹，常用于校验文件完整性、比对密码（注意：哈希不可逆，不能还原原文）。本工具纯本地计算，支持 MD5、SHA-1、SHA-256、SHA-512。
      </p>
    </ToolDetail>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'
import { Md5 } from 'ts-md5'

const input = ref('')
const rows = reactive([
  { label: 'MD5', value: '' },
  { label: 'SHA-1', value: '' },
  { label: 'SHA-256', value: '' },
  { label: 'SHA-512', value: '' },
])

async function sha(alg: string, text: string): Promise<string> {
  const buf = await crypto.subtle.digest(alg, new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

async function calcAll() {
  const s = input.value
  if (!s) {
    rows.forEach(r => (r.value = ''))
    return
  }
  rows[0].value = Md5.hashStr(s)
  try {
    rows[1].value = await sha('SHA-1', s)
    rows[2].value = await sha('SHA-256', s)
    rows[3].value = await sha('SHA-512', s)
  } catch (e) {
    // 忽略
  }
}

function clearAll() {
  input.value = ''
  calcAll()
}

function fillExample() {
  input.value = 'Hello, 漫画工具箱!'
  calcAll()
}

function copy(text: string) {
  if (text) copyText(text)
}

calcAll()
</script>
