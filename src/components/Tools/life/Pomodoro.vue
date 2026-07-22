<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'

const MODE = { work: 25 * 60, break: 5 * 60 }
const mode = ref<'work' | 'break'>('work')
const remain = ref(MODE.work)
const running = ref(false)
const round = ref(1)
let timer: number | null = null

function beep() {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.connect(g); g.connect(ctx.destination)
  o.frequency.value = 880
  o.type = 'square'
  g.gain.setValueAtTime(0.3, ctx.currentTime)
  o.start()
  setTimeout(() => { o.stop(); ctx.close() }, 300)
}

function tick() {
  remain.value--
  if (remain.value <= 0) {
    beep()
    if (mode.value === 'work') {
      mode.value = 'break'
      remain.value = MODE.break
    } else {
      mode.value = 'work'
      remain.value = MODE.work
      round.value++
    }
  }
}

function start() {
  if (running.value) return
  running.value = true
  timer = window.setInterval(tick, 1000)
}
function pause() {
  running.value = false
  if (timer) { clearInterval(timer); timer = null }
}
function reset() {
  pause()
  mode.value = 'work'
  remain.value = MODE.work
  round.value = 1
}
function skip() {
  remain.value = 0
  tick()
}

const mm = () => String(Math.floor(remain.value / 60)).padStart(2, '0')
const ss = () => String(remain.value % 60).padStart(2, '0')

onUnmounted(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="漫画专注番茄钟" icon="🍅" badge="生活" category="生活实用" />

    <div class="comic-paper p-4 rounded-2xl flex flex-col items-center">
      <div class="comic-bubble mb-3" :class="mode === 'work' ? 'comic-bubble-red' : ''">
        {{ mode === 'work' ? `🍅 ${$tr('专注工作中')}` : `☕ ${$tr('休息一下')}` }}
      </div>

      <div class="comic-title-hero-cn text-6xl my-4" style="-webkit-text-stroke: 3px #000;">
        {{ mm() }}:{{ ss() }}
      </div>

      <div class="comic-stat-box comic-btn-blue text-white">{{ $tr('第') }} {{ round }} {{ $tr('个番茄') }}</div>

      <div class="flex gap-3 mt-5">
        <button class="comic-btn comic-btn-sm comic-btn-green" v-if="!running" @click="start">▶ {{ $tr('开始') }}</button>
        <button class="comic-btn comic-btn-sm comic-btn-red" v-else @click="pause">⏸ {{ $tr('暂停') }}</button>
        <button class="comic-btn comic-btn-sm" @click="skip">⏭ {{ $tr('跳过') }}</button>
        <button class="comic-btn comic-btn-sm" @click="reset">🔄 {{ $tr('重置') }}</button>
      </div>
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">番茄工作法计时器：25 分钟专注 + 5 分钟休息，每完成一个番茄轮次自动计数。时间到用 Web Audio 蜂鸣提示，全程本地运行。</p>
    </ToolDetail>
  </div>
</template>
