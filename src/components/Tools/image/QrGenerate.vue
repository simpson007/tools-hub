<script setup lang="ts">
import { ref, watch } from 'vue'
import QRCode from 'qrcode'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'

const text = ref('https://github.com')
const fg = ref('#000000')
const bg = ref('#FFFFFF')
const size = ref(320)
const margin = ref(2)
const dataUrl = ref('')
const error = ref('')

function render() {
  error.value = ''
  if (!text.value) { dataUrl.value = ''; return }
  QRCode.toDataURL(text.value, {
    errorCorrectionLevel: 'M',
    width: size.value,
    margin: margin.value,
    color: { dark: fg.value, light: bg.value },
  }).then((u) => { dataUrl.value = u })
    .catch((e) => { error.value = e.message })
}

watch([text, fg, bg, size, margin], render, { immediate: true })

function download() {
  if (!dataUrl.value) return
  const a = document.createElement('a')
  a.href = dataUrl.value
  a.download = 'qrcode.png'
  a.click()
}
async function copyB64() { await copyText(dataUrl.value) }
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="二维码生成" icon="🏁" badge="图片" category="图片工具" />

    <div class="comic-paper p-4 rounded-2xl">
      <label class="comic-label">{{ $tr('内容（网址 / 文本 / WiFi）') }}</label>
      <textarea v-model="text" class="comic-input h-24" placeholder="https://..." />

      <div class="flex gap-4 mt-3 flex-wrap items-center">
        <label class="comic-check">{{ $tr('前景') }}
          <input type="color" v-model="fg" class="ml-2 w-10 h-8 border-2 border-black" />
        </label>
        <label class="comic-check">{{ $tr('背景') }}
          <input type="color" v-model="bg" class="ml-2 w-10 h-8 border-2 border-black" />
        </label>
        <label class="comic-check">{{ $tr('尺寸') }} {{ size }}
          <input type="range" min="160" max="640" step="20" v-model.number="size" class="ml-2" />
        </label>
        <label class="comic-check">{{ $tr('边距') }} {{ margin }}
          <input type="number" min="0" max="8" v-model.number="margin" class="comic-input w-16 ml-2" />
        </label>
      </div>

      <div v-if="error" class="comic-bubble comic-bubble-red mt-3">{{ error }}</div>

      <div class="mt-4 flex flex-col items-center">
        <img v-if="dataUrl" :src="dataUrl" class="w-56 h-56 border-4 border-black rounded bg-white" />
        <div v-if="dataUrl" class="flex gap-3 mt-3">
          <button class="comic-btn comic-btn-sm" @click="download">💾 {{ $tr('下载PNG') }}</button>
          <button class="comic-btn comic-btn-sm comic-btn-blue" @click="copyB64">📋 {{ $tr('复制编码') }}</button>
        </div>
      </div>
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">将任意文本、链接生成二维码，支持自定义前景/背景色与尺寸。基于 qrcode 库纯前端生成，可导出 PNG。</p>
    </ToolDetail>
  </div>
</template>
