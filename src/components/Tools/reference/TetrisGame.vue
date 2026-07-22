<script setup lang="ts">
import { reactive, ref, onMounted, onUnmounted } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'

const info = reactive({
  title: "俄罗斯方块",
})

// 游戏状态
const gameState = reactive({
  isPlaying: false,
  isPaused: false, // 新增暂停状态
  score: 0,
  highScore: 0,
  level: 1,
  lines: 0,
  gameOver: false,
})

// 游戏配置
const config = reactive({
  boardWidth: window.innerWidth < 768 ? 10 : 12,
  boardHeight: window.innerWidth < 768 ? 20 : 22,
  cellSize: window.innerWidth < 768 ? 25 : 30,
  speedLevel: 3, // 速度等级 1-10（1最慢，10最快）
  minSpeedLevel: 1,
  maxSpeedLevel: 10,
})

// 速度等级转换为毫秒
const getSpeedFromLevel = (level: number) => {
  // 等级1=1000ms，等级10=100ms，线性递减
  return 1100 - (level * 100)
}

// 游戏板
const board = ref<number[][]>([])
const currentPiece = ref<{ shape: number[][], x: number, y: number, type: string } | null>(null)
const nextPiece = ref<{ shape: number[][], x: number, y: number, type: string } | null>(null)

let gameTimer: ReturnType<typeof setInterval> | null = null

// 方块形状定义
const tetrominoes = {
  I: [
    [1, 1, 1, 1]
  ],
  O: [
    [1, 1],
    [1, 1]
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1]
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0]
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1]
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1]
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1]
  ]
}

const pieceColors = {
  I: '#00f5ff',
  O: '#ffff00',
  T: '#a000f0',
  S: '#00f000',
  Z: '#f00000',
  J: '#0000f0',
  L: '#ffa000'
}

// 初始化游戏板
const initBoard = () => {
  board.value = Array(config.boardHeight).fill(null).map(() => Array(config.boardWidth).fill(0))
}

// 生成随机方块
const generatePiece = () => {
  const types = Object.keys(tetrominoes)
  const type = types[Math.floor(Math.random() * types.length)]
  return {
    shape: tetrominoes[type as keyof typeof tetrominoes],
    type: type,
    x: Math.floor(config.boardWidth / 2) - Math.floor(tetrominoes[type as keyof typeof tetrominoes][0].length / 2),
    y: 0
  }
}

// 检查碰撞
const checkCollision = (piece: { shape: number[][], x: number, y: number }, board: number[][]) => {
  for (let y = 0; y < piece.shape.length; y++) {
    for (let x = 0; x < piece.shape[y].length; x++) {
      if (piece.shape[y][x]) {
        const boardX = piece.x + x
        const boardY = piece.y + y
        
        if (boardX < 0 || boardX >= config.boardWidth || 
            boardY >= config.boardHeight || 
            (boardY >= 0 && board[boardY][boardX])) {
          return true
        }
      }
    }
  }
  return false
}

// 放置方块
const placePiece = () => {
  if (!currentPiece.value) return
    
  for (let y = 0; y < currentPiece.value.shape.length; y++) {
    for (let x = 0; x < currentPiece.value.shape[y].length; x++) {
      if (currentPiece.value.shape[y][x]) {
        const boardX = currentPiece.value.x + x
        const boardY = currentPiece.value.y + y
        
        if (boardY >= 0) {
          board.value[boardY][boardX] = 1
        }
      }
    }
  }
  
  // 检查消除行
  checkLines()
  
  // 生成新方块
  currentPiece.value = nextPiece.value
  nextPiece.value = generatePiece()
  
  // 检查游戏结束
  if (currentPiece.value && checkCollision(currentPiece.value, board.value)) {
    gameOver()
  }
}

// 检查消除行
const checkLines = () => {
  let linesCleared = 0
  
  for (let y = config.boardHeight - 1; y >= 0; y--) {
    if (board.value[y].every(cell => cell === 1)) {
      board.value.splice(y, 1)
      board.value.unshift(Array(config.boardWidth).fill(0))
      linesCleared++
      y++ // 重新检查这一行
    }
  }
  
  if (linesCleared > 0) {
    gameState.lines += linesCleared
    gameState.score += linesCleared * 100 * gameState.level
    
    // 升级
    const newLevel = Math.floor(gameState.lines / 10) + 1
    if (newLevel > gameState.level) {
      gameState.level = newLevel
      // 加快速度
      if (gameTimer) {
        clearInterval(gameTimer)
        const currentSpeed = getSpeedFromLevel(config.speedLevel)
        gameTimer = setInterval(gameLoop, Math.max(100, currentSpeed - gameState.level * 50))
      }
    }
  }
}

// 移动方块
const movePiece = (dx: number, dy: number) => {
  if (!currentPiece.value) return false
    
  const newPiece = {
    ...currentPiece.value,
    x: currentPiece.value.x + dx,
    y: currentPiece.value.y + dy
  }
  
  if (!checkCollision(newPiece, board.value)) {
    currentPiece.value.x = newPiece.x
    currentPiece.value.y = newPiece.y
    return true
  }
  return false
}

// 旋转方块
const rotatePiece = () => {
  if (!currentPiece.value) return
    
  const rotated = currentPiece.value.shape[0].map((_, i) => 
    currentPiece.value!.shape.map(row => row[i]).reverse()
  )
  
  const newPiece = {
    ...currentPiece.value,
    shape: rotated
  }
  
  if (!checkCollision(newPiece, board.value)) {
    currentPiece.value.shape = rotated
  }
}

// 暂停/继续游戏
const togglePause = () => {
  if (!gameState.isPlaying) return
  
  gameState.isPaused = !gameState.isPaused
  
  if (gameState.isPaused) {
    // 暂停游戏
    if (gameTimer) {
      clearInterval(gameTimer)
      gameTimer = null
    }
  } else {
    // 继续游戏
    const currentSpeed = getSpeedFromLevel(config.speedLevel)
    gameTimer = setInterval(gameLoop, Math.max(100, currentSpeed - gameState.level * 50))
  }
}

// 调节游戏速度等级
const changeSpeedLevel = (delta: number) => {
  const newLevel = Math.max(config.minSpeedLevel, Math.min(config.maxSpeedLevel, config.speedLevel + delta))
  config.speedLevel = newLevel
  
  // 如果游戏正在进行且未暂停，重新设置定时器
  if (gameState.isPlaying && !gameState.isPaused && gameTimer) {
    clearInterval(gameTimer)
    const currentSpeed = getSpeedFromLevel(config.speedLevel)
    gameTimer = setInterval(gameLoop, Math.max(100, currentSpeed - gameState.level * 50))
  }
}

// 游戏主循环
const gameLoop = () => {
  if (!gameState.isPlaying || gameState.isPaused || !currentPiece.value) return
  
  if (!movePiece(0, 1)) {
    placePiece()
  }
}

// 开始游戏
const startGame = () => {
  gameState.isPlaying = true
  gameState.isPaused = false
  gameState.gameOver = false
  gameState.score = 0
  gameState.level = 1
  gameState.lines = 0
  
  initBoard()
  currentPiece.value = generatePiece()
  nextPiece.value = generatePiece()
  
  // 开始计时
  const currentSpeed = getSpeedFromLevel(config.speedLevel)
  gameTimer = setInterval(gameLoop, currentSpeed)
}

// 游戏结束
const gameOver = () => {
  gameState.isPlaying = false
  gameState.gameOver = true
  
  if (gameTimer) {
    clearInterval(gameTimer)
    gameTimer = null
  }
  
  // 更新最高分
  if (gameState.score > gameState.highScore) {
    gameState.highScore = gameState.score
    localStorage.setItem('tetrisHighScore', gameState.highScore.toString())
  }
}

// 重新开始
const restartGame = () => {
  if (gameTimer) {
    clearInterval(gameTimer)
  }
  startGame()
}

// 键盘控制
const handleKeydown = (event: KeyboardEvent) => {
  if (!gameState.isPlaying) return
  
  // 暂停键（P键或空格键，但空格键在游戏中优先用于旋转）
  if (event.key === 'p' || event.key === 'P') {
    event.preventDefault()
    togglePause()
    return
  }
  
  // 如果游戏暂停，不处理其他按键
  if (gameState.isPaused) return
  
  switch (event.key) {
    // 原有方向键控制
    case 'ArrowLeft':
      event.preventDefault()
      movePiece(-1, 0)
      break
    case 'ArrowRight':
      event.preventDefault()
      movePiece(1, 0)
      break
    case 'ArrowDown':
      event.preventDefault()
      movePiece(0, 1)
      break
    case 'ArrowUp':
    case ' ':
      event.preventDefault()
      rotatePiece()
      break
    
    // 新增WASD控制
    case 'a':
    case 'A':
      event.preventDefault()
      movePiece(-1, 0)
      break
    case 'd':
    case 'D':
      event.preventDefault()
      movePiece(1, 0)
      break
    case 's':
    case 'S':
      event.preventDefault()
      movePiece(0, 1)
      break
    case 'w':
    case 'W':
      event.preventDefault()
      rotatePiece()
      break
  }
}

// 生命周期
onMounted(() => {
  // 从localStorage加载最高分
  const savedHighScore = localStorage.getItem('tetrisHighScore')
  if (savedHighScore) {
    gameState.highScore = parseInt(savedHighScore)
  }
  
  // 初始化游戏板
  initBoard()
  
  // 初始化下一个方块预览（即使游戏未开始也显示）
  nextPiece.value = generatePiece()
  
  // 添加键盘事件监听
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  if (gameTimer) {
    clearInterval(gameTimer)
  }
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader :title="info.title" icon="🧱" badge="游戏" category="娱乐游戏" />

    <div class="comic-panel p-5 md:p-8 bg-white">
      <div class="max-w-4xl mx-auto space-y-6">
        <!-- 漫画风格指标 -->
        <div class="grid grid-cols-2 md:grid-cols-6 gap-3 md:gap-4">
          <div class="comic-stat-box bg-comic-yellow border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-comic-ink">{{ $tr('得分') }}</h3>
            <p class="text-2xl font-black text-comic-ink mt-1">{{ gameState.score }}</p>
          </div>
          <div class="comic-stat-box bg-comic-green border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-white filter drop-shadow-[1px_1px_0px_#000]">{{ $tr('最高分') }}</h3>
            <p class="text-2xl font-black text-white filter drop-shadow-[1.5px_1.5px_0px_#000] mt-1">{{ gameState.highScore }}</p>
          </div>
          <div class="comic-stat-box bg-comic-blue border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-white filter drop-shadow-[1px_1px_0px_#000]">{{ $tr('等级') }}</h3>
            <p class="text-2xl font-black text-white filter drop-shadow-[1.5px_1.5px_0px_#000] mt-1">{{ gameState.level }}</p>
          </div>
          <div class="comic-stat-box bg-comic-red border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-white filter drop-shadow-[1px_1px_0px_#000]">{{ $tr('消除行数') }}</h3>
            <p class="text-2xl font-black text-white filter drop-shadow-[1.5px_1.5px_0px_#000] mt-1">{{ gameState.lines }}</p>
          </div>
          <div class="comic-stat-box bg-comic-paper border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-comic-ink">{{ $tr('游戏板') }}</h3>
            <p class="text-2xl font-black text-comic-ink mt-1">{{ config.boardWidth }}×{{ config.boardHeight }}</p>
          </div>
          <div class="comic-stat-box bg-comic-yellow border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-comic-ink">{{ $tr('速度') }}</h3>
            <p class="text-2xl font-black text-comic-ink mt-1">{{ config.speedLevel }}{{ $tr('级') }}</p>
          </div>
        </div>

        <!-- 速度调节与控制 -->
        <div class="flex flex-col sm:flex-row justify-center items-center gap-4 my-4">
          <div class="flex items-center gap-3 border-3 border-comic-ink p-2.5 rounded-xl bg-comic-paper shadow-comic-xs">
            <span class="text-xs font-black text-comic-ink">{{ $tr('速度等级:') }}</span>
            <button 
              @click="changeSpeedLevel(-1)"
              :disabled="config.speedLevel <= config.minSpeedLevel"
              class="comic-btn comic-btn-sm comic-btn-blue"
            >
              {{ $tr('慢') }}
            </button>
            <span class="text-base font-black text-comic-ink min-w-[30px] text-center">{{ config.speedLevel }}</span>
            <button 
              @click="changeSpeedLevel(1)"
              :disabled="config.speedLevel >= config.maxSpeedLevel"
              class="comic-btn comic-btn-sm comic-btn-red"
            >
              {{ $tr('快') }}
            </button>
          </div>
          
          <div class="flex gap-3">
            <button 
              v-if="!gameState.isPlaying && !gameState.gameOver"
              @click="startGame" 
              class="comic-btn comic-btn-yellow text-lg py-2.5 px-6 shadow-comic-md transform hover:scale-105"
            >
              ⚡ {{ $tr('开始游戏') }}
            </button>
            <button 
              v-if="gameState.isPlaying"
              @click="togglePause"
              class="comic-btn comic-btn-sm"
              :class="gameState.isPaused ? 'comic-btn-green' : 'comic-btn-yellow'"
            >
              {{ gameState.isPaused ? $tr('继续 (P)') : $tr('暂停 (P)') }}
            </button>
            <button 
              v-if="gameState.isPlaying || gameState.gameOver"
              @click="restartGame" 
              class="comic-btn comic-btn-sm comic-btn-red"
            >
              🔄 {{ $tr('重新开始') }}
            </button>
          </div>
        </div>

        <!-- 游戏棋盘区域 (粗黑描边 + 黑色游戏机屏幕) -->
        <div class="flex justify-center my-6">
          <div class="flex flex-col md:flex-row gap-6 items-center md:items-start">
            <!-- 核心游戏板 -->
            <div class="border-4 border-comic-ink rounded-2xl bg-comic-ink p-3 shadow-comic-lg">
              <div 
                class="relative bg-[#1a1c23] border-2 border-comic-ink/50 box-content overflow-hidden"
                :style="{
                  width: config.boardWidth * config.cellSize + 'px',
                  height: config.boardHeight * config.cellSize + 'px'
                }"
              >
                <!-- 网格线图案 -->
                <div class="absolute inset-0 comic-dots-pattern opacity-10 pointer-events-none"></div>

                <!-- 锁定落下的方块 -->
                <template v-for="(row, y) in board" :key="y">
                  <template v-for="(cell, x) in row" :key="`${x}-${y}`">
                    <div
                      v-if="cell === 1"
                      class="border border-comic-ink/40 absolute rounded-xs"
                      :style="{
                        width: config.cellSize + 'px',
                        height: config.cellSize + 'px',
                        backgroundColor: '#FFD700',
                        left: x * config.cellSize + 'px',
                        top: y * config.cellSize + 'px'
                      }"
                    ></div>
                  </template>
                </template>
                
                <!-- 当前正在下落的方块 -->
                <template v-if="currentPiece && gameState.isPlaying && !gameState.isPaused">
                  <template v-for="(row, y) in currentPiece.shape" :key="`piece-row-${y}`">
                    <template v-for="(cell, x) in row" :key="`piece-${x}-${y}`">
                      <div
                        v-if="cell"
                        class="border-2 border-comic-ink absolute rounded-xs shadow-comic-xs"
                        :style="{
                          width: config.cellSize + 'px',
                          height: config.cellSize + 'px',
                          backgroundColor: pieceColors[currentPiece.type as keyof typeof pieceColors],
                          left: (currentPiece.x + x) * config.cellSize + 'px',
                          top: (currentPiece.y + y) * config.cellSize + 'px'
                        }"
                      ></div>
                    </template>
                  </template>
                </template>
              </div>
            </div>

            <!-- 下一个方块预览窗口 -->
            <div class="border-4 border-comic-ink rounded-2xl bg-comic-paper p-4 shadow-comic-md text-center min-w-[140px]">
              <h3 class="text-sm font-black text-comic-ink mb-3 uppercase tracking-wider">{{ $tr('下一个') }}</h3>
              <div 
                class="border-3 border-comic-ink bg-[#1a1c23] p-3 rounded-xl flex items-center justify-center min-h-[100px]"
              >
                <div 
                  v-if="nextPiece"
                  class="grid gap-1"
                  :style="{
                    gridTemplateColumns: `repeat(${nextPiece.shape[0].length}, ${config.cellSize * 0.75}px)`
                  }"
                >
                  <template v-for="(row, y) in nextPiece.shape" :key="`next-row-${y}`">
                    <template v-for="(cell, x) in row" :key="`next-${x}-${y}`">
                      <div
                        class="rounded-xs border border-comic-ink/50"
                        :style="{
                          width: config.cellSize * 0.75 + 'px',
                          height: config.cellSize * 0.75 + 'px',
                          backgroundColor: cell ? pieceColors[nextPiece.type as keyof typeof pieceColors] : 'transparent'
                        }"
                      ></div>
                    </template>
                  </template>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 游戏结束结算 -->
        <div v-if="gameState.gameOver" class="comic-panel bg-comic-yellow/20 border-3 border-comic-ink p-6 text-center rounded-xl shadow-comic-md">
          <h3 class="text-2xl font-black text-comic-ink mb-2">🎉 {{ $tr('游戏结束！') }}</h3>
          <div class="flex justify-center gap-6 text-base font-black text-comic-ink my-3">
            <span>{{ $tr('最终得分:') }} <span class="text-comic-red text-xl">{{ gameState.score }}</span></span>
            <span>{{ $tr('消除行数:') }} <span class="text-comic-blue text-xl">{{ gameState.lines }}</span></span>
            <span>{{ $tr('达到等级:') }} <span class="text-comic-green text-xl">{{ gameState.level }}</span></span>
          </div>
        </div>

        <!-- 游戏说明 -->
        <div class="border-3 border-comic-ink rounded-xl p-5 bg-comic-paper shadow-comic-sm">
          <h3 class="text-base font-black text-comic-ink mb-3 flex items-center gap-2">
            <span>💥</span> {{ $tr('游戏说明') }}
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs md:text-sm font-bold text-comic-ink">
            <div class="bg-white p-3 border-2 border-comic-ink rounded-lg shadow-comic-xs">
              <p class="mb-1"><strong class="text-comic-blue">{{ $tr('游戏目标：') }}</strong>{{ $tr('消除完整的横行，获得高分') }}</p>
              <p class="mb-1"><strong class="text-comic-blue">{{ $tr('操作方式：') }}</strong>{{ $tr('方向键或WASD控制，空格键/W键旋转') }}</p>
              <p><strong class="text-comic-blue">{{ $tr('游戏控制：') }}</strong>{{ $tr('P键暂停/继续，可调节下落速度') }}</p>
            </div>
            <div class="bg-white p-3 border-2 border-comic-ink rounded-lg shadow-comic-xs">
              <p class="mb-1"><strong class="text-comic-green">{{ $tr('键盘操作：') }}</strong>{{ $tr('A/←左移，D/→右移，S/↓快降，W/↑/空格旋转') }}</p>
              <p class="mb-1"><strong class="text-comic-red">{{ $tr('得分规则：') }}</strong>{{ $tr('每消除一行+100分×当前等级') }}</p>
              <p><strong class="text-comic-red">{{ $tr('升级机制：') }}</strong>{{ $tr('每消除10行升一级，速度加快') }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 工具详情 -->
    <ToolDetail title="描述">
      <p class="comic-text font-bold leading-relaxed">
        经典俄罗斯方块游戏，考验你的空间几何思维与极限手速！控制 7 种不同形状的方块降落拼叠，连续消除满行冲刺高分！
      </p>
    </ToolDetail>
  </div>
</template>

<style scoped>
/* 游戏板样式 */
.game-board {
  position: relative;
  background: linear-gradient(135deg, #1f2937 0%, #374151 100%);
}

/* 方块动画 */
@keyframes pieceDrop {
  0% {
    transform: translateY(-10px);
    opacity: 0.8;
  }
  100% {
    transform: translateY(0);
    opacity: 1;
  }
}

.piece-drop {
  animation: pieceDrop 0.2s ease-out;
}

/* 消除行动画 */
@keyframes lineClear {
  0% {
    background-color: #fbbf24;
  }
  50% {
    background-color: #f59e0b;
  }
  100% {
    background-color: #1f2937;
  }
}

.line-clear {
  animation: lineClear 0.5s ease-in-out;
}
</style> 
