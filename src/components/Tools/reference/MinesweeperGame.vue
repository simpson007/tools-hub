<script setup lang="ts">
import { reactive, ref, onMounted, onUnmounted } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { translateLiteral } from '../../../i18n/literals'

const info = reactive({
  title: "扫雷",
})

// 游戏状态
const gameState = reactive({
  isPlaying: false,
  gameOver: false,
  won: false,
  time: 0,
  highScore: 0,
  minesLeft: 0,
  revealedCount: 0,
})

// 游戏配置
const config = reactive({
  width: window.innerWidth < 768 ? 7 : 16, // 移动端9x9，桌面端16x16
  height: window.innerWidth < 768 ? 7 : 16,
  mines: window.innerWidth < 768 ? 10 : 40, // 移动端10个雷，桌面端40个雷
  cellSize: window.innerWidth < 768 ? 35 : 30,
})

// 游戏板
const board = ref<Array<Array<{
  isMine: boolean
  isRevealed: boolean
  isFlagged: boolean
  neighborMines: number
}>>>([])

let gameTimer: ReturnType<typeof setInterval> | null = null

// 初始化游戏板
const initBoard = () => {
  board.value = Array(config.height).fill(null).map(() => 
    Array(config.width).fill(null).map(() => ({
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      neighborMines: 0
    }))
  )
}

// 随机放置地雷
const placeMines = (firstX: number, firstY: number) => {
  let minesPlaced = 0
  while (minesPlaced < config.mines) {
    const x = Math.floor(Math.random() * config.width)
    const y = Math.floor(Math.random() * config.height)
    
    // 避免在第一次点击的位置及其周围放置地雷
    if (!board.value[y][x].isMine && 
        (Math.abs(x - firstX) > 1 || Math.abs(y - firstY) > 1)) {
      board.value[y][x].isMine = true
      minesPlaced++
    }
  }
  
  // 计算每个格子周围的地雷数
  for (let y = 0; y < config.height; y++) {
    for (let x = 0; x < config.width; x++) {
      if (!board.value[y][x].isMine) {
        board.value[y][x].neighborMines = countNeighborMines(x, y)
      }
    }
  }
}

// 计算周围地雷数
const countNeighborMines = (x: number, y: number) => {
  let count = 0
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const newY = y + dy
      const newX = x + dx
      if (newY >= 0 && newY < config.height && 
          newX >= 0 && newX < config.width &&
          board.value[newY][newX].isMine) {
        count++
      }
    }
  }
  return count
}

// 揭示格子
const revealCell = (x: number, y: number) => {
  if (board.value[y][x].isRevealed || board.value[y][x].isFlagged) {
    return
  }
  
  // 第一次点击时放置地雷
  if (gameState.revealedCount === 0) {
    placeMines(x, y)
    gameState.isPlaying = true
    startTimer()
  }
  
  board.value[y][x].isRevealed = true
  gameState.revealedCount++
  
  if (board.value[y][x].isMine) {
    // 踩到地雷，游戏结束
    gameOver()
    return
  }
  
  // 如果周围没有地雷，自动揭示周围的格子
  if (board.value[y][x].neighborMines === 0) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const newY = y + dy
        const newX = x + dx
        if (newY >= 0 && newY < config.height && 
            newX >= 0 && newX < config.width &&
            !board.value[newY][newX].isRevealed &&
            !board.value[newY][newX].isFlagged) {
          revealCell(newX, newY)
        }
      }
    }
  }
  
  // 检查是否获胜
  if (gameState.revealedCount === config.width * config.height - config.mines) {
    win()
  }
}

// 标记/取消标记格子
const toggleFlag = (x: number, y: number) => {
  if (board.value[y][x].isRevealed) {
    return
  }
  
  // 只有在未标记时才添加标记，避免重复切换
  if (!board.value[y][x].isFlagged) {
    board.value[y][x].isFlagged = true
    gameState.minesLeft--
  }
}

// 开始计时
const startTimer = () => {
  gameTimer = setInterval(() => {
    if (gameState.isPlaying) {
      gameState.time++
    }
  }, 1000)
}

// 游戏结束
const gameOver = () => {
  gameState.isPlaying = false
  gameState.gameOver = true
  
  // 显示所有地雷
  for (let y = 0; y < config.height; y++) {
    for (let x = 0; x < config.width; x++) {
      if (board.value[y][x].isMine) {
        board.value[y][x].isRevealed = true
      }
    }
  }
  
  if (gameTimer) {
    clearInterval(gameTimer)
    gameTimer = null
  }
}

// 获胜
const win = () => {
  gameState.isPlaying = false
  gameState.won = true
  
  // 标记所有地雷
  for (let y = 0; y < config.height; y++) {
    for (let x = 0; x < config.width; x++) {
      if (board.value[y][x].isMine) {
        board.value[y][x].isFlagged = true
      }
    }
  }
  
  if (gameTimer) {
    clearInterval(gameTimer)
    gameTimer = null
  }
  
  // 更新最高分
  if (gameState.time < gameState.highScore || gameState.highScore === 0) {
    gameState.highScore = gameState.time
    localStorage.setItem('minesweeperHighScore', gameState.highScore.toString())
  }
}

// 开始游戏
const startGame = () => {
  gameState.isPlaying = false
  gameState.gameOver = false
  gameState.won = false
  gameState.time = 0
  gameState.revealedCount = 0
  gameState.minesLeft = config.mines
  
  initBoard()
}

// 重新开始
const restartGame = () => {
  if (gameTimer) {
    clearInterval(gameTimer)
    gameTimer = null
  }
  startGame()
}

// 格式化时间
const formatTime = (seconds: number) => {
  return `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`
}

// 获取格子样式
const getCellClass = (cell: any) => {
  const baseClass = 'border border-gray-400 flex items-center justify-center font-bold transition-all duration-200'
  
  if (cell.isRevealed) {
    if (cell.isMine) {
      return `${baseClass} bg-gray-200 text-gray-800` // 改为灰色背景
    }
    return `${baseClass} bg-gray-200 text-gray-800`
  }
  
  if (cell.isFlagged) {
    return `${baseClass} bg-yellow-400 text-yellow-800`
  }
  
  return `${baseClass} bg-gray-100 hover:bg-gray-200 text-gray-600`
}

// 获取格子内容（使用图片）
const getCellContent = (cell: any) => {
  if (cell.isFlagged) {
    return '🚩'
  }
  
  if (!cell.isRevealed) {
    return ''
  }
  
  if (cell.isMine) {
    return `<img src="/images/logo/mines.png" alt="${translateLiteral('地雷')}" class="w-4 h-4" />`
  }
  
  if (cell.neighborMines === 0) {
    return ''
  }
  
  return cell.neighborMines.toString()
}

// 获取数字颜色
const getNumberColor = (cell: any) => {
  if (!cell.isRevealed || cell.isMine) return ''
  
  const colors = {
    1: 'text-blue-600',
    2: 'text-green-600',
    3: 'text-red-600',
    4: 'text-purple-600',
    5: 'text-yellow-600',
    6: 'text-cyan-600',
    7: 'text-pink-600',
    8: 'text-gray-600'
  }
  return colors[cell.neighborMines as keyof typeof colors] || ''
}

// 触摸控制相关变量
let touchStartTime = 0
let touchTimer: ReturnType<typeof setTimeout> | null = null
let longPressThreshold = 500 // 长按阈值（毫秒）
let hasLongPressed = false // 标记是否已经长按过

// 处理触摸开始
const handleTouchStart = (_event: TouchEvent, x: number, y: number) => {
  if (!gameState.isPlaying || board.value[y][x].isRevealed) return
  
  touchStartTime = Date.now()
  hasLongPressed = false
  
  // 设置长按定时器，500毫秒后立即标记
  touchTimer = setTimeout(() => {
    if (!board.value[y][x].isFlagged) {
      toggleFlag(x, y)
    }
    hasLongPressed = true
  }, longPressThreshold)
}

// 处理触摸结束
const handleTouchEnd = (_event: TouchEvent, x: number, y: number) => {
  if (!gameState.isPlaying) return
  
  const touchDuration = Date.now() - touchStartTime
  
  // 清除长按定时器
  if (touchTimer) {
    clearTimeout(touchTimer)
    touchTimer = null
  }
  
  // 如果是短按且不是长按，则揭示格子
  if (touchDuration < longPressThreshold && !hasLongPressed) {
    revealCell(x, y)
  }
}

// 处理触摸移动
const handleTouchMove = (_event: TouchEvent) => {
  // 清除长按定时器，防止意外触发
  if (touchTimer) {
    clearTimeout(touchTimer)
    touchTimer = null
  }
}

// 生命周期
onMounted(() => {
  // 从localStorage加载最高分
  const savedHighScore = localStorage.getItem('minesweeperHighScore')
  if (savedHighScore) {
    gameState.highScore = parseInt(savedHighScore)
  }
  
  // 自动开始游戏
  startGame()
})

onUnmounted(() => {
  if (gameTimer) {
    clearInterval(gameTimer)
  }
})
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader :title="info.title" icon="💣" badge="游戏" category="娱乐游戏" />

    <div class="comic-panel p-5 md:p-8 bg-white">
      <div class="max-w-4xl mx-auto space-y-6">
        <!-- 漫画风格指标 -->
        <div class="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4">
          <div class="comic-stat-box bg-comic-yellow border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-comic-ink">{{ $tr('时间') }}</h3>
            <p class="text-2xl font-black text-comic-ink mt-1">{{ formatTime(gameState.time) }}</p>
          </div>
          <div class="comic-stat-box bg-comic-green border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-white filter drop-shadow-[1px_1px_0px_#000]">{{ $tr('最高分') }}</h3>
            <p class="text-2xl font-black text-white filter drop-shadow-[1.5px_1.5px_0px_#000] mt-1">{{ formatTime(gameState.highScore) }}</p>
          </div>
          <div class="comic-stat-box bg-comic-red border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-white filter drop-shadow-[1px_1px_0px_#000]">{{ $tr('剩余地雷') }}</h3>
            <p class="text-2xl font-black text-white filter drop-shadow-[1.5px_1.5px_0px_#000] mt-1">{{ gameState.minesLeft }}</p>
          </div>
          <div class="comic-stat-box bg-comic-blue border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-white filter drop-shadow-[1px_1px_0px_#000]">{{ $tr('游戏板') }}</h3>
            <p class="text-2xl font-black text-white filter drop-shadow-[1.5px_1.5px_0px_#000] mt-1">{{ config.width }}×{{ config.height }}</p>
          </div>
          <div class="comic-stat-box bg-comic-paper border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-comic-ink">{{ $tr('地雷数') }}</h3>
            <p class="text-2xl font-black text-comic-ink mt-1">{{ config.mines }}</p>
          </div>
        </div>

        <!-- 游戏控制按钮 -->
        <div class="flex justify-center my-4">
          <button 
            @click="restartGame" 
            class="comic-btn comic-btn-yellow text-base py-2.5 px-6 shadow-comic-md transform hover:scale-105"
          >
            🔄 {{ $tr('重新开始') }}
          </button>
        </div>

        <!-- 扫雷阵地 (黑粗描边 + 偏置投影 + 明黄复古未翻卡片) -->
        <div class="flex justify-center my-6">
          <div 
            class="bg-comic-paper border-4 border-comic-ink p-4 rounded-2xl shadow-comic-lg select-none box-content"
            :style="{
              display: 'grid',
              gridTemplateColumns: `repeat(${config.width}, ${config.cellSize}px)`,
              gap: '2px'
            }"
          >
            <template v-for="(row, y) in board" :key="`row-${y}`">
              <template v-for="(cell, x) in row" :key="`${x}-${y}`">
                <div
                  class="cursor-pointer select-none border-2 border-comic-ink flex items-center justify-center font-black transition-transform transform active:scale-95 shadow-comic-xs rounded-sm"
                  :class="[
                    cell.isRevealed 
                      ? (cell.isMine ? 'bg-comic-red text-white' : 'bg-white text-comic-ink')
                      : (cell.isFlagged ? 'bg-comic-blue text-white' : 'bg-comic-yellow hover:bg-yellow-300')
                  ]"
                  :style="{
                    width: config.cellSize + 'px',
                    height: config.cellSize + 'px',
                    fontSize: config.cellSize * 0.45 + 'px'
                  }"
                  @click="revealCell(x, y)"
                  @contextmenu.prevent="toggleFlag(x, y)"
                  @touchstart="handleTouchStart($event, x, y)"
                  @touchend="handleTouchEnd($event, x, y)"
                  @touchmove="handleTouchMove($event)"
                >
                  <span v-if="cell.isFlagged">🚩</span>
                  <span v-else-if="cell.isRevealed && cell.isMine">💣</span>
                  <span v-else-if="cell.isRevealed && cell.neighborMines > 0" :class="getNumberColor(cell)">
                    {{ cell.neighborMines }}
                  </span>
                </div>
              </template>
            </template>
          </div>
        </div>

        <!-- 结算卡片 -->
        <div v-if="gameState.won" class="comic-panel bg-comic-yellow/20 border-3 border-comic-ink p-6 text-center rounded-xl shadow-comic-md">
          <h3 class="text-2xl font-black text-comic-ink mb-2">🎉 {{ $tr('恭喜获胜！扫雷成功！') }}</h3>
          <p class="text-base font-black text-comic-ink my-2">{{ $tr('用时:') }} <span class="text-comic-blue text-xl">{{ formatTime(gameState.time) }}</span></p>
        </div>

        <div v-if="gameState.gameOver" class="comic-panel bg-comic-red/10 border-3 border-comic-ink p-6 text-center rounded-xl shadow-comic-md">
          <h3 class="text-2xl font-black text-comic-ink mb-2">💥 {{ $tr('踩到地雷了！') }}</h3>
          <p class="text-base font-black text-comic-ink my-2">{{ $tr('用时:') }} <span class="text-comic-red text-xl">{{ formatTime(gameState.time) }}</span></p>
        </div>

        <!-- 游戏说明 -->
        <div class="border-3 border-comic-ink rounded-xl p-5 bg-comic-paper shadow-comic-sm">
          <h3 class="text-base font-black text-comic-ink mb-3 flex items-center gap-2">
            <span>💥</span> {{ $tr('游戏说明') }}
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs md:text-sm font-bold text-comic-ink">
            <div class="bg-white p-3 border-2 border-comic-ink rounded-lg shadow-comic-xs">
              <p class="mb-1"><strong class="text-comic-blue">{{ $tr('游戏目标：') }}</strong>{{ $tr('找出所有地雷，避免踩到地雷') }}</p>
              <p><strong class="text-comic-blue">{{ $tr('操作方式：') }}</strong>PC端左键点击揭示，右键插旗；移动端短按揭示，长按插旗。</p>
            </div>
            <div class="bg-white p-3 border-2 border-comic-ink rounded-lg shadow-comic-xs">
              <p class="mb-1"><strong class="text-comic-green">{{ $tr('数字含义：') }}</strong>{{ $tr('数字表示周围8个格子中地雷的数量') }}</p>
              <p><strong class="text-comic-red">{{ $tr('挑战：') }}</strong>{{ $tr('用最短时间找出所有地雷') }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 工具详情 -->
    <ToolDetail title="描述">
      <p class="comic-text font-bold leading-relaxed">
        经典扫雷游戏，考验你的空间逻辑与严密推理！避开暗藏的危险地雷，破译所有数字提示排雷通关！
      </p>
    </ToolDetail>
  </div>
</template>

<style scoped>
/* 格子悬停效果 */
.cell-hover:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

/* 揭示动画 */
@keyframes reveal {
  0% {
    transform: scale(0.8);
    opacity: 0.5;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.reveal-animation {
  animation: reveal 0.2s ease-out;
}
</style> 
