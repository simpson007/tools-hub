<script setup lang="ts">
import { ref, computed } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'

type Group = 'length' | 'weight' | 'temp' | 'data' | 'area' | 'volume' | 'time'
const groups: Record<Group, { label: string; units: Record<string, number> }> = {
  length: { label: '长度', units: { 米: 1, 千米: 1000, 厘米: 0.01, 毫米: 0.001, 英里: 1609.344, 英尺: 0.3048, 英寸: 0.0254, 码: 0.9144 } },
  weight: { label: '重量', units: { 千克: 1, 克: 0.001, 毫克: 0.000001, 吨: 1000, 磅: 0.45359237, 盎司: 0.028349523 } },
  area: { label: '面积', units: { 平方米: 1, 平方千米: 1000000, 公顷: 10000, 亩: 666.6667, 平方英尺: 0.092903, 英亩: 4046.856 } },
  volume: { label: '体积', units: { 升: 1, 毫升: 0.001, 立方米: 1000, 加仑: 3.78541, 品脱: 0.473176 } },
  data: { label: '数据', units: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 } },
  time: { label: '时间', units: { 秒: 1, 分: 60, 时: 3600, 天: 86400, 周: 604800 } },
  temp: { label: '温度', units: {} },
}

const group = ref<Group>('length')
const fromUnit = ref('米')
const toUnit = ref('千米')
const value = ref(1)
const error = ref('')

function syncUnits() {
  const u = Object.keys(groups[group.value].units)
  if (!u.includes(fromUnit.value)) fromUnit.value = u[0]
  if (!u.includes(toUnit.value)) toUnit.value = u[u.length - 1]
}

const result = computed(() => {
  error.value = ''
  if (group.value === 'temp') {
    const c = toCelsius(value.value, fromUnit.value)
    return fromCelsius(c, toUnit.value)
  }
  const fac = groups[group.value].units
  const base = value.value * (fac[fromUnit.value] ?? 1)
  return base / (fac[toUnit.value] ?? 1)
})

function toCelsius(v: number, u: string) {
  if (u === '℃') return v
  if (u === '℉') return (v - 32) * 5 / 9
  if (u === 'K') return v - 273.15
  return v
}
function fromCelsius(c: number, u: string) {
  if (u === '℃') return c
  if (u === '℉') return c * 9 / 5 + 32
  if (u === 'K') return c + 273.15
  return c
}

const tempUnits = ['℃', '℉', 'K']
function onGroupChange() {
  if (group.value === 'temp') {
    fromUnit.value = '℃'; toUnit.value = '℉'
  } else syncUnits()
}

async function copyRes() { await copyText(String(result.value)) }
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="单位换算" icon="📏" badge="生活" category="生活实用" />

    <div class="comic-paper p-4 rounded-2xl">
      <div class="flex gap-2 flex-wrap mb-3">
        <button v-for="(g, k) in groups" :key="k" class="comic-btn comic-btn-sm"
          :class="{ 'comic-btn-active': group === k }" @click="group = k as any; onGroupChange()">
          {{ $tr(g.label) }}
        </button>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <input type="number" v-model.number="value" class="comic-input w-32" />
        <select v-model="fromUnit" class="comic-input w-28" :disabled="group === 'temp' && false">
          <option v-for="(v, u) in (group === 'temp' ? tempUnits : groups[group].units)" :key="u" :value="u">{{ $tr(String(u)) }}</option>
        </select>
        <span class="comic-sound-effect-sm">→</span>
        <select v-model="toUnit" class="comic-input w-28">
          <option v-for="(v, u) in (group === 'temp' ? tempUnits : groups[group].units)" :key="u" :value="u">{{ $tr(String(u)) }}</option>
        </select>
      </div>

      <div class="comic-stat-box mt-4 comic-btn-blue text-white text-lg">
        = {{ result }} {{ $tr(toUnit) }}
      </div>
      <button class="comic-btn comic-btn-sm mt-3 comic-btn-green" @click="copyRes">📋 {{ $tr('复制结果') }}</button>
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">长度、重量、面积、体积、数据、时间、温度等单位实时换算。温度特殊处理 ℃/℉/K 非线性转换。</p>
    </ToolDetail>
  </div>
</template>
