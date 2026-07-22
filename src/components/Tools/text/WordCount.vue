<template>
  <div class="space-y-6">
    <DetailHeader title="字数统计" icon="🔢" category="text" />

    <div class="comic-panel bg-white p-6 md:p-8 space-y-5 relative overflow-hidden">
      <div class="absolute inset-0 comic-dots-pattern opacity-5 pointer-events-none"></div>
      <div class="relative z-10 space-y-4">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <label class="font-black text-comic-ink text-lg">✍️ {{ $tr('输入要统计的文本') }}</label>
          <button class="comic-btn comic-btn-sm" @click="fillExample">{{ $tr('填充示例') }}</button>
        </div>

        <textarea
          v-model="content"
          @input="count"
          rows="10"
          class="comic-input w-full font-bold"
          :placeholder="$tr('在此粘贴或输入文本…')"
        ></textarea>

        <!-- 统计卡片：漫画分格 -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div class="comic-stat-box bg-comic-yellow">
            <div class="text-2xl md:text-3xl font-black text-comic-ink">{{ stats.total }}</div>
            <div class="text-xs font-extrabold text-comic-ink/70 mt-1">{{ $tr('总字符') }}</div>
          </div>
          <div class="comic-stat-box bg-comic-blue text-white">
            <div class="text-2xl md:text-3xl font-black">{{ stats.chinese }}</div>
            <div class="text-xs font-extrabold mt-1 opacity-90">{{ $tr('汉字') }}</div>
          </div>
          <div class="comic-stat-box bg-comic-red text-white">
            <div class="text-2xl md:text-3xl font-black">{{ stats.letter }}</div>
            <div class="text-xs font-extrabold mt-1 opacity-90">{{ $tr('字母') }}</div>
          </div>
          <div class="comic-stat-box bg-white">
            <div class="text-2xl md:text-3xl font-black text-comic-ink">{{ stats.number }}</div>
            <div class="text-xs font-extrabold text-comic-ink/70 mt-1">{{ $tr('数字') }}</div>
          </div>
          <div class="comic-stat-box bg-white">
            <div class="text-2xl md:text-3xl font-black text-comic-ink">{{ stats.punctHalf }}</div>
            <div class="text-xs font-extrabold text-comic-ink/70 mt-1">{{ $tr('半角标点') }}</div>
          </div>
          <div class="comic-stat-box bg-white">
            <div class="text-2xl md:text-3xl font-black text-comic-ink">{{ stats.punctFull }}</div>
            <div class="text-xs font-extrabold text-comic-ink/70 mt-1">{{ $tr('全角标点') }}</div>
          </div>
          <div class="comic-stat-box bg-white">
            <div class="text-2xl md:text-3xl font-black text-comic-ink">{{ stats.space }}</div>
            <div class="text-xs font-extrabold text-comic-ink/70 mt-1">{{ $tr('空白字符') }}</div>
          </div>
          <div class="comic-stat-box bg-comic-ink text-white">
            <div class="text-2xl md:text-3xl font-black">{{ stats.noSpace }}</div>
            <div class="text-xs font-extrabold mt-1 opacity-90">{{ $tr('非空白字符') }}</div>
          </div>
        </div>

        <div class="flex justify-end">
          <button class="comic-btn comic-btn-red comic-btn-sm" @click="clearAll">🧹 {{ $tr('清空') }}</button>
        </div>
      </div>
    </div>

    <ToolDetail>
      <p class="text-sm font-bold leading-relaxed">
        实时统计中英文字数、字母、数字、中英标点与空白字符。写作、发朋友圈、写公众号推文前，先用它确认字数是否达标！
      </p>
    </ToolDetail>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'

const content = ref('统计这句话中的中文、字母、数字与标点。有1个数字，还有字母abc，半角标点符号,')
const stats = reactive({
  total: 0, chinese: 0, letter: 0, number: 0,
  punctHalf: 0, punctFull: 0, space: 0, noSpace: 0,
})

const reChinese = /[一-龥]/g
const reLetter = /[a-zA-Z]/g
const reNumber = /\d/g
const rePunctHalf = /[!-/:-@[-`{-~]/g
const rePunctFull = /[。？！，、；：""''（）《》〈〉【】『』「」〔〕…—～￥]/g
const reSpace = /\s/g

function count() {
  const s = content.value || ''
  const chinese = (s.match(reChinese) || []).length
  const letter = (s.match(reLetter) || []).length
  const number = (s.match(reNumber) || []).length
  const punctHalf = (s.match(rePunctHalf) || []).length
  const punctFull = (s.match(rePunctFull) || []).length
  const space = (s.match(reSpace) || []).length
  const total = s.length
  Object.assign(stats, {
    total, chinese, letter, number, punctHalf, punctFull, space,
    noSpace: total - space,
  })
}

function clearAll() {
  content.value = ''
  count()
}

function fillExample() {
  content.value = '统计这句话中的中文、字母、数字与标点。有1个数字，还有字母abc，半角标点符号,'
  count()
}

count()
</script>
