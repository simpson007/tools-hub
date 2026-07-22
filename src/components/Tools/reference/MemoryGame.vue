<script setup lang="ts">
import { reactive, ref, onMounted, onUnmounted, computed } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'

const info = reactive({
  title: "记忆力翻牌",
})

// 游戏状态
const gameState = reactive({
  isPlaying: false,
  score: 0,
  highScore: 0,
  gameOver: false,
  moves: 0,
  time: 0,
})

// 格子数选项
const gridSizeOptions = [
  { label: '6×6', value: 6 },
  { label: '7×7', value: 7 },
  { label: '8×8', value: 8 },
  { label: '9×9', value: 9 },
]

// 游戏配置
const config = reactive({
  gridSize: window.innerWidth < 768 ? 4 : 6,
  cardSize: window.innerWidth < 768 ? 64 : 84,
  flipDuration: 500,
  matchDelay: 1000,
})

const selectedGridSize = ref(6)
const isMobile = ref(false)

const availableGridSizeOptions = computed(() => {
  if (isMobile.value) {
    return [{ label: '4×4', value: 4 }]
  }
  return gridSizeOptions
})

const detectDevice = () => {
  isMobile.value = window.innerWidth < 768
  if (isMobile.value) {
    selectedGridSize.value = 4
  }
}

const cards = ref<Array<{
  id: number
  value: string
  isFlipped: boolean
  isMatched: boolean
  isLocked: boolean
}>>([])

const flippedCards = ref<number[]>([])
let gameTimer: ReturnType<typeof setInterval> | null = null

const cardSymbols = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛', '🦋', '🐜']

const initGame = () => {
  const totalCards = selectedGridSize.value * selectedGridSize.value
  const symbols = cardSymbols.slice(0, totalCards / 2)
  const gameCards: Array<{
    id: number
    value: string
    isFlipped: boolean
    isMatched: boolean
    isLocked: boolean
  }> = []
  
  for (let i = 0; i < symbols.length; i++) {
    gameCards.push(
      { id: i * 2, value: symbols[i], isFlipped: false, isMatched: false, isLocked: false },
      { id: i * 2 + 1, value: symbols[i], isFlipped: false, isMatched: false, isLocked: false }
    )
  }
  
  cards.value = gameCards.sort(() => Math.random() - 0.5)
}

const startGame = () => {
  gameState.isPlaying = true
  gameState.gameOver = false
  gameState.score = 0
  gameState.moves = 0
  gameState.time = 0
  flippedCards.value = []
  
  initGame()
  
  gameTimer = setInterval(() => {
    if (gameState.isPlaying) {
      gameState.time++
    }
  }, 1000)
}

const flipCard = (index: number) => {
  if (!gameState.isPlaying || cards.value[index].isLocked || cards.value[index].isMatched) return
  if (flippedCards.value.length >= 2 || cards.value[index].isFlipped) return
  
  cards.value[index].isFlipped = true
  flippedCards.value.push(index)
  
  if (flippedCards.value.length === 2) {
    gameState.moves++
    const [index1, index2] = flippedCards.value
    const card1 = cards.value[index1]
    const card2 = cards.value[index2]
    
    if (card1.value === card2.value) {
      card1.isMatched = true
      card2.isMatched = true
      gameState.score += 10
      flippedCards.value = []
      
      if (cards.value.every(card => card.isMatched)) {
        gameOver()
      }
    } else {
      setTimeout(() => {
        card1.isFlipped = false
        card2.isFlipped = false
        flippedCards.value = []
      }, config.matchDelay)
    }
  }
}

const gameOver = () => {
  gameState.isPlaying = false
  gameState.gameOver = true
  if (gameTimer) {
    clearInterval(gameTimer)
    gameTimer = null
  }
  
  const timeBonus = Math.max(0, 100 - gameState.time * 2)
  const moveBonus = Math.max(0, 50 - gameState.moves * 2)
  gameState.score += timeBonus + moveBonus
  
  if (gameState.score > gameState.highScore) {
    gameState.highScore = gameState.score
  }
}

const restartGame = () => {
  if (gameTimer) clearInterval(gameTimer)
  startGame()
}

const resetGame = () => {
  if (gameTimer) clearInterval(gameTimer)
  gameState.isPlaying = false
  gameState.gameOver = false
  gameState.score = 0
  gameState.moves = 0
  gameState.time = 0
  flippedCards.value = []
  cards.value = []
}

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

onMounted(() => {
  detectDevice()
  window.addEventListener('resize', detectDevice)
  const savedHighScore = localStorage.getItem('memoryHighScore')
  if (savedHighScore) {
    gameState.highScore = parseInt(savedHighScore)
  }
})

onUnmounted(() => {
  if (gameTimer) clearInterval(gameTimer)
  window.removeEventListener('resize', detectDevice)
  localStorage.setItem('memoryHighScore', gameState.highScore.toString())
})
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader :title="info.title" icon="🃏" badge="游戏" category="娱乐游戏" />

    <div class="comic-panel p-5 md:p-8 bg-white">
      <div class="max-w-3xl mx-auto space-y-6">
        <!-- 统计指标 -->
        <div class="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4">
          <div class="comic-stat-box bg-comic-yellow border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-comic-ink">{{ $tr('得分') }}</h3>
            <p class="text-2xl font-black text-comic-ink mt-1">{{ gameState.score }}</p>
          </div>
          <div class="comic-stat-box bg-comic-green border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-white filter drop-shadow-[1px_1px_0px_#000]">{{ $tr('最高分') }}</h3>
            <p class="text-2xl font-black text-white filter drop-shadow-[1.5px_1.5px_0px_#000] mt-1">{{ gameState.highScore }}</p>
          </div>
          <div class="comic-stat-box bg-comic-blue border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-white filter drop-shadow-[1px_1px_0px_#000]">{{ $tr('步数') }}</h3>
            <p class="text-2xl font-black text-white filter drop-shadow-[1.5px_1.5px_0px_#000] mt-1">{{ gameState.moves }}</p>
          </div>
          <div class="comic-stat-box bg-comic-red border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-white filter drop-shadow-[1px_1px_0px_#000]">{{ $tr('时间') }}</h3>
            <p class="text-2xl font-black text-white filter drop-shadow-[1.5px_1.5px_0px_#000] mt-1">{{ formatTime(gameState.time) }}</p>
          </div>
          <div class="comic-stat-box bg-comic-paper border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-comic-ink">{{ $tr('格子数') }}</h3>
            <p class="text-2xl font-black text-comic-ink mt-1">{{ selectedGridSize }}×{{ selectedGridSize }}</p>
          </div>
        </div>

        <!-- 格子数选择按钮 -->
        <div v-if="!isMobile" class="border-3 border-comic-ink p-4 rounded-xl bg-comic-paper shadow-comic-xs text-center">
          <h3 class="text-sm font-black text-comic-ink mb-3">{{ $tr('选择难度 / 格子数') }}</h3>
          <div class="flex justify-center gap-3">
            <button
              v-for="option in availableGridSizeOptions"
              :key="option.value"
              :disabled="gameState.isPlaying"
              @click="selectedGridSize = option.value"
              class="comic-btn comic-btn-sm"
              :class="selectedGridSize === option.value ? 'comic-btn-yellow' : 'comic-btn-white'"
            >
              {{ option.label }}
            </button>
          </div>
        </div>

        <!-- 控制按钮 -->
        <div class="flex justify-center gap-4 my-4">
          <button 
            v-if="!gameState.isPlaying && !gameState.gameOver"
            @click="startGame" 
            class="comic-btn comic-btn-yellow text-lg py-3 px-8 shadow-comic-md transform hover:scale-105"
          >
            ⚡ {{ $tr('开始游戏') }}
          </button>
          <button 
            v-if="gameState.isPlaying"
            @click="restartGame" 
            class="comic-btn comic-btn-blue shadow-comic-md"
          >
            🔄 {{ $tr('重新开始') }}
          </button>
          <button 
            v-if="gameState.gameOver"
            @click="restartGame" 
            class="comic-btn comic-btn-green shadow-comic-md"
          >
            🎉 {{ $tr('再来一局') }}
          </button>
        </div>

        <!-- 游戏区域卡片阵列 -->
        <div class="flex justify-center my-6">
          <div 
            class="bg-comic-paper border-4 border-comic-ink p-5 rounded-2xl shadow-comic-lg"
            :style="{
              display: 'grid',
              gridTemplateColumns: `repeat(${selectedGridSize}, ${config.cardSize}px)`,
              gap: '10px'
            }"
          >
            <div
              v-for="(card, index) in cards"
              :key="card.id"
              class="relative cursor-pointer select-none transform hover:scale-105 transition-transform"
              @click="flipCard(index)"
              :style="{
                width: config.cardSize + 'px',
                height: config.cardSize + 'px'
              }"
            >
              <!-- 卡片背面 (复古美漫黑双框底) -->
              <div
                v-if="!card.isFlipped && !card.isMatched"
                class="absolute inset-0 bg-comic-yellow border-3 border-comic-ink rounded-xl shadow-comic-sm flex items-center justify-center text-comic-ink text-2xl font-black"
              >
                ❓
              </div>
              
              <!-- 卡片正面 (解锁配对) -->
              <div
                v-if="card.isFlipped || card.isMatched"
                class="absolute inset-0 bg-white border-3 border-comic-ink rounded-xl shadow-comic-sm flex items-center justify-center text-3xl md:text-4xl"
                :class="{
                  'bg-comic-green/20 border-comic-green': card.isMatched
                }"
              >
                {{ card.value }}
              </div>
            </div>
          </div>
        </div>

        <!-- 游戏结束结算卡片 -->
        <div v-if="gameState.gameOver" class="comic-panel bg-comic-yellow/20 border-3 border-comic-ink p-6 text-center rounded-xl shadow-comic-md">
          <h3 class="text-2xl font-black text-comic-ink mb-2">🎉 {{ $tr('恭喜完成！') }}</h3>
          <div class="flex flex-wrap justify-center gap-6 text-base font-black text-comic-ink my-3">
            <span>{{ $tr('最终得分:') }} <span class="text-comic-red text-xl">{{ gameState.score }}</span></span>
            <span>{{ $tr('用时:') }} <span class="text-comic-blue text-xl">{{ formatTime(gameState.time) }}</span></span>
            <span>{{ $tr('步数:') }} <span class="text-comic-green text-xl">{{ gameState.moves }}</span></span>
          </div>
        </div>
      </div>
    </div>

    <!-- 工具详情 -->
    <ToolDetail title="描述">
      <p class="comic-text font-bold leading-relaxed">
        记忆力翻牌配对游戏，考验你的脑力极限与瞬间图形记忆！用最少的步数与时间找到所有图案对，挑战最高得分！
      </p>
    </ToolDetail>
  </div>
</template>

<style scoped>
/* 卡片翻转动画 */
.rotate-y-180 {
  transform: rotateY(180deg);
}

/* 卡片悬停效果 */
.card-hover {
  transition: all 0.3s ease;
}

.card-hover:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

/* 匹配成功的卡片动画 */
@keyframes matchPulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

.matched {
  animation: matchPulse 0.5s ease-in-out;
}
</style> 
