<template>
  <div class="space-y-6">
    <DetailHeader title="URL编解码" icon="🌐" category="dev" />

    <div class="comic-panel bg-white p-6 md:p-8 space-y-5 relative overflow-hidden">
      <div class="absolute inset-0 comic-dots-pattern opacity-5 pointer-events-none"></div>
      <div class="relative z-10 space-y-4">
        <label class="font-black text-comic-ink text-lg">🔗 {{ $tr('输入文本或 URL') }}</label>
        <textarea
          v-model="input"
          rows="5"
          class="comic-input w-full font-mono text-sm"
          :placeholder="$tr('例如：漫画工具箱 https://example.com?name=张三&x=1')"
        ></textarea>

        <div class="flex flex-wrap gap-2">
          <button class="comic-btn comic-btn-blue comic-btn-sm" @click="doEncode">{{ $tr('编码 encode') }}</button>
          <button class="comic-btn comic-btn-yellow comic-btn-sm" @click="doDecode">{{ $tr('解码 decode') }}</button>
          <button class="comic-btn comic-btn-sm" @click="parseQuery" :disabled="!input">{{ $tr('解析参数') }}</button>
          <button class="comic-btn comic-btn-red comic-btn-sm" @click="clearAll">🧹 {{ $tr('清空') }}</button>
        </div>

        <label class="font-black text-comic-ink text-lg">📤 {{ $tr('结果') }}</label>
        <textarea
          v-model="output"
          rows="5"
          readonly
          class="comic-input w-full font-mono text-sm bg-comic-paper"
          :placeholder="$tr('结果将显示在这里…')"
        ></textarea>
        <div class="flex justify-end">
          <button class="comic-btn comic-btn-red comic-btn-sm" :disabled="!output" @click="copy(output)">{{ $tr('复制结果') }}</button>
        </div>

        <div v-if="queryParams.length" class="border-t-3 border-comic-ink pt-4">
          <div class="font-black text-comic-ink text-lg mb-2">🔍 {{ $tr('Query 参数解析') }}</div>
          <div class="space-y-2">
            <div
              v-for="(p, i) in queryParams"
              :key="i"
              class="flex items-center gap-2 border-3 border-comic-ink rounded px-3 py-1.5 bg-comic-yellow"
            >
              <span class="font-black text-comic-ink text-sm">{{ p.key }}</span>
              <span class="text-comic-ink/50">=</span>
              <span class="flex-1 font-bold text-comic-ink break-all">{{ p.value }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <ToolDetail>
      <p class="text-sm font-bold leading-relaxed">
        URL 编码把中文、空格等特殊字符转成 %XX 形式，保证在地址栏和请求中安全传输；解码则还原。还附带 Query 参数一键拆解，调试接口时超好用。
      </p>
    </ToolDetail>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'
import { translateLiteral } from '../../../i18n/literals'

const input = ref('')
const output = ref('')
const queryParams = ref<{ key: string; value: string }[]>([])

function doEncode() {
  try {
    output.value = encodeURIComponent(input.value)
  } catch (e) {
    output.value = translateLiteral('编码失败')
  }
}

function doDecode() {
  try {
    output.value = decodeURIComponent(input.value)
  } catch (e) {
    output.value = translateLiteral('解码失败：包含非法转义序列')
  }
}

function parseQuery() {
  let s = input.value
  const qIdx = s.indexOf('?')
  if (qIdx >= 0) s = s.slice(qIdx + 1)
  const hashIdx = s.indexOf('#')
  if (hashIdx >= 0) s = s.slice(0, hashIdx)
  const out: { key: string; value: string }[] = []
  if (s) {
    s.split('&').forEach(pair => {
      if (!pair) return
      const eq = pair.indexOf('=')
      if (eq < 0) {
        out.push({ key: decodeURIComponent(pair), value: '' })
      } else {
        out.push({
          key: decodeURIComponent(pair.slice(0, eq)),
          value: decodeURIComponent(pair.slice(eq + 1)),
        })
      }
    })
  }
  queryParams.value = out
  if (out.length) {
    output.value = out.map(p => `${p.key}=${p.value}`).join('\n')
  }
}

function clearAll() {
  input.value = ''
  output.value = ''
  queryParams.value = []
}

function copy(text: string) {
  if (text) copyText(text)
}
</script>
