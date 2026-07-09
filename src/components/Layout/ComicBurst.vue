<template>
  <div 
    class="relative inline-flex items-center justify-center select-none"
    :class="[skewClass]"
  >
    <!-- 爆炸星形 SVG 背景 (保持最完美的 1:1 等比比例，不再拉伸变形) -->
    <svg 
      class="absolute inset-0 w-full h-full" 
      viewBox="0 0 100 100" 
      preserveAspectRatio="none"
      style="filter: drop-shadow(2px 2px 0px #000000);"
    >
      <path 
        d="M 50 3 L 59 21 L 79 12 L 72 32 L 94 30 L 76 48 L 88 71 L 63 67 L 62 93 L 48 76 L 31 90 L 35 68 L 9 70 L 26 51 L 5 36 L 27 32 L 20 13 L 41 23 Z" 
        :fill="fillColor" 
        stroke="#000000" 
        stroke-width="3.5" 
        stroke-linejoin="miter"
      />
    </svg>
    
    <!-- 文字内容 -->
    <span 
      class="relative z-10 font-black text-comic-ink tracking-wider text-center uppercase"
      :class="[textSizeClass, paddingClass]"
      :style="textStyle"
    >
      <slot></slot>
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  type?: 'red' | 'yellow' | 'blue' | 'green' | 'white'
  size?: 'sm' | 'md' | 'lg'
  skew?: 'left' | 'right' | 'none'
}>(), {
  type: 'yellow',
  size: 'md',
  skew: 'none'
})

const fillColor = computed(() => {
  switch (props.type) {
    case 'red': return '#E23636'
    case 'blue': return '#1E90FF'
    case 'green': return '#2ECC40'
    case 'white': return '#FFFFFF'
    case 'yellow':
    default:
      return '#FFD700'
  }
})

const skewClass = computed(() => {
  if (props.skew === 'left') return 'transform rotate-[-3deg] -skew-x-3'
  if (props.skew === 'right') return 'transform rotate-[3deg] skew-x-3'
  return ''
})

const textSizeClass = computed(() => {
  switch (props.size) {
    case 'sm': return 'text-[10px]'
    case 'lg': return 'text-lg md:text-xl'
    case 'md':
    default:
      return 'text-xs md:text-sm'
  }
})

const paddingClass = computed(() => {
  switch (props.size) {
    case 'sm': return 'px-2.5 py-1.5'
    case 'lg': return 'px-6 py-4'
    case 'md':
    default:
      return 'px-4.5 py-3'
  }
})

const textStyle = computed(() => {
  // 如果是红色或蓝色，文字设为白色更加易读，并且增加黑色文字外边框
  const isLightText = ['red', 'blue'].includes(props.type)
  return {
    fontFamily: "'Bangers', cursive, sans-serif",
    fontSize: props.size === 'sm' ? '0.9rem' : '1.2rem',
    color: isLightText ? '#FFFFFF' : '#000000',
    textShadow: isLightText ? '1.5px 1.5px 0px #000000, -1px -1px 0px #000000, 1px -1px 0px #000000, -1px 1px 0px #000000' : 'none'
  }
})
</script>
