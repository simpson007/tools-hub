<template>
  <div class="mt-8 border-t-3 border-comic-ink pt-6">
    <div class="flex items-center gap-2 mb-4">
      <span class="text-xl">💡</span>
      <h3 class="font-black text-lg text-comic-ink">主策划的悄悄话</h3>
    </div>
    
    <div class="flex items-start gap-4">
      <!-- 漫画风人物 Emoji，作为气泡的说话者 -->
      <div class="hidden sm:flex flex-shrink-0 flex-col items-center">
        <div class="w-12 h-12 rounded-full border-3 border-comic-ink bg-comic-yellow flex items-center justify-center text-2xl shadow-comic-sm font-bold">
          🦸‍♂️
        </div>
        <span class="text-[10px] font-black text-comic-ink mt-1">小助手</span>
      </div>
      
      <!-- 气泡 -->
      <ComicBubble direction="left" class="flex-1">
        <div class="text-comic-ink space-y-2">
          <slot>
            <p>这个工具可以帮你高效解决日常需求！赶紧在上方输入框中操作试试看吧！</p>
          </slot>
        </div>
      </ComicBubble>
    </div>
  </div>
</template>

<script setup lang="ts">
import ComicBubble from './ComicBubble.vue'
</script>
