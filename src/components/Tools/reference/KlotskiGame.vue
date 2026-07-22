<script setup lang="ts">
import { reactive, ref, computed, onMounted, onUnmounted } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'

interface Piece {
  id: string
  name: string
  width: number
  height: number
  x: number
  y: number
  color: string
  icon: string
}

// 华容道 4x5 棋盘尺寸
const GRID_W = 4
const GRID_H = 5
const CELL_SIZE = window.innerWidth < 768 ? 64 : 80

const moves = ref(0)
const time = ref(0)
const isPlaying = ref(false)
const isWon = ref(false)
let timer: ReturnType<typeof setInterval> | null = null

// “横刀立马” 经典开局布局
const initialPieces: Piece[] = [
  { id: 'caocao', name: '曹操', width: 2, height: 2, x: 1, y: 0, color: 'bg-comic-red text-white', icon: '👑' },
  { id: 'zhangfei', name: '张飞', width: 1, height: 2, x: 0, y: 0, color: 'bg-comic-blue text-white', icon: '⚔️' },
  { id: 'machao', name: '马超', width: 1, height: 2, x: 3, y: 0, color: 'bg-comic-blue text-white', icon: '🏹' },
  { id: 'huangzhong', name: '黄忠', width: 1, height: 2, x: 0, y: 2, color: 'bg-comic-blue text-white', icon: '🏹' },
  { id: 'zhaoyun', name: '赵云', width: 1, height: 2, x: 3, y: 2, color: 'bg-comic-blue text-white', icon: '⚔️' },
  { id: 'guanyu', name: '关羽', width: 2, height: 1, x: 1, y: 2, color: 'bg-comic-green text-white', icon: '🗡️' },
  { id: 'soldier1', name: '卒', width: 1, height: 1, x: 1, y: 3, color: 'bg-comic-yellow text-comic-ink', icon: '🛡️' },
  { id: 'soldier2', name: '卒', width: 1, height: 1, x: 2, y: 3, color: 'bg-comic-yellow text-comic-ink', icon: '🛡️' },
  { id: 'soldier3', name: '卒', width: 1, height: 1, x: 0, y: 4, color: 'bg-comic-yellow text-comic-ink', icon: '🛡️' },
  { id: 'soldier4', name: '卒', width: 1, height: 1, x: 3, y: 4, color: 'bg-comic-yellow text-comic-ink', icon: '🛡️' },
]

const pieces = ref<Piece[]>([])
const selectedPieceId = ref<string | null>(null)

// 深度克隆初始化
const resetGame = () => {
  pieces.value = JSON.parse(JSON.stringify(initialPieces))
  moves.value = 0
  time.value = 0
  isWon.value = false
  isPlaying.value = true
  selectedPieceId.value = null

  if (timer) clearInterval(timer)
  timer = setInterval(() => {
    if (isPlaying.value && !isWon.value) {
      time.value++
    }
  }, 1000)
}

// 检查某个 (x, y) 坐标是否被棋子占据（可选排除当前棋子）
const isOccupied = (x: number, y: number, excludeId?: string) => {
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H) return true
  return pieces.value.some(p => {
    if (excludeId && p.id === excludeId) return false
    return x >= p.x && x < p.x + p.width && y >= p.y && y < p.y + p.height
  })
}

// 尝试向某个方向 (dx, dy) 移动指定棋子
const movePiece = (piece: Piece, dx: number, dy: number) => {
  if (isWon.value) return false

  const newX = piece.x + dx
  const newY = piece.y + dy

  // 边界判断
  if (newX < 0 || newX + piece.width > GRID_W || newY < 0 || newY + piece.height > GRID_H) {
    return false
  }

  // 碰撞判断：检查目标覆盖的所有单元格
  for (let r = 0; r < piece.height; r++) {
    for (let c = 0; c < piece.width; c++) {
      const targetX = newX + c
      const targetY = newY + r
      if (isOccupied(targetX, targetY, piece.id)) {
        return false
      }
    }
  }

  // 执行移动
  piece.x = newX
  piece.y = newY
  moves.value++

  // 判断曹操逃出华容道胜出条件：曹操 (2x2) 移到 (1, 3) 底部出口
  if (piece.id === 'caocao' && piece.x === 1 && piece.y === 3) {
    isWon.value = true
    if (timer) clearInterval(timer)
  }

  return true
}

// 点击棋子时自动尝试可行移动方向
const handlePieceClick = (piece: Piece) => {
  selectedPieceId.value = piece.id
  // 顺时针测试 4 个方向 (上, 右, 下, 左)
  const directions = [
    { dx: 0, dy: -1 },
    { dx: 1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 }
  ]

  for (const d of directions) {
    if (movePiece(piece, d.dx, d.dy)) {
      break
    }
  }
}

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

onMounted(() => {
  resetGame()
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="三国华容道" icon="🏰" badge="游戏" category="娱乐游戏" />

    <div class="comic-panel p-5 md:p-8 bg-white">
      <div class="max-w-3xl mx-auto space-y-6">
        <!-- 统计指标卡片 -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          <div class="comic-stat-box bg-comic-yellow border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-comic-ink">{{ $tr('步数') }}</h3>
            <p class="text-2xl font-black text-comic-ink mt-1">{{ moves }}</p>
          </div>
          <div class="comic-stat-box bg-comic-red border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-white filter drop-shadow-[1px_1px_0px_#000]">{{ $tr('用时') }}</h3>
            <p class="text-2xl font-black text-white filter drop-shadow-[1.5px_1.5px_0px_#000] mt-1">{{ formatTime(time) }}</p>
          </div>
          <div class="comic-stat-box bg-comic-green border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-white filter drop-shadow-[1px_1px_0px_#000]">{{ $tr('布局关卡') }}</h3>
            <p class="text-xl font-black text-white filter drop-shadow-[1.5px_1.5px_0px_#000] mt-1">横刀立马</p>
          </div>
          <div class="comic-stat-box bg-comic-paper border-3 border-comic-ink rounded-xl p-3 text-center shadow-comic-sm">
            <h3 class="text-xs font-black uppercase text-comic-ink">{{ $tr('目标出口') }}</h3>
            <p class="text-xl font-black text-comic-ink mt-1">底部中央</p>
          </div>
        </div>

        <!-- 按钮区域 -->
        <div class="flex justify-center gap-4 my-4">
          <button 
            @click="resetGame" 
            class="comic-btn comic-btn-yellow text-base py-2.5 px-6 shadow-comic-md transform hover:scale-105"
          >
            🔄 {{ $tr('重新开始') }}
          </button>
        </div>

        <!-- 三国华容道 4x5 复古棋盘 -->
        <div class="flex justify-center my-6">
          <div 
            class="relative bg-[#2d1b00] border-4 border-comic-ink p-4 rounded-2xl shadow-comic-lg select-none"
            :style="{
              width: GRID_W * CELL_SIZE + 32 + 'px',
              height: GRID_H * CELL_SIZE + 32 + 'px'
            }"
          >
            <!-- 棋盘背景网点与边框路线 -->
            <div class="absolute inset-4 bg-[#4a2e00] border-2 border-comic-ink/60 rounded-xl overflow-hidden">
              <div class="absolute inset-0 comic-dots-pattern opacity-15"></div>
              <!-- 底部出口突出标记 -->
              <div 
                class="absolute bottom-0 left-[25%] right-[25%] h-3 bg-comic-red border-t-2 border-comic-ink text-[10px] font-black text-white text-center flex items-center justify-center tracking-widest uppercase"
              >
                EXIT 出口
              </div>
            </div>

            <!-- 棋子列表 -->
            <div 
              v-for="piece in pieces" 
              :key="piece.id"
              @click="handlePieceClick(piece)"
              class="absolute border-3 border-comic-ink rounded-xl shadow-comic-sm cursor-pointer transition-all duration-200 flex flex-col items-center justify-center font-black select-none transform hover:scale-[1.02]"
              :class="[
                piece.color,
                selectedPieceId === piece.id ? 'ring-4 ring-comic-yellow z-20' : 'z-10'
              ]"
              :style="{
                left: piece.x * CELL_SIZE + 16 + 'px',
                top: piece.y * CELL_SIZE + 16 + 'px',
                width: piece.width * CELL_SIZE - 6 + 'px',
                height: piece.height * CELL_SIZE - 6 + 'px'
              }"
            >
              <span class="text-2xl md:text-3xl filter drop-shadow-[1.5px_1.5px_0px_#000]">{{ piece.icon }}</span>
              <span class="text-sm md:text-base tracking-widest mt-0.5 filter drop-shadow-[1px_1px_0px_#000]">{{ piece.name }}</span>
            </div>
          </div>
        </div>

        <!-- 胜利弹窗勋章 -->
        <div v-if="isWon" class="comic-panel bg-comic-yellow/30 border-4 border-comic-ink p-6 text-center rounded-xl shadow-comic-lg animate-bounce">
          <h3 class="text-3xl font-black text-comic-ink mb-2">🏆 曹操成功逃出华容道！</h3>
          <p class="text-lg font-black text-comic-ink my-2">
            总用步数: <span class="text-comic-red text-2xl">{{ moves }}</span> 步 | 用时: <span class="text-comic-blue text-2xl">{{ formatTime(time) }}</span>
          </p>
          <button @click="resetGame" class="comic-btn comic-btn-green mt-3">再挑战一次</button>
        </div>

        <!-- 游戏说明 -->
        <div class="border-3 border-comic-ink rounded-xl p-5 bg-comic-paper shadow-comic-sm">
          <h3 class="text-base font-black text-comic-ink mb-3 flex items-center gap-2">
            <span>💥</span> 三国华容道游戏规则
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs md:text-sm font-bold text-comic-ink">
            <div class="bg-white p-3 border-2 border-comic-ink rounded-lg shadow-comic-xs">
              <p class="mb-1"><strong class="text-comic-red">终极目标：</strong>移动棋子，协助 2x2 的【曹操】方块从顶部逃到底部中央出口。</p>
              <p><strong class="text-comic-blue">点击移动：</strong>直接点击想要移动的棋子，系统将自动向相邻可用的空位滑动。</p>
            </div>
            <div class="bg-white p-3 border-2 border-comic-ink rounded-lg shadow-comic-xs">
              <p class="mb-1"><strong class="text-comic-green">关卡布局：</strong>本局为经典【横刀立马】布局，关羽横挡要道，五虎将与四蜀兵布防。</p>
              <p><strong class="text-comic-yellow">挑战解法：</strong>理论最优解只需 81 步即可护送曹操破局逃脱！</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 工具详情 -->
    <ToolDetail title="描述">
      <p class="comic-text font-bold leading-relaxed">
        中国古代经典传统滑块智力游戏“三国华容道”！通过巧妙平移曹操、关羽、五虎将及蜀兵棋子，突破重重阻碍护送曹操从华容道出口逃生！
      </p>
    </ToolDetail>
  </div>
</template>
