<script setup lang="ts">
import { ref } from 'vue'
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
import { copyText } from '../../../utils/clipboard'

const count = ref(5)
const uppercase = ref(false)
const list = ref<string[]>([])

function gen(): string {
  let id: string = crypto.randomUUID()
  if (uppercase.value) id = id.toUpperCase()
  return id
}

function generate() {
  const n = Math.min(Math.max(count.value, 1), 100)
  list.value = Array.from({ length: n }, gen)
}

function format(s: string) {
  return uppercase.value ? s.toUpperCase() : s
}

async function copyAll() {
  if (!list.value.length) return
  await copyText(list.value.join('\n'))
}
</script>

<template>
  <div class="flex flex-col mt-3 flex-1">
    <DetailHeader title="UUID生成器" icon="🆔" badge="数据" category="数据转换" />

    <div class="comic-paper p-4 rounded-2xl">
      <div class="flex gap-4 items-center flex-wrap">
        <label class="comic-check">{{ $tr('数量') }}
          <input type="number" min="1" max="100" step="1" v-model.number="count" class="comic-input !w-24 min-w-24 ml-2 text-center" :aria-label="$tr('UUID 生成数量')" />
        </label>
        <label class="comic-check">
          <input type="checkbox" v-model="uppercase" /> {{ $tr('大写') }}
        </label>
        <button class="comic-btn comic-btn-sm" @click="generate">⚡ {{ $tr('生成') }}</button>
        <button class="comic-btn comic-btn-sm comic-btn-blue" v-if="list.length" @click="copyAll">📋 {{ $tr('复制全部') }}</button>
      </div>

      <div v-if="list.length" class="mt-4 space-y-2">
        <div v-for="(u, i) in list" :key="i"
          class="comic-cap-row">
          <span class="comic-cap-idx">#{{ i + 1 }}</span>
          <span class="comic-cap-val flex-1">{{ format(u) }}</span>
          <button class="comic-btn comic-btn-sm" @click="copyText(format(u))">{{ $tr('复制') }}</button>
        </div>
      </div>
    </div>

    <ToolDetail title="描述">
      <p class="comic-text">基于浏览器 crypto.randomUUID() 生成 RFC4122 v4 UUID，可批量生成并一键复制。用于数据库主键、临时令牌、文件名等唯一标识。</p>
    </ToolDetail>
  </div>
</template>
