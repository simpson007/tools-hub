<script setup lang="ts">
import { reactive, ref, onMounted, onUnmounted, computed } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'

const info = reactive({
  title: "打地鼠",
})

// 游戏状态
const gameState = reactive({
  isPlaying: false,
  score: 0,
  highScore: 0,
  time: 30, // 30秒游戏时间
  gameOver: false,
  hits: 0,
  misses: 0,
  countdown: 0, // 倒计时
  isCountdown: false, // 是否在倒计时
  moleCount: 0, // 地鼠出现次数
})

// 游戏配置
const config = reactive({
  gridSize: window.innerWidth < 768 ? 3 : 4, // 移动端3x3，桌面端4x4
  cellSize: window.innerWidth < 768 ? 84 : 104,
  moleShowTime: window.innerWidth < 768 ? 800 : 600,
  moleHideTime: 400,
  gameDuration: 30000,
  baseInterval: window.innerWidth < 768 ? 1500 : 1200,
  minInterval: 300,
})

// 地鼠洞状态
const holes = ref<Array<{ id: number; hasMole: boolean; isHit: boolean }>>([])
let gameTimer: ReturnType<typeof setInterval> | null = null
let moleTimer: ReturnType<typeof setTimeout> | null = null

// 初始化地鼠洞
const initHoles = () => {
  const totalHoles = config.gridSize * config.gridSize
  holes.value = Array.from({ length: totalHoles }, (_, i) => ({
    id: i,
    hasMole: false,
    isHit: false
  }))
}

// 随机显示地鼠
const showRandomMole = () => {
  if (!gameState.isPlaying) return
  
  holes.value.forEach(hole => {
    hole.hasMole = false
    hole.isHit = false
  })
  
  const randomIndex = Math.floor(Math.random() * holes.value.length)
  holes.value[randomIndex].hasMole = true
  
  const timeProgress = (30 - gameState.time) / 30
  const scoreProgress = Math.min(gameState.score / 200, 1)
  const progress = Math.max(timeProgress, scoreProgress)
  
  let baseShowTime = config.moleShowTime
  if (gameState.moleCount < 3) {
    baseShowTime = config.moleShowTime * 2
  }
  
  const minShowTime = 300
  const dynamicShowTime = baseShowTime - (baseShowTime - minShowTime) * progress
  
  setTimeout(() => {
    if (holes.value[randomIndex]?.hasMole && !holes.value[randomIndex]?.isHit) {
      gameState.misses++
    }
  }, dynamicShowTime)
  
  gameState.moleCount++
}

// 打地鼠
const whackMole = (holeId: number) => {
  if (!gameState.isPlaying) return
  
  const hole = holes.value.find(h => h.id === holeId)
  if (hole && hole.hasMole && !hole.isHit) {
    hole.isHit = true
    hole.hasMole = false
    gameState.hits++
    gameState.score += 10
  }
}

// 开始游戏
const startGame = () => {
  gameState.isPlaying = false
  gameState.gameOver = false
  gameState.score = 0
  gameState.time = 30
  gameState.hits = 0
  gameState.misses = 0
  gameState.moleCount = 0
  gameState.isCountdown = true
  gameState.countdown = 3
  
  initHoles()
  
  const countdownTimer = setInterval(() => {
    gameState.countdown--
    
    if (gameState.countdown <= 0) {
      clearInterval(countdownTimer)
      gameState.isCountdown = false
      gameState.isPlaying = true
      
      gameTimer = setInterval(() => {
        if (gameState.isPlaying) {
          gameState.time--
          if (gameState.time <= 0) {
            gameOver()
          }
        }
      }, 1000)
      
      startMoleLoop()
    }
  }, 1000)
}

// 地鼠出现循环
const startMoleLoop = () => {
  const showMole = () => {
    if (gameState.isPlaying) {
      showRandomMole()
      
      const timeProgress = (30 - gameState.time) / 30
      const scoreProgress = Math.min(gameState.score / 200, 1)
      const progress = Math.max(timeProgress, scoreProgress)
      
      let baseInterval = config.baseInterval
      if (gameState.moleCount < 3) {
        baseInterval = config.baseInterval * 1.5
      }
      
      const dynamicInterval = baseInterval - (baseInterval - config.minInterval) * progress
      const randomFactor = 0.7 + Math.random() * 0.6
      const nextInterval = Math.max(config.minInterval, dynamicInterval * randomFactor)
      
      moleTimer = setTimeout(showMole, nextInterval)
    }
  }
  
  showMole()
}

// 游戏结束
const gameOver = () => {
  gameState.isPlaying = false
  gameState.gameOver = true
  
  if (gameTimer) {
    clearInterval(gameTimer)
    gameTimer = null
  }
  if (moleTimer) {
    clearTimeout(moleTimer)
    moleTimer = null
  }
  
  if (gameState.score > gameState.highScore) {
    gameState.highScore = gameState.score
    localStorage.setItem('whackAMoleHighScore', gameState.highScore.toString())
  }
}

// 重新开始
const restartGame = () => {
  if (gameTimer) clearInterval(gameTimer)
  if (moleTimer) clearTimeout(moleTimer)
  startGame()
}

const formatTime = (seconds: number) => {
  return `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`
}

const accuracy = computed(() => {
  const total = gameState.hits + gameState.misses
  return total > 0 ? Math.round((gameState.hits / total) * 100) : 0
})

onMounted(() => {
  const savedHighScore = localStorage.getItem('whackAMoleHighScore')
  if (savedHighScore) {
    gameState.highScore = parseInt(savedHighScore)
  }
  initHoles()
})

onUnmounted(() => {
  if (gameTimer) clearInterval(gameTimer)
  if (moleTimer) clearTimeout(moleTimer)
})
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader :title="info.title" icon="🔨" badge="游戏" category="娱乐游戏" />

    <div class="comic-panel p-5 md:p-8 bg-white">
      <div class="max-w-4xl mx-auto space-y-6">
        <!-- 漫画风格高对比度统计指标 -->
        <div class="grid grid-cols-2 md:grid-cols-6 gap-3 md:gap-4">
          <div class="comic-stat-box bg-comic-yellow border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase tracking-wider text-comic-ink">{{ $tr('得分') }}</h3>
            <p class="text-2xl font-black text-comic-ink mt-1">{{ gameState.score }}</p>
          </div>
          <div class="comic-stat-box bg-comic-green border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase tracking-wider text-white filter drop-shadow-[1px_1px_0px_#000]">{{ $tr('最高分') }}</h3>
            <p class="text-2xl font-black text-white filter drop-shadow-[1.5px_1.5px_0px_#000] mt-1">{{ gameState.highScore }}</p>
          </div>
          <div class="comic-stat-box bg-comic-red border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase tracking-wider text-white filter drop-shadow-[1px_1px_0px_#000]">{{ $tr('时间') }}</h3>
            <p class="text-2xl font-black text-white filter drop-shadow-[1.5px_1.5px_0px_#000] mt-1">{{ formatTime(gameState.time) }}</p>
          </div>
          <div class="comic-stat-box bg-comic-blue border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase tracking-wider text-white filter drop-shadow-[1px_1px_0px_#000]">{{ $tr('命中') }}</h3>
            <p class="text-2xl font-black text-white filter drop-shadow-[1.5px_1.5px_0px_#000] mt-1">{{ gameState.hits }}</p>
          </div>
          <div class="comic-stat-box bg-comic-yellow border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase tracking-wider text-comic-ink">{{ $tr('命中率') }}</h3>
            <p class="text-2xl font-black text-comic-ink mt-1">{{ accuracy }}%</p>
          </div>
          <div class="comic-stat-box bg-comic-paper border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase tracking-wider text-comic-ink">{{ $tr('游戏板') }}</h3>
            <p class="text-2xl font-black text-comic-ink mt-1">{{ config.gridSize }}×{{ config.gridSize }}</p>
          </div>
        </div>

        <!-- 漫画按钮控制区域 -->
        <div class="flex justify-center my-4">
          <button 
            v-if="!gameState.isPlaying && !gameState.gameOver && !gameState.isCountdown"
            @click="startGame" 
            class="comic-btn comic-btn-yellow text-lg py-3 px-8 shadow-comic-md transform hover:scale-105"
          >
            ⚡ {{ $tr('开始游戏') }}
          </button>
          <button 
            v-if="gameState.gameOver"
            @click="restartGame" 
            class="comic-btn comic-btn-green text-lg py-3 px-8 shadow-comic-md transform hover:scale-105"
          >
            🔄 {{ $tr('重新开始') }}
          </button>
        </div>

        <!-- 漫画风格草坪打地鼠网格区域 -->
        <div class="flex justify-center relative my-6">
          <!-- 3D 倒计时遮罩 -->
          <div
            v-if="gameState.isCountdown"
            class="absolute inset-0 flex items-center justify-center z-20 bg-comic-ink/40 backdrop-blur-xs rounded-2xl"
          >
            <div class="bg-comic-yellow border-4 border-comic-ink rounded-2xl p-8 shadow-comic-lg text-center transform -rotate-3 animate-bounce">
              <div class="text-6xl md:text-7xl font-black text-comic-ink filter drop-shadow-[3px_3px_0px_#FFF]">{{ gameState.countdown }}</div>
              <div class="text-lg font-black text-comic-ink uppercase tracking-widest mt-2">READY... GO!</div>
            </div>
          </div>
          
          <!-- 草坪风格网格面板 -->
          <div 
            class="bg-[#8bc34a] border-4 border-comic-ink p-6 rounded-2xl shadow-comic-lg relative overflow-hidden"
            :class="{ 'opacity-40': gameState.isCountdown }"
            :style="{
              display: 'grid',
              gridTemplateColumns: `repeat(${config.gridSize}, ${config.cellSize}px)`,
              gap: '14px'
            }"
          >
            <!-- 背景草地网点 -->
            <div class="absolute inset-0 comic-dots-pattern opacity-20 pointer-events-none"></div>

            <div
              v-for="hole in holes"
              :key="hole.id"
              class="relative cursor-pointer select-none transform hover:scale-105 transition-transform"
              :class="{ 'cursor-not-allowed': gameState.isCountdown }"
              @click="gameState.isCountdown ? null : whackMole(hole.id)"
              :style="{
                width: config.cellSize + 'px',
                height: config.cellSize + 'px'
              }"
            >
              <!-- 地鼠洞 (黑色深坑) -->
              <div class="absolute inset-0 bg-[#3e2723] rounded-full border-4 border-comic-ink shadow-[inset_0_6px_12px_rgba(0,0,0,0.8)]"></div>
              
              <!-- 地鼠主体 -->
              <div
                v-if="hole.hasMole && !gameState.isCountdown"
                class="absolute inset-0 flex items-center justify-center transition-all"
              >
                <div class="relative w-full h-full flex items-center justify-center text-4xl md:text-5xl select-none animate-bounce">
                  🐹
                </div>
              </div>

              <!-- 击中效果 (暴击音效字与星号) -->
              <div
                v-if="hole.isHit && !gameState.isCountdown"
                class="absolute inset-0 flex flex-col items-center justify-center z-10 select-none animate-ping"
              >
                <span class="text-3xl md:text-4xl filter drop-shadow-[2px_2px_0px_#000]">💥</span>
                <span class="text-xs font-black text-comic-yellow filter drop-shadow-[1.5px_1.5px_0px_#000] -mt-2">+10</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 游戏结束漫画勋章结算提示 -->
        <div v-if="gameState.gameOver" class="comic-panel bg-comic-yellow/20 border-3 border-comic-ink p-6 text-center rounded-xl shadow-comic-md transform -rotate-1">
          <h3 class="text-2xl font-black text-comic-ink mb-2">🎉 {{ $tr('游戏结束！') }}</h3>
          <div class="flex flex-wrap justify-center gap-6 text-base font-black text-comic-ink my-3">
            <span>{{ $tr('最终得分:') }} <span class="text-comic-red text-xl">{{ gameState.score }}</span></span>
            <span>{{ $tr('命中次数:') }} <span class="text-comic-blue text-xl">{{ gameState.hits }}</span></span>
            <span>{{ $tr('命中率:') }} <span class="text-comic-green text-xl">{{ accuracy }}%</span></span>
          </div>
          <p v-if="gameState.score > gameState.highScore" class="text-comic-red font-black text-lg mt-2 tracking-wide animate-pulse">
            👑 {{ $tr('新纪录！恭喜你创造了新的最高分！') }}
          </p>
        </div>

        <!-- 漫画风游戏说明面板 -->
        <div class="border-3 border-comic-ink rounded-xl p-5 bg-comic-paper shadow-comic-sm">
          <h3 class="text-base font-black text-comic-ink mb-3 flex items-center gap-2">
            <span>💥</span> {{ $tr('游戏说明') }}
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs md:text-sm font-bold text-comic-ink">
            <div class="bg-white p-3 border-2 border-comic-ink rounded-lg shadow-comic-xs">
              <p class="mb-1"><strong class="text-comic-blue">{{ $tr('游戏目标：') }}</strong>{{ $tr('在30秒内击中尽可能多的地鼠') }}</p>
              <p><strong class="text-comic-blue">{{ $tr('操作方式：') }}</strong>{{ $tr('点击出现的地鼠进行击中') }}</p>
            </div>
            <div class="bg-white p-3 border-2 border-comic-ink rounded-lg shadow-comic-xs">
              <p class="mb-1"><strong class="text-comic-green">{{ $tr('得分规则：') }}</strong>{{ $tr('每击中一个地鼠+10分') }}</p>
              <p><strong class="text-comic-red">{{ $tr('挑战：') }}</strong>{{ $tr('提高命中率，获得更高分数') }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 工具详情 -->
    <ToolDetail title="描述">
      <p class="comic-text font-bold leading-relaxed">
        经典打地鼠游戏，考验你的反应速度与手眼协调能力！随机冒出的萌鼠，30秒极限反应挑战，争夺最高得分记录！
      </p>
    </ToolDetail>
  </div>
</template>

<style scoped>
/* 地鼠动画 */
@keyframes molePop {
  0% {
    transform: translateY(100%);
    opacity: 0;
  }
  50% {
    transform: translateY(0);
    opacity: 1;
  }
  100% {
    transform: translateY(0);
    opacity: 1;
  }
}

.mole-pop {
  animation: molePop 0.3s ease-out;
}

/* 击中效果动画 */
@keyframes hitEffect {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.8;
  }
  100% {
    transform: scale(1);
    opacity: 0;
  }
}

.hit-effect {
  animation: hitEffect 0.5s ease-in-out;
}

/* 地鼠洞悬停效果 */
.hole-hover:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}
</style> 
