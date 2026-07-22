<script setup lang="ts">
import { ref, computed } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'

const today = () => new Date().toISOString().slice(0, 10)
const d1 = ref('2026-01-01')
const d2 = ref(today())
const addDays = ref(0)

function parse(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
function fmt(dt: Date): string {
  const y = dt.getFullYear()
  const m = String(dt.getMonth() + 1).padStart(2, '0')
  const d = String(dt.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const diffDays = computed(() => {
  const a = parse(d1.value), b = parse(d2.value)
  return Math.round((b.getTime() - a.getTime()) / 86400000)
})

const targetDate = computed(() => {
  const base = parse(d1.value)
  base.setDate(base.getDate() + (addDays.value || 0))
  return fmt(base)
})

async function copyRes() { await copyText(String(diffDays.value)) }
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="日期计算器" icon="📅" badge="生活" category="生活实用" />

    <div class="comic-paper p-4 rounded-2xl">
      <label class="comic-label">{{ $tr('起始日期') }}</label>
      <input type="date" v-model="d1" class="comic-input w-48" />

      <div class="mt-4">
        <label class="comic-label">{{ $tr('结束日期') }}</label>
        <input type="date" v-model="d2" class="comic-input w-48" />
        <div class="comic-stat-box mt-3 comic-btn-blue text-white">
          {{ $tr('相差') }} {{ diffDays }} {{ $tr('天') }}
        </div>
        <button class="comic-btn comic-btn-sm mt-3 comic-btn-green" @click="copyRes">📋 {{ $tr('复制天数') }}</button>
      </div>

      <hr class="my-5 border-2 border-black" />

      <label class="comic-label">{{ $tr('从起始日期推算') }}</label>
      <div class="flex items-center gap-2">
        <input type="number" v-model.number="addDays" class="comic-input w-28" />
        <span class="font-black">{{ $tr('天后 →') }}</span>
        <span class="comic-stat-box comic-btn-yellow" style="background:var(--comic-yellow)">{{ targetDate }}</span>
      </div>
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">计算两个日期之间相隔天数，或从某日期向前/向后推算指定天数。常用于项目排期、倒计时、账单日计算。</p>
    </ToolDetail>
  </div>
</template>
