<script setup lang="ts">
import { ref } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { translateLiteral } from '../../../i18n/literals'

type Fmt = 'image/png' | 'image/jpeg' | 'image/webp'
const file = ref<File | null>(null)
const src = ref('')
const target = ref<Fmt>('image/png')
const outUrl = ref('')
const busy = ref(false)
const error = ref('')

function onPick(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  error.value = ''
  file.value = f
  src.value = URL.createObjectURL(f)
  outUrl.value = ''
}

function loadImage(s: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = s
  })
}

async function convert() {
  if (!src.value) return
  busy.value = true
  error.value = ''
  try {
    const img = await loadImage(src.value)
    const canvas = document.createElement('canvas')
    canvas.width = img.width
    canvas.height = img.height
    const ctx = canvas.getContext('2d')!
    if (target.value === 'image/jpeg') {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }
    ctx.drawImage(img, 0, 0)
    const ext = target.value.split('/')[1]
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, target.value, 0.92))
    if (!blob) throw new Error(translateLiteral('转换失败'))
    outUrl.value = URL.createObjectURL(blob)
    ;(window as any).__dl = { url: outUrl.value, name: `converted.${ext}` }
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    busy.value = false
  }
}

function download() {
  const dl = (window as any).__dl
  if (!dl) return
  const a = document.createElement('a')
  a.href = dl.url
  a.download = dl.name
  a.click()
}
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="图片格式转换" icon="🖼️" badge="图片" category="图片工具" />

    <div class="comic-paper p-4 rounded-2xl">
      <label class="comic-label">{{ $tr('选择图片') }}</label>
      <input type="file" accept="image/*" class="comic-input" @change="onPick" />

      <div v-if="src" class="mt-3">
        <img :src="src" class="max-h-40 rounded border-2 border-black mx-auto block" />
      </div>

      <label class="comic-label mt-3">{{ $tr('转换为') }}</label>
      <div class="flex gap-2">
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': target === 'image/png' }" @click="target = 'image/png'">PNG</button>
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': target === 'image/jpeg' }" @click="target = 'image/jpeg'">JPG</button>
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': target === 'image/webp' }" @click="target = 'image/webp'">WebP</button>
      </div>

      <div v-if="error" class="comic-bubble comic-bubble-red mt-3">{{ error }}</div>

      <div class="flex gap-3 mt-3">
        <button class="comic-btn comic-btn-sm" :disabled="!src || busy" @click="convert">
          {{ busy ? $tr('转换中…') : `🔄 ${$tr('开始转换')}` }}
        </button>
        <button class="comic-btn comic-btn-sm comic-btn-green" v-if="outUrl" @click="download">💾 {{ $tr('下载') }}</button>
      </div>

      <div v-if="outUrl" class="mt-3">
        <img :src="outUrl" class="max-h-40 rounded border-2 border-black mx-auto block" />
      </div>
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">纯前端在 PNG / JPG / WebP 间互转。转 JPG 自动补白底（透明区域变白）。所有处理在浏览器本地完成。</p>
    </ToolDetail>
  </div>
</template>
