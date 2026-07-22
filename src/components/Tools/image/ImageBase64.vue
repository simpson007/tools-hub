<script setup lang="ts">
import { ref } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'
import { translateLiteral } from '../../../i18n/literals'

const mode = ref<'toB64' | 'toImg'>('toB64')
const file = ref<File | null>(null)
const base64 = ref('')
const imgUrl = ref('')
const error = ref('')

function onPick(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  error.value = ''
  file.value = f
  const reader = new FileReader()
  reader.onload = () => {
    base64.value = reader.result as string
    imgUrl.value = ''
  }
  reader.readAsDataURL(f)
}

function decode() {
  error.value = ''
  const raw = base64.value.trim()
  if (!raw) { error.value = translateLiteral('请输入 Base64 数据'); return }
  const comma = raw.indexOf(',')
  const data = comma >= 0 ? raw.slice(comma + 1) : raw
  try {
    const bin = atob(data)
    const len = bin.length
    const bytes = new Uint8Array(len)
    for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i)
    const mime = sniff(bytes)
    const blob = new Blob([bytes], { type: mime })
    if (imgUrl.value) URL.revokeObjectURL(imgUrl.value)
    imgUrl.value = URL.createObjectURL(blob)
  } catch (e) {
    error.value = translateLiteral('Base64 解码失败：') + (e as Error).message
  }
}

function sniff(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return 'image/jpeg'
  if (bytes[0] === 0x89 && bytes[1] === 0x50) return 'image/png'
  if (bytes[0] === 0x47 && bytes[1] === 0x49) return 'image/gif'
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46) return 'image/webp'
  return 'image/png'
}

function download() {
  if (!imgUrl.value) return
  const a = document.createElement('a')
  a.href = imgUrl.value
  a.download = 'decoded.png'
  a.click()
}

async function copyB64() { await copyText(base64.value) }
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="图片Base64互转" icon="🎴" badge="图片" category="图片工具" />

    <div class="comic-paper p-4 rounded-2xl">
      <div class="flex gap-2 mb-3">
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': mode === 'toB64' }" @click="mode = 'toB64'">{{ $tr('图 → Base64') }}</button>
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': mode === 'toImg' }" @click="mode = 'toImg'">{{ $tr('Base64 → 图') }}</button>
      </div>

      <!-- 图转Base64 -->
      <template v-if="mode === 'toB64'">
        <label class="comic-label">{{ $tr('选择图片') }}</label>
        <input type="file" accept="image/*" class="comic-input" @change="onPick" />
        <label class="comic-label mt-3">{{ $tr('Base64 结果') }}</label>
        <textarea :value="base64" class="comic-input h-40 comic-monospace text-xs" readonly
          :placeholder="$tr('选择图片后自动生成 data:image/... 编码')" />
        <button class="comic-btn comic-btn-sm mt-3" :disabled="!base64" @click="copyB64">📋 {{ $tr('复制') }}</button>
      </template>

      <!-- Base64转图 -->
      <template v-else>
        <label class="comic-label">{{ $tr('粘贴图片 Base64（可带 data:image/... 前缀）') }}</label>
        <textarea v-model="base64" class="comic-input h-40 comic-monospace text-xs"
          placeholder="iVBORw0KGgoAAAANSUhEUg..." />
        <div v-if="error" class="comic-bubble comic-bubble-red mt-2">{{ error }}</div>
        <div class="flex gap-3 mt-3">
          <button class="comic-btn comic-btn-sm" @click="decode">🔍 {{ $tr('解码预览') }}</button>
          <button class="comic-btn comic-btn-sm comic-btn-green" v-if="imgUrl" @click="download">💾 {{ $tr('下载') }}</button>
        </div>
        <img v-if="imgUrl" :src="imgUrl" class="max-h-48 rounded border-2 border-black mx-auto block mt-3" />
      </template>
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">本地将图片转为 Base64 可直接嵌入 HTML/CSS；或把 Base64 串还原成图片预览下载。不会上传任何数据。</p>
    </ToolDetail>
  </div>
</template>
