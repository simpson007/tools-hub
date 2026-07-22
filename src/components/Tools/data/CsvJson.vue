<script setup lang="ts">
import { ref, computed } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'
import { translateLiteral } from '../../../i18n/literals'

const mode = ref<'csv2json' | 'json2csv'>('csv2json')
const csvInput = ref('name,age,city\nAlice,30,Beijing\nBob,25,Shanghai')
const jsonInput = ref('')
const output = ref('')
const error = ref('')

function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++ }
        else inQuotes = false
      } else field += c
    } else {
      if (c === '"') inQuotes = true
      else if (c === ',') { row.push(field); field = '' }
      else if (c === '\n') { row.push(field); rows.push(row); row = []; field = '' }
      else if (c === '\r') { /* skip */ }
      else field += c
    }
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row) }
  return rows.filter(r => r.some(c => c.trim() !== ''))
}

function csvToJson() {
  error.value = ''
  try {
    const rows = parseCsv(csvInput.value)
    if (!rows.length) throw new Error(translateLiteral('空数据'))
    const [header, ...body] = rows
    const arr = body.map(r => {
      const obj: Record<string, string> = {}
      header.forEach((h, i) => { obj[h] = r[i] ?? '' })
      return obj
    })
    output.value = JSON.stringify(arr, null, 2)
  } catch (e) {
    error.value = (e as Error).message
  }
}

function jsonToCsv() {
  error.value = ''
  try {
    const data = JSON.parse(jsonInput.value)
    if (!Array.isArray(data)) throw new Error(translateLiteral('JSON 顶层必须是数组'))
    if (!data.length) throw new Error(translateLiteral('数组为空'))
    const headers = Array.from(new Set(data.flatMap(o => Object.keys(o))))
    const esc = (v: any) => {
      const s = v == null ? '' : String(v)
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
    }
    const lines = [headers.map(esc).join(',')]
    for (const o of data) lines.push(headers.map(h => esc(o[h])).join(','))
    output.value = lines.join('\n')
  } catch (e) {
    error.value = translateLiteral('JSON 解析失败：') + (e as Error).message
  }
}

const run = computed(() => (mode.value === 'csv2json' ? csvToJson : jsonToCsv))

async function copyOut() { await copyText(output.value) }
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="CSV↔JSON" icon="📋" badge="数据" category="数据转换" />

    <div class="comic-paper p-4 rounded-2xl">
      <div class="flex gap-2 mb-3">
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': mode === 'csv2json' }" @click="mode = 'csv2json'">CSV → JSON</button>
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': mode === 'json2csv' }" @click="mode = 'json2csv'">JSON → CSV</button>
      </div>

      <label class="comic-label">{{ mode === 'csv2json' ? $tr('CSV 输入') : $tr('JSON 输入（数组）') }}</label>
      <textarea v-if="mode === 'csv2json'" v-model="csvInput" class="comic-input h-40 comic-monospace text-sm" />
      <textarea v-else v-model="jsonInput" class="comic-input h-40 comic-monospace text-sm" placeholder='[{"name":"Alice","age":30}]' />

      <div v-if="error" class="comic-bubble comic-bubble-red mt-2">{{ error }}</div>

      <button class="comic-btn comic-btn-sm mt-3" @click="run">🔄 {{ $tr('转换') }}</button>

      <label class="comic-label mt-3">{{ $tr('输出') }}</label>
      <textarea :value="output" class="comic-input h-40 bg-yellow-50 comic-monospace text-sm" readonly />
      <button class="comic-btn comic-btn-sm mt-3 comic-btn-blue" :disabled="!output" @click="copyOut">📋 {{ $tr('复制结果') }}</button>
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">CSV 与 JSON 互相转换，支持带引号字段、逗号转义。常用于表格数据与接口 JSON 的互操作。</p>
    </ToolDetail>
  </div>
</template>
