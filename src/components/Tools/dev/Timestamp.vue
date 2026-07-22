<template>
  <div class="space-y-6">
    <DetailHeader title="时间戳转换" icon="⏰" category="dev" />

    <div class="comic-panel bg-white p-6 md:p-8 space-y-5 relative overflow-hidden">
      <div class="absolute inset-0 comic-dots-pattern opacity-5 pointer-events-none"></div>
      <div class="relative z-10 space-y-5">
        <!-- 当前时间实时显示 -->
        <div class="comic-stat-box bg-comic-ink text-white text-center">
          <div class="text-xs font-extrabold opacity-80 mb-1">{{ $tr('当前时间（北京）') }}</div>
          <div class="text-xl md:text-2xl font-black">{{ nowText }}</div>
          <div class="text-sm font-bold mt-1 opacity-90">{{ $tr('秒级') }} {{ sec }} · {{ $tr('毫秒级') }} {{ ms }}</div>
        </div>

        <!-- 时间戳 → 日期 -->
        <div class="border-3 border-comic-ink rounded-lg p-4 bg-comic-paper space-y-3">
          <div class="font-black text-comic-ink text-lg">⏱ {{ $tr('时间戳 → 日期') }}</div>
          <div class="flex flex-wrap items-center gap-2">
            <input
              v-model="tsInput"
              @input="tsToDate"
              class="comic-input flex-1 min-w-[200px] font-mono text-sm"
              :placeholder="$tr('输入 Unix 时间戳（秒或毫秒）')"
            />
            <label class="flex items-center gap-1 font-bold text-comic-ink text-sm">
              <input type="checkbox" v-model="tsIsMs" @change="tsToDate" /> {{ $tr('毫秒') }}
            </label>
          </div>
          <div class="font-bold text-comic-ink break-all">→ {{ tsResult || '—' }}</div>
        </div>

        <!-- 日期 → 时间戳 -->
        <div class="border-3 border-comic-ink rounded-lg p-4 bg-comic-paper space-y-3">
          <div class="font-black text-comic-ink text-lg">📅 {{ $tr('日期 → 时间戳') }}</div>
          <div class="flex flex-wrap items-center gap-2">
            <input
              v-model="dateInput"
              @input="dateToTs"
              type="datetime-local"
              step="1"
              class="comic-input flex-1 min-w-[200px] font-mono text-sm"
            />
            <button class="comic-btn comic-btn-blue comic-btn-sm" @click="useNow">{{ $tr('当前时间') }}</button>
          </div>
          <div class="font-bold text-comic-ink">{{ $tr('秒级：') }} <span class="font-mono break-all">{{ dateSec || '—' }}</span></div>
          <div class="font-bold text-comic-ink">{{ $tr('毫秒级：') }} <span class="font-mono break-all">{{ dateMs || '—' }}</span></div>
        </div>
      </div>
    </div>

    <ToolDetail>
      <p class="text-sm font-bold leading-relaxed">
        Unix 时间戳是从 1970-01-01 起算的秒数（或毫秒数）。调试日志、接口返回时间、数据库存储经常用到它。本工具帮你和可读日期自由互转，并实时显示当前时间戳。
      </p>
    </ToolDetail>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { translateLiteral } from '../../../i18n/literals'

const nowText = ref('')
const sec = ref(0)
const ms = ref(0)
const tsInput = ref('')
const tsIsMs = ref(false)
const tsResult = ref('')
const dateInput = ref('')
const dateSec = ref('')
const dateMs = ref('')

let timer: number | null = null

function pad(n: number) {
  return n.toString().padStart(2, '0')
}
function fmt(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}
function toLocalInput(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function tick() {
  const d = new Date()
  nowText.value = fmt(d)
  sec.value = Math.floor(d.getTime() / 1000)
  ms.value = d.getTime()
}

function tsToDate() {
  const raw = tsInput.value.trim()
  if (!raw || !/^\d+$/.test(raw)) {
    tsResult.value = ''
    return
  }
  let n = Number(raw)
  if (!tsIsMs.value && raw.length <= 11) n = n * 1000
  const d = new Date(n)
  tsResult.value = isNaN(d.getTime()) ? translateLiteral('无效时间戳') : fmt(d)
}

function dateToTs() {
  if (!dateInput.value) {
    dateSec.value = ''
    dateMs.value = ''
    return
  }
  const d = new Date(dateInput.value)
  if (isNaN(d.getTime())) {
    dateSec.value = ''
    dateMs.value = ''
    return
  }
  dateSec.value = String(Math.floor(d.getTime() / 1000))
  dateMs.value = String(d.getTime())
}

function useNow() {
  dateInput.value = toLocalInput(new Date())
  dateToTs()
}

onMounted(() => {
  tick()
  timer = window.setInterval(tick, 1000)
  useNow()
})
onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>
