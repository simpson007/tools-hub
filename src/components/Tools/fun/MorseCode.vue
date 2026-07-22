<script setup lang="ts">
import { ref, computed } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'
import { translateLiteral } from '../../../i18n/literals'

const MORSE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  ' ': '/',
}
const REV: Record<string, string> = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]))

const mode = ref<'en' | 'de'>('en')
const input = ref('SOS HELP')
const error = ref('')

const output = computed(() => {
  error.value = ''
  if (mode.value === 'en') {
    return input.value.toUpperCase().split('').map(c => MORSE[c] ?? (c === '\n' ? '\n' : '?')).join(' ')
  }
  // decode
  try {
    return input.value.trim().split(/\s+/).map(code =>
      code === '/' ? ' ' : REV[code] ?? '?'
    ).join('')
  } catch (e) {
    error.value = translateLiteral('解码失败')
    return ''
  }
})

function play() {
  if (mode.value !== 'en') return
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
  const code = output.value.replace(/\n/g, ' ')
  let t = ctx.currentTime
  for (const sym of code) {
    if (sym === ' ') { t += 0.3; continue }
    const dur = sym === '.' ? 0.08 : 0.24
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.value = 620
    o.connect(g); g.connect(ctx.destination)
    g.gain.setValueAtTime(0.25, t)
    o.start(t); o.stop(t + dur)
    t += dur + 0.08
  }
  setTimeout(() => ctx.close(), (t - ctx.currentTime) * 1000 + 200)
}

async function copyRes() { await copyText(output.value) }
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="摩斯密码" icon="📻" badge="游戏" category="娱乐游戏" />

    <div class="comic-paper p-4 rounded-2xl">
      <div class="flex gap-2 mb-3">
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': mode === 'en' }" @click="mode = 'en'">{{ $tr('文本 → 摩斯') }}</button>
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': mode === 'de' }" @click="mode = 'de'">{{ $tr('摩斯 → 文本') }}</button>
      </div>

      <label class="comic-label">{{ $tr('输入') }}</label>
      <textarea v-model="input" class="comic-input h-28 comic-monospace" :placeholder="mode === 'en' ? 'HELLO WORLD' : '.... . .-.. .-.. ---'" />

      <div v-if="error" class="comic-bubble comic-bubble-red mt-2">{{ error }}</div>

      <div class="flex gap-3 mt-3">
        <button class="comic-btn comic-btn-sm comic-btn-green" @click="copyRes">📋 {{ $tr('复制') }}</button>
        <button class="comic-btn comic-btn-sm comic-btn-blue" v-if="mode === 'en'" @click="play">🔊 {{ $tr('播放嘀嗒') }}</button>
      </div>

      <label class="comic-label mt-4">{{ $tr('结果') }}</label>
      <textarea :value="output" class="comic-input h-28 bg-yellow-50 comic-monospace" readonly />
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">英文与数字与摩斯电码互转，支持播放嘀嗒提示音。空格用 / 表示。适合趣味编码、应急通信练习。</p>
    </ToolDetail>
  </div>
</template>
