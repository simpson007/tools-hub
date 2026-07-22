<template>
  <div class="relative inline-block max-w-full">
    <!-- 气泡内容体 -->
    <div class="bg-white border-3 border-comic-ink rounded-xl px-5 py-3 shadow-comic-md text-comic-ink font-bold text-sm relative z-10 leading-relaxed">
      <slot></slot>
      
      <!-- 内部小尾巴描边 (通过绝对定位黑三角实现) -->
      <div 
        class="absolute w-0 h-0 border-solid" 
        :class="tailBorderClasses"
      ></div>
      <!-- 内部小尾巴白底 -->
      <div 
        class="absolute w-0 h-0 border-solid" 
        :class="tailBgClasses"
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  direction?: 'bottom-left' | 'bottom-right' | 'top-left' | 'left' | 'right'
}>(), {
  direction: 'bottom-left'
})

// 尾巴外框的三角形样式
const tailBorderClasses = computed(() => {
  switch (props.direction) {
    case 'bottom-right':
      return 'bottom-[-14px] right-[24px] border-t-[14px] border-t-comic-ink border-x-[12px] border-x-transparent border-b-0'
    case 'top-left':
      return 'top-[-14px] left-[24px] border-b-[14px] border-b-comic-ink border-x-[12px] border-x-transparent border-t-0'
    case 'left':
      return 'left-[-14px] top-[16px] border-r-[14px] border-r-comic-ink border-y-[10px] border-y-transparent border-l-0'
    case 'right':
      return 'right-[-14px] top-[16px] border-l-[14px] border-l-comic-ink border-y-[10px] border-y-transparent border-r-0'
    case 'bottom-left':
    default:
      return 'bottom-[-14px] left-[24px] border-t-[14px] border-t-comic-ink border-x-[12px] border-x-transparent border-b-0'
  }
})

// 尾巴白色填充的三角形样式
const tailBgClasses = computed(() => {
  switch (props.direction) {
    case 'bottom-right':
      return 'bottom-[-10px] right-[26px] border-t-[11px] border-t-white border-x-[10px] border-x-transparent border-b-0 z-20'
    case 'top-left':
      return 'top-[-10px] left-[26px] border-b-[11px] border-b-white border-x-[10px] border-x-transparent border-t-0 z-20'
    case 'left':
      return 'left-[-10px] top-[16px] border-r-[11px] border-r-white border-y-[10px] border-y-transparent border-l-0 z-20'
    case 'right':
      return 'right-[-10px] top-[16px] border-l-[11px] border-l-white border-y-[10px] border-y-transparent border-r-0 z-20'
    case 'bottom-left':
    default:
      return 'bottom-[-10px] left-[26px] border-t-[11px] border-t-white border-x-[10px] border-x-transparent border-b-0 z-20'
  }
})
</script>
