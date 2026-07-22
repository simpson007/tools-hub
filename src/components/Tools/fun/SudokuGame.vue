<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { translateLiteral } from '../../../i18n/literals'

const N = 9
const board = reactive<(number | null)[][]>(Array.from({ length: N }, () => Array(N).fill(null)))
const solution = ref<number[][]>([])
const given = reactive<boolean[][]>(Array.from({ length: N }, () => Array(N).fill(false)))
const selected = ref<{ r: number; c: number } | null>(null)
const difficulty = ref<'easy' | 'medium' | 'hard'>('easy')

function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function canPlace(g: number[][], r: number, c: number, n: number): boolean {
  for (let i = 0; i < N; i++) {
    if (g[r][i] === n || g[i][c] === n) return false
  }
  const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      if (g[br + i][bc + j] === n) return false
  return true
}

function fill(g: number[][]): boolean {
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++)
      if (g[r][c] === 0) {
        for (const n of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
          if (canPlace(g, r, c, n)) {
            g[r][c] = n
            if (fill(g)) return true
            g[r][c] = 0
          }
        }
        return false
      }
  return true
}

function newGame() {
  const g = Array.from({ length: N }, () => Array(N).fill(0))
  fill(g)
  solution.value = g.map(r => [...r])
  const holes = { easy: 40, medium: 50, hard: 58 }[difficulty.value]
  const cells = shuffle(Array.from({ length: 81 }, (_, i) => i))
  const remove = new Set(cells.slice(0, holes))
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      if (remove.has(r * N + c)) {
        board[r][c] = null
        given[r][c] = false
      } else {
        board[r][c] = g[r][c]
        given[r][c] = true
      }
    }
  selected.value = null
}

function pick(r: number, c: number) {
  if (given[r][c]) return
  selected.value = { r, c }
}

function input(n: number) {
  if (!selected.value) return
  const { r, c } = selected.value
  if (given[r][c]) return
  board[r][c] = n
  if (isComplete()) setTimeout(() => alert(`🎉 ${translateLiteral('数独完成！')}`), 50)
}

function clearCell() {
  if (!selected.value) return
  const { r, c } = selected.value
  if (!given[r][c]) board[r][c] = null
}

const isComplete = () => {
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++)
      if (board[r][c] !== solution.value[r][c]) return false
  return true
}

const boxClass = (r: number, c: number) =>
  (c % 3 === 2 && c < 8 ? 'border-r-4 ' : '') + (r % 3 === 2 && r < 8 ? 'border-b-4 ' : '')

newGame()
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="九宫格数独" icon="🔢" badge="游戏" category="娱乐游戏" />

    <div class="comic-paper p-4 rounded-2xl flex flex-col items-center">
      <div class="flex gap-2 mb-3">
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': difficulty === 'easy' }" @click="difficulty = 'easy'; newGame()">{{ $tr('简单') }}</button>
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': difficulty === 'medium' }" @click="difficulty = 'medium'; newGame()">{{ $tr('中等') }}</button>
        <button class="comic-btn comic-btn-sm" :class="{ 'comic-btn-active': difficulty === 'hard' }" @click="difficulty = 'hard'; newGame()">{{ $tr('困难') }}</button>
        <button class="comic-btn comic-btn-sm comic-btn-green" @click="newGame">🔄 {{ $tr('新局') }}</button>
      </div>

      <div class="grid border-4 border-black" :style="{ gridTemplateColumns: `repeat(${N}, 40px)` }">
        <template v-for="(row, r) in board" :key="r">
          <div v-for="(v, c) in row" :key="c"
            @click="pick(r, c)"
            class="h-10 w-10 flex items-center justify-center border border-black/30 cursor-pointer font-black text-lg"
            :class="[boxClass(r, c),
              given[r][c] ? 'bg-gray-200' : 'bg-white',
              selected && selected.r === r && selected.c === c ? 'bg-comic-yellow' : '']">
            {{ v ?? '' }}
          </div>
        </template>
      </div>

      <div class="grid grid-cols-9 gap-1 mt-4">
        <button v-for="n in 9" :key="n" class="comic-btn comic-btn-sm w-9 h-9 p-0" @click="input(n)">{{ n }}</button>
      </div>
      <button class="comic-btn comic-btn-sm comic-btn-red mt-3" @click="clearCell">⌫ {{ $tr('擦除') }}</button>
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">标准 9×9 数独，回溯算法生成唯一完整解后挖空。点击格子再点数字填入，给定数字不可改。三档难度。</p>
    </ToolDetail>
  </div>
</template>
