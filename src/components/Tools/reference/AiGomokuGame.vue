<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { translateLiteral } from '../../../i18n/literals'

/* ========== 基本配置 ========== */
const info = reactive({ title: "AI五子棋" })
const { locale } = useI18n()

const boardSize = 15
const cellSize = 40
const boardPadding = 20

const boardStyle = {
  width: `${boardSize * cellSize + boardPadding * 2}px`,
  height: `${boardSize * cellSize + boardPadding * 2}px`
}

/* ========== 游戏状态 ========== */
const gameState = reactive({
  board: Array(boardSize).fill(null).map(() => Array(boardSize).fill(0)), // 0:空,1:黑,2:白
  currentPlayer: 1,
  gameOver: false,
  winner: 0
})

// 单独管理 aiThinking，避免命名冲突/Proxy 问题
const aiThinking = ref(false)

/* ========== AI 参数（可调） ========== */
const AI = {
  me: 2,
  maxDepth: 6,
  timeLimitPerMove: 600,
  searchRadius: 2
}

/* ========== Zobrist 哈希（置换表支持） ========== */
const zobristTable = (() => {
  const rand32 = () => (Math.floor(Math.random() * 0x100000000) >>> 0)
  const table: number[][][] = []
  for (let r = 0; r < boardSize; r++) {
    table[r] = []
    for (let c = 0; c < boardSize; c++) {
      table[r][c] = [rand32(), rand32()]
    }
  }
  return table
})()

const zobristHash = (board: number[][]) => {
  let h = 0 >>> 0
  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      const v = board[r][c]
      if (v === 1) h = (h ^ (zobristTable[r][c][0] >>> 0)) >>> 0
      else if (v === 2) h = (h ^ (zobristTable[r][c][1] >>> 0)) >>> 0
    }
  }
  return h >>> 0
}

type TTEntry = { depth: number, value: number }
const transposition = new Map<number, TTEntry>()

/* ========== 候选生成 ========== */
const inBounds = (r: number, c: number) => r >= 0 && r < boardSize && c >= 0 && c < boardSize

const generateCandidates = (board: number[][], radius = AI.searchRadius) => {
  const hasNeighbor = Array(boardSize).fill(null).map(() => Array(boardSize).fill(false))
  let hasAnyPiece = false
  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      if (board[r][c] !== 0) {
        hasAnyPiece = true
        for (let dr = -radius; dr <= radius; dr++) {
          for (let dc = -radius; dc <= radius; dc++) {
            const nr = r + dr, nc = c + dc
            if (inBounds(nr, nc) && board[nr][nc] === 0) hasNeighbor[nr][nc] = true
          }
        }
      }
    }
  }

  const cand: { row: number, col: number }[] = []
  if (!hasAnyPiece) {
    const mid = Math.floor(boardSize / 2)
    cand.push({ row: mid, col: mid })
    return cand
  }

  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      if (board[r][c] === 0 && hasNeighbor[r][c]) cand.push({ row: r, col: c })
    }
  }

  return cand
}

/* ========== 评估函数 ========== */
const directions = [[1,0],[0,1],[1,1],[1,-1]]

const patternScore = (consec: number, openEnds: number) => {
  if (consec >= 5) return 100000000
  if (consec === 4 && openEnds === 2) return 10000000
  if (consec === 4 && openEnds === 1) return 1000000
  if (consec === 3 && openEnds === 2) return 100000
  if (consec === 3 && openEnds === 1) return 10000
  if (consec === 2 && openEnds === 2) return 1000
  if (consec === 2 && openEnds === 1) return 100
  return consec * 10
}

const evaluateForPlayer = (board: number[][], player: number): number => {
  let score = 0
  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      if (board[r][c] !== player) continue
      for (const [dr, dc] of directions) {
        let consec = 1
        let openEnds = 0
        // forward
        for (let i = 1; i < 5; i++) {
          const nr = r + dr * i, nc = c + dc * i
          if (!inBounds(nr, nc)) break
          if (board[nr][nc] === player) consec++
          else { if (board[nr][nc] === 0) openEnds++; break }
        }
        // backward
        for (let i = 1; i < 5; i++) {
          const nr = r - dr * i, nc = c - dc * i
          if (!inBounds(nr, nc)) break
          if (board[nr][nc] === player) consec++
          else { if (board[nr][nc] === 0) openEnds++; break }
        }
        score += patternScore(consec, openEnds)
      }
    }
  }
  return score
}

const centerControl = (board: number[][]) => {
  const center = (boardSize - 1) / 2
  let s = 0
  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      if (board[r][c] !== 0) {
        const dist = Math.abs(r - center) + Math.abs(c - center)
        s -= dist
      }
    }
  }
  return s
}

const evaluateBoard = (board: number[][], me: number): number => {
  const opp = me === 1 ? 2 : 1
  const myScore = evaluateForPlayer(board, me)
  const oppScore = evaluateForPlayer(board, opp)
  return myScore - oppScore * 1.1 + centerControl(board) * 20
}

/* ========== 快速检测 ========== */
const checkWinStatic = (board: number[][], row: number, col: number, player: number) => {
  for (const [dr, dc] of directions) {
    let count = 1
    for (let i = 1; i < 5; i++) {
      const nr = row + dr * i, nc = col + dc * i
      if (!inBounds(nr, nc) || board[nr][nc] !== player) break
      count++
    }
    for (let i = 1; i < 5; i++) {
      const nr = row - dr * i, nc = col - dc * i
      if (!inBounds(nr, nc) || board[nr][nc] !== player) break
      count++
    }
    if (count >= 5) return true
  }
  return false
}

const findImmediateWin = (board: number[][], player: number) => {
  const cands = generateCandidates(board)
  for (const mv of cands) {
    board[mv.row][mv.col] = player
    const win = checkWinStatic(board, mv.row, mv.col, player)
    board[mv.row][mv.col] = 0
    if (win) return mv
  }
  return null
}

/* ========== Negamax + Alpha-Beta ========== */
type BestMove = { row: number, col: number } | null

const negamax = (board: number[][], depth: number, alpha: number, beta: number, color: number, me: number, startTime: number, timeLimit: number): { value: number, move: BestMove, aborted?: boolean } => {
  if (performance.now() - startTime > timeLimit) return { value: 0, move: null, aborted: true }
  const hash = zobristHash(board)
  const tt = transposition.get(hash)
  if (tt && tt.depth >= depth) return { value: tt.value, move: null }

  const immediateWin = findImmediateWin(board, me * color)
  if (immediateWin) {
    const winVal = 100000000 + depth
    return { value: winVal, move: immediateWin }
  }
  if (depth === 0) {
    const evalv = color * evaluateBoard(board, me)
    return { value: evalv, move: null }
  }

  let bestValue = -Infinity
  let bestMove: BestMove = null

  const cands = generateCandidates(board)
  const scored = cands.map(mv => {
    board[mv.row][mv.col] = me * color
    const v = evaluateBoard(board, me)
    board[mv.row][mv.col] = 0
    return { mv, v }
  }).sort((a,b) => b.v - a.v).map(x => x.mv)

  for (const mv of scored) {
    board[mv.row][mv.col] = me * color
    const rec = negamax(board, depth - 1, -beta, -alpha, -color, me, startTime, timeLimit)
    board[mv.row][mv.col] = 0

    if (rec.aborted) return { value: 0, move: null, aborted: true }
    const val = -rec.value
    if (val > bestValue) { bestValue = val; bestMove = mv }
    alpha = Math.max(alpha, val)
    if (alpha >= beta) break
  }

  transposition.set(hash, { depth, value: bestValue })
  return { value: bestValue, move: bestMove }
}

const computeBestMove = async (board: number[][], me: number, maxDepth: number, timeLimitMs: number) => {
  const start = performance.now()
  transposition.clear()
  let bestMove: BestMove = null
  let bestVal = -Infinity
  for (let depth = 1; depth <= maxDepth; depth++) {
    const remain = timeLimitMs - (performance.now() - start)
    if (remain <= 10) break
    const res = negamax(board, depth, -Infinity, Infinity, 1, me, start, timeLimitMs)
    if (res.aborted) break
    if (res.move) { bestMove = res.move; bestVal = res.value }
    if (bestVal > 50000000) break
    await new Promise(r => setTimeout(r, 0))
  }
  return bestMove
}

/* ========== 集成到游戏流程 ========== */
const applyAIMove = (row: number, col: number) => {
  gameState.board[row][col] = AI.me
  if (checkWin(row, col, AI.me)) {
    gameState.gameOver = true
    gameState.winner = AI.me
  } else if (checkDraw()) {
    gameState.gameOver = true
    gameState.winner = 0
  } else {
    gameState.currentPlayer = 1
  }
  aiThinking.value = false
}

const makeMove = (row: number, col: number) => {
  // debug 打印，帮助确认类型和值
  // 你可以在控制台看到类型和值变化
  // console.log('before move aiThinking type:', typeof aiThinking.value, aiThinking.value)

  if (gameState.gameOver || gameState.board[row][col] !== 0 || aiThinking.value) return

  // 玩家落子
  gameState.board[row][col] = gameState.currentPlayer

  // 检查获胜/平局
  if (checkWin(row, col, gameState.currentPlayer)) {
    gameState.gameOver = true
    gameState.winner = gameState.currentPlayer
    return
  }
  if (checkDraw()) {
    gameState.gameOver = true
    gameState.winner = 0
    return
  }

  // 切换到 AI
  gameState.currentPlayer = AI.me
  aiThinking.value = false;

  (async () => {
    const cloned = gameState.board.map(r => r.slice())
    const myWin = findImmediateWin(cloned, AI.me)
    if (myWin) { applyAIMove(myWin.row, myWin.col); return }
    const block = findImmediateWin(cloned, 1)
    if (block) { applyAIMove(block.row, block.col); return }

    const best = await computeBestMove(cloned, AI.me, AI.maxDepth, AI.timeLimitPerMove)
    if (best) applyAIMove(best.row, best.col)
    else {
      const cands = generateCandidates(cloned)
      if (cands.length > 0) {
        const mv = cands[Math.floor(Math.random() * cands.length)]
        applyAIMove(mv.row, mv.col)
      } else {
        aiThinking.value = false
        gameState.currentPlayer = 1
      }
    }
  })()
}

/* ========== 你的原有辅助函数 ========== */
const checkWin = (row: number, col: number, player: number): boolean => {
  for (const [dr, dc] of directions) {
    let count = 1
    for (let i = 1; i < 5; i++) {
      const newRow = row + dr * i
      const newCol = col + dc * i
      if (newRow < 0 || newRow >= boardSize || newCol < 0 || newCol >= boardSize ||
          gameState.board[newRow][newCol] !== player) break
      count++
    }
    for (let i = 1; i < 5; i++) {
      const newRow = row - dr * i
      const newCol = col - dc * i
      if (newRow < 0 || newRow >= boardSize || newCol < 0 || newCol >= boardSize ||
          gameState.board[newRow][newCol] !== player) break
      count++
    }
    if (count >= 5) return true
  }
  return false
}

const checkDraw = (): boolean => gameState.board.every(row => row.every(cell => cell !== 0))

const resetGame = () => {
  gameState.board = Array(boardSize).fill(null).map(() => Array(boardSize).fill(0))
  gameState.currentPlayer = 1
  gameState.gameOver = false
  gameState.winner = 0
  aiThinking.value = false
}

/* ========== UI 辅助 ========== */
const getCellClass = (row: number, col: number) => {
  const cell = gameState.board[row][col]
  if (cell === 0) return 'empty'
  if (cell === 1) return 'black'
  if (cell === 2) return 'white'
  return ''
}

const getStatusText = () => {
  if (gameState.gameOver) {
    if (gameState.winner === 0) return translateLiteral('游戏结束，平局！')
    if (gameState.winner === 1) return translateLiteral('恭喜！你赢了！')
    if (gameState.winner === 2) return translateLiteral('AI赢了！再试一次吧！')
  }
  if (aiThinking.value) return translateLiteral('AI正在思考...')
  if (gameState.currentPlayer === 1) return translateLiteral('轮到你了（黑子）')
  return translateLiteral('轮到AI（白子）')
}
</script>



<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader :title="info.title" icon="⚪" badge="游戏" category="娱乐游戏" />

    <div class="comic-panel p-5 md:p-8 bg-white flex flex-col items-center">
      <!-- 游戏状态提示与控制 -->
      <div class="mb-5 text-center space-y-3">
        <div class="text-xl font-black text-comic-ink filter drop-shadow-[1px_1px_0px_#fff]">
          {{ getStatusText() }}
        </div>
        <button 
          @click="resetGame" 
          class="comic-btn comic-btn-yellow text-base py-2.5 px-6 shadow-comic-md transform hover:scale-105"
        >
          🔄 {{ $tr('重新开始') }}
        </button>
      </div>

      <!-- 漫画风格木质棋盘容器 -->
      <div 
        class="relative bg-[#e6b366] border-4 border-comic-ink p-5 rounded-2xl shadow-comic-lg select-none"
        :style="boardStyle"
      >
        <!-- 棋盘深色内边框 -->
        <div class="absolute inset-4 border-2 border-comic-ink/80 rounded-xl pointer-events-none"></div>

        <!-- 网格线 -->
        <svg class="absolute inset-0 w-full h-full pointer-events-none" :viewBox="`0 0 ${boardSize * cellSize + boardPadding * 2} ${boardSize * cellSize + boardPadding * 2}`">
          <!-- 垂直线 -->
          <line 
            v-for="i in boardSize" 
            :key="`v${i}`"
            :x1="boardPadding + (i - 1) * cellSize" 
            :y1="boardPadding" 
            :x2="boardPadding + (i - 1) * cellSize" 
            :y2="boardPadding + (boardSize - 1) * cellSize"
            stroke="#5c3818" 
            stroke-width="1.5"
          />
          <!-- 水平线 -->
          <line 
            v-for="i in boardSize" 
            :key="`h${i}`"
            :x1="boardPadding" 
            :y1="boardPadding + (i - 1) * cellSize" 
            :x2="boardPadding + (boardSize - 1) * cellSize" 
            :y2="boardPadding + (i - 1) * cellSize"
            stroke="#5c3818" 
            stroke-width="1.5"
          />
        </svg>

        <!-- 棋子点击区域 -->
        <div 
          v-for="row in boardSize" 
          :key="`row-${row-1}`"
          class="absolute"
          :style="{
            top: `${boardPadding + (row-1) * cellSize - cellSize/2}px`,
            left: `${boardPadding - cellSize/2}px`,
            width: `${boardSize * cellSize}px`,
            height: `${cellSize}px`
          }"
        >
          <div 
            v-for="col in boardSize" 
            :key="`${row-1}-${col-1}`"
            class="absolute cursor-pointer transition-transform duration-150 hover:scale-110 flex items-center justify-center"
            :class="getCellClass(row-1, col-1)"
            :style="{
              left: `${(col-1) * cellSize}px`,
              width: `${cellSize}px`,
              height: `${cellSize}px`
            }"
            @click="makeMove(row-1, col-1)"
          ></div>
        </div>
      </div>

      <!-- 说明 -->
      <div class="mt-6 text-center text-comic-ink font-bold text-sm">
        <p>💡 {{ $tr('点击棋盘落子与高智能 AI 对战！黑子先手，率先连成五子者获胜。') }}</p>
      </div>
    </div>

    <!-- 唯一的漫宝悄悄话/工具详情 -->
    <ToolDetail title="描述">
      <p class="comic-text font-bold leading-relaxed">
        智能 AI 五子棋人机对战游戏！玩家执黑子先手，AI 执白子博弈。采用标准 15×15 竞技棋盘，内置高效棋局评估与深度对弈策略，兼具胜负判定与平局检测，体验畅快的智力对决！
      </p>
    </ToolDetail>
  </div>
</template>

<style scoped>
.empty {
  background: transparent;
  border-radius: 50%;
}

.black {
  background: radial-gradient(circle at 30% 30%, #666, #000);
  border-radius: 50%;
  box-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}

.white {
  background: radial-gradient(circle at 30% 30%, #fff, #ccc);
  border-radius: 50%;
  box-shadow: 2px 2px 4px rgba(0,0,0,0.2);
}

.empty:hover {
  background: rgba(0,0,0,0.1);
  border-radius: 50%;
}
</style>
