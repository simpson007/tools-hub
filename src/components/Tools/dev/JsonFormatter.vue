<template>
  <div class="space-y-6">
    <DetailHeader title="JSON格式化" icon="🪆" category="dev" badge="HOT" />

    <div class="comic-panel bg-white p-6 md:p-8 space-y-5 relative overflow-hidden">
      <div class="absolute inset-0 comic-dots-pattern opacity-5 pointer-events-none"></div>
      <div class="relative z-10 space-y-4">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <label class="font-black text-comic-ink text-lg">📝 {{ $tr('输入 JSON') }}</label>
          <div class="flex gap-2">
            <button class="comic-btn comic-btn-sm" @click="format">{{ $tr('美化') }}</button>
            <button class="comic-btn comic-btn-sm" @click="minify">{{ $tr('压缩') }}</button>
            <button class="comic-btn comic-btn-red comic-btn-sm" @click="clearAll">🧹 {{ $tr('清空') }}</button>
          </div>
        </div>
        <textarea
          v-model="input"
          @input="validate"
          rows="10"
          class="comic-input w-full font-mono text-sm"
          :placeholder='$tr(`{"name":"漫画工具箱","tools":["json","base64"]}`)'
        ></textarea>

        <!-- 校验状态气泡 -->
        <div v-if="status" class="flex items-center gap-2">
          <span
            class="font-black px-3 py-1 border-3 border-comic-ink rounded-full text-sm"
            :class="statusOk ? 'bg-comic-yellow text-comic-ink' : 'bg-comic-red text-white'"
          >
            {{ statusOk ? `✓ ${$tr('合法 JSON')}` : `✗ ${$tr('解析错误')}` }}
          </span>
          <span v-if="!statusOk" class="font-bold text-comic-red text-sm">{{ errorMsg }}</span>
        </div>

        <div class="flex items-center justify-between flex-wrap gap-2">
          <label class="font-black text-comic-ink text-lg">📤 {{ $tr('结果') }}</label>
          <button class="comic-btn comic-btn-red comic-btn-sm" :disabled="!output" @click="copy(output)">{{ $tr('复制') }}</button>
        </div>
        <textarea
          v-model="output"
          rows="10"
          readonly
          class="comic-input w-full font-mono text-sm bg-comic-paper"
          :placeholder="$tr('格式化结果将显示在这里…')"
        ></textarea>
      </div>
    </div>

    <ToolDetail>
      <p class="text-sm font-bold leading-relaxed">
        把杂乱的 JSON 一键美化（带缩进、易读），或压成一行节省空间。实时校验语法错误并提示位置，调接口、看返回数据时必备。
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
const status = ref(false)
const statusOk = ref(false)
const errorMsg = ref('')

function validate() {
  if (!input.value.trim()) {
    status.value = false
    output.value = ''
    return
  }
  try {
    JSON.parse(input.value)
    status.value = true
    statusOk.value = true
    errorMsg.value = ''
  } catch (e: any) {
    status.value = true
    statusOk.value = false
    errorMsg.value = e.message || translateLiteral('未知错误')
  }
}

function format() {
  try {
    const obj = JSON.parse(input.value)
    output.value = JSON.stringify(obj, null, 2)
    status.value = true
    statusOk.value = true
  } catch (e: any) {
    status.value = true
    statusOk.value = false
    errorMsg.value = e.message || translateLiteral('未知错误')
  }
}

function minify() {
  try {
    const obj = JSON.parse(input.value)
    output.value = JSON.stringify(obj)
    status.value = true
    statusOk.value = true
  } catch (e: any) {
    status.value = true
    statusOk.value = false
    errorMsg.value = e.message || translateLiteral('未知错误')
  }
}

function clearAll() {
  input.value = ''
  output.value = ''
  status.value = false
}

function copy(text: string) {
  if (text) copyText(text)
}

validate()
</script>
