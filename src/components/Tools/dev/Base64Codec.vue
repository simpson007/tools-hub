<template>
  <div class="space-y-6">
    <DetailHeader title="Base64编解码" icon="🔐" category="dev" />

    <div class="comic-panel bg-white p-6 md:p-8 space-y-5 relative overflow-hidden">
      <div class="absolute inset-0 comic-dots-pattern opacity-5 pointer-events-none"></div>
      <div class="relative z-10 space-y-4">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <label class="font-black text-comic-ink text-lg">🔓 {{ $tr('原始文本') }}</label>
          <div class="flex gap-2">
            <button class="comic-btn comic-btn-sm" @click="fillExample">{{ $tr('填充示例') }}</button>
            <button class="comic-btn comic-btn-sm comic-btn-red" @click="copyText(content)">{{ $tr('复制') }}</button>
          </div>
        </div>
        <textarea
          v-model="content"
          @input="encode"
          rows="7"
          class="comic-input w-full font-mono text-sm"
          :placeholder="$tr('输入明文，自动编码到下方…')"
        ></textarea>

        <div class="flex flex-wrap gap-2">
          <button class="comic-btn comic-btn-blue" @click="encode">▶ {{ $tr('编码') }}</button>
          <button class="comic-btn comic-btn-yellow" @click="decode">◀ {{ $tr('解码') }}</button>
          <button class="comic-btn comic-btn-red comic-btn-sm" @click="clearAll">🧹 {{ $tr('清空') }}</button>
        </div>

        <div class="flex items-center justify-between flex-wrap gap-2">
          <label class="font-black text-comic-ink text-lg">🔒 {{ $tr('Base64 结果') }}</label>
          <button class="comic-btn comic-btn-sm comic-btn-red" @click="copyText(result)">{{ $tr('复制') }}</button>
        </div>
        <textarea
          v-model="result"
          @input="decode"
          rows="7"
          class="comic-input w-full font-mono text-sm"
          :placeholder="$tr('输入/粘贴 Base64，自动解码到上方…')"
        ></textarea>
      </div>
    </div>

    <ToolDetail>
      <p class="text-sm font-bold leading-relaxed">
        Base64 是把任意文本（含中文）转成 64 个字符组成的编码，常用于在 URL、邮件、CSS 中安全传输二进制数据。本工具纯本地运算，双向实时转换，不上传任何内容。
      </p>
    </ToolDetail>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'

const content = ref('')
const result = ref('')
const syncing = ref(false)

function utf8ToB64(s: string): string {
  return btoa(unescape(encodeURIComponent(s)))
}
function b64ToUtf8(s: string): string {
  return decodeURIComponent(escape(atob(s)))
}

function encode() {
  if (syncing.value) return
  syncing.value = true
  try {
    result.value = content.value ? utf8ToB64(content.value) : ''
  } finally {
    syncing.value = false
  }
}

function decode() {
  if (syncing.value) return
  syncing.value = true
  try {
    content.value = result.value ? b64ToUtf8(result.value) : ''
  } catch (e) {
    // 非法 Base64 忽略，不打断输入
  } finally {
    syncing.value = false
  }
}

function clearAll() {
  content.value = ''
  result.value = ''
}

function fillExample() {
  content.value = 'Hello World! 你好世界！'
  encode()
}
</script>
