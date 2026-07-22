<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'

const COLS = 20, ROWS = 20, CELL = 18
const snake = reactive<{ x: number; y: number }[]>([{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }])
const dir = ref({ x: 1, y: 0 })
const nextDir = ref({ x: 1, y: 0 })
const food = ref({ x: 14, y: 10 })
const score = ref(0)
const dead = ref(false)
const started = ref(false)
let timer: number | null = null

function placeFood() {
  let p
  do {
    p = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }
  } while (snake.some(s => s.x === p.x && s.y === p.y))
  food.value = p
}

function step() {
  if (dead.value) return
  dir.value = nextDir.value
  const head = snake[0]
  const nx = head.x + dir.value.x
  const ny = head.y + dir.value.y
  if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || snake.some(s => s.x === nx && s.y === ny)) {
    dead.value = true
    return
  }
  snake.unshift({ x: nx, y: ny })
  if (nx === food.value.x && ny === food.value.y) {
    score.value++
    placeFood()
  } else {
    snake.pop()
  }
}

function start() {
  if (started.value) return
  started.value = true
  dead.value = false
  timer = window.setInterval(step, 120)
}

function restart() {
  if (timer) clearInterval(timer)
  snake.length = 0
  snake.push({ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 })
  dir.value = { x: 1, y: 0 }
  nextDir.value = { x: 1, y: 0 }
  score.value = 0
  dead.value = false
  started.value = false
  placeFood()
}

function onKey(e: KeyboardEvent) {
  const k = e.key.toLowerCase()
  if (k === 'arrowup' || k === 'w') nextDir.value = { x: 0, y: -1 }
  else if (k === 'arrowdown' || k === 's') nextDir.value = { x: 0, y: 1 }
  else if (k === 'arrowleft' || k === 'a') nextDir.value = { x: -1, y: 0 }
  else if (k === 'arrowright' || k === 'd') nextDir.value = { x: 1, y: 0 }
  if (!started.value) start()
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => { window.removeEventListener('keydown', onKey); if (timer) clearInterval(timer) })

const cells = () => {
  const grid: { x: number; y: number; t: string }[] = []
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) {
      let t = 'bg-white'
      if (snake.some(s => s.x === x && s.y === y)) t = 'bg-comic-green'
      if (food.value.x === x && food.value.y === y) t = 'bg-comic-red'
      grid.push({ x, y, t })
    }
  return grid
}
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="贪吃蛇大冒险" icon="🐍" badge="游戏" category="娱乐游戏" />

    <div class="comic-paper p-4 rounded-2xl flex flex-col items-center">
      <div class="comic-stat-box comic-btn-blue text-white mb-3">{{ $tr('得分') }} {{ score }}</div>

      <div class="grid border-4 border-comic-ink box-content w-fit shadow-comic-md" :style="{ gridTemplateColumns: `repeat(${COLS}, ${CELL}px)` }">
        <div v-for="(c, i) in cells()" :key="i" :class="c.t"
          :style="{ width: CELL + 'px', height: CELL + 'px' }"
          class="border border-comic-ink/10" />
      </div>

      <div class="mt-4 flex gap-3">
        <button class="comic-btn comic-btn-sm comic-btn-green" v-if="!started" @click="start">▶ {{ $tr('开始') }}</button>
        <button class="comic-btn comic-btn-sm comic-btn-red" v-if="dead">💀 {{ $tr('游戏结束') }}</button>
        <button class="comic-btn comic-btn-sm" @click="restart">🔄 {{ $tr('重开') }}</button>
      </div>
      <p class="comic-text mt-3 text-center">{{ $tr('方向键 / WASD 控制，吃到红点得分，撞墙或自咬即结束。') }}</p>
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">经典贪吃蛇，Canvas 网格绘制，键盘控制。纯前端小游戏，休闲解压。</p>
    </ToolDetail>
  </div>
</template>
