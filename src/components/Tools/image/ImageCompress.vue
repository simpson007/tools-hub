<script setup lang="ts">
import { ref, computed } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { translateLiteral } from '../../../i18n/literals'

const file = ref<File | null>(null)
const previewUrl = ref('')
const quality = ref(0.8)
const maxWidth = ref(1920)
const compressedUrl = ref('')
const compressedSize = ref(0)
const originalSize = ref(0)
const busy = ref(false)
const error = ref('')

function onPick(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  error.value = ''
  file.value = f
  originalSize.value = f.size
  previewUrl.value = URL.createObjectURL(f)
  compressedUrl.value = ''
}

function formatBytes(b: number) {
  if (b < 1024) return b + ' B'
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB'
  return (b / 1024 / 1024).toFixed(2) + ' MB'
}

async function compress() {
  if (!file.value) return
  busy.value = true
  error.value = ''
  try {
    const img = await loadImage(previewUrl.value)
    let { width, height } = img
    if (width > maxWidth.value) {
      const r = maxWidth.value / width
      width = Math.round(width * r)
      height = Math.round(height * r)
    }
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(img, 0, 0, width, height)
    const blob = await new Promise<Blob | null>((res) =>
      canvas.toBlob(res, 'image/jpeg', quality.value)
    )
    if (!blob) throw new Error(translateLiteral('压缩失败'))
    compressedSize.value = blob.size
    compressedUrl.value = URL.createObjectURL(blob)
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    busy.value = false
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function download() {
  if (!compressedUrl.value) return
  const a = document.createElement('a')
  a.href = compressedUrl.value
  a.download = 'compressed.jpg'
  a.click()
}

const savedPct = computed(() => {
  if (!originalSize.value || !compressedSize.value) return 0
  return Math.max(0, Math.round((1 - compressedSize.value / originalSize.value) * 100))
})
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="图片压缩" icon="🗜️" badge="图片" category="图片工具" />

    <div class="comic-paper p-4 rounded-2xl">
      <label class="comic-label">{{ $tr('选择图片') }}</label>
      <input type="file" accept="image/*" class="comic-input" @change="onPick" />

      <div v-if="previewUrl" class="mt-3">
        <img :src="previewUrl" class="max-h-48 rounded border-2 border-black mx-auto block" />
        <div class="comic-stat-box mt-2">{{ $tr('原图') }} {{ formatBytes(originalSize) }}</div>
      </div>

      <div class="flex gap-4 mt-3 flex-wrap items-center">
        <label class="comic-check">{{ $tr('质量') }} {{ Math.round(quality * 100) }}%
          <input type="range" min="0.1" max="1" step="0.05" v-model.number="quality" class="ml-2" />
        </label>
        <label class="comic-check">{{ $tr('最大宽度') }}
          <input type="number" v-model.number="maxWidth" class="comic-input w-24 ml-2" />
        </label>
      </div>

      <div v-if="error" class="comic-bubble comic-bubble-red mt-3">{{ error }}</div>

      <div class="flex gap-3 mt-3">
        <button class="comic-btn comic-btn-sm" :disabled="!file || busy" @click="compress">
          {{ busy ? $tr('压缩中…') : `🚀 ${$tr('开始压缩')}` }}
        </button>
        <button class="comic-btn comic-btn-sm comic-btn-green" v-if="compressedUrl" @click="download">💾 {{ $tr('下载') }}</button>
      </div>

      <div v-if="compressedUrl" class="mt-3">
        <img :src="compressedUrl" class="max-h-48 rounded border-2 border-black mx-auto block" />
        <div class="comic-stat-box mt-2 comic-btn-blue text-white">
          {{ $tr('压缩后') }} {{ formatBytes(compressedSize) }} · {{ $tr('节省') }} {{ savedPct }}%
        </div>
      </div>
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">纯前端本地压缩，不上传服务器。通过 canvas 重绘控制 JPEG 质量与最大宽度，适合网页图片瘦身、朋友圈配图压缩。</p>
    </ToolDetail>
  </div>
</template>
