<script setup lang="ts">
import { ref } from 'vue'
import jsQR from 'jsqr'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'
import { translateLiteral } from '../../../i18n/literals'

const result = ref('')
const error = ref('')
const preview = ref('')

function onPick(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  error.value = ''
  result.value = ''
  const reader = new FileReader()
  reader.onload = () => {
    const img = new Image()
    img.onload = () => {
      preview.value = img.src
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const decoded = jsQR(data, width, height)
      if (decoded) result.value = decoded.data
      else error.value = translateLiteral('未能识别二维码，请换一张更清晰的图')
    }
    img.src = reader.result as string
  }
  reader.readAsDataURL(f)
}

async function copyRes() { if (result.value) await copyText(result.value) }
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="二维码扫描" icon="📷" badge="生活" category="生活实用" />

    <div class="comic-paper p-4 rounded-2xl">
      <label class="comic-label">{{ $tr('上传二维码图片') }}</label>
      <input type="file" accept="image/*" class="comic-input" @change="onPick" />

      <img v-if="preview" :src="preview" class="max-h-48 rounded border-2 border-black mx-auto block mt-3" />

      <div v-if="error" class="comic-bubble comic-bubble-red mt-3">{{ error }}</div>

      <label class="comic-label mt-3">{{ $tr('识别结果') }}</label>
      <textarea :value="result" class="comic-input h-24 bg-yellow-50" readonly :placeholder="$tr('识别到的内容会显示在这里')" />
      <button class="comic-btn comic-btn-sm mt-3 comic-btn-blue" v-if="result" @click="copyRes">📋 {{ $tr('复制') }}</button>
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">上传本地二维码图片解析内容（网址、文本、WiFi 等）。基于 jsQR 在浏览器本地解码，图片不会上传。</p>
    </ToolDetail>
  </div>
</template>
