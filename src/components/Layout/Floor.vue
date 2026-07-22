<template>
  <footer class="border-t-4 border-comic-ink bg-white py-8 px-4 text-center mt-12 relative overflow-hidden">
    <!-- 背景网点 -->
    <div class="absolute inset-0 comic-dots-pattern opacity-5 pointer-events-none"></div>

    <div class="max-w-4xl mx-auto flex flex-col items-center gap-6 relative z-10">
      <!-- 经典的 TO BE CONTINUED 美漫未完待续条 -->
      <div class="relative inline-block transform rotate-[-1deg] -skew-x-6">
        <div class="absolute inset-0 bg-comic-ink rounded translate-x-1.5 translate-y-1.5"></div>
        <div class="relative z-10 bg-comic-dark text-comic-paper px-6 py-2 border-3 border-comic-ink rounded font-black text-sm tracking-widest uppercase">
          ⚡ TO BE CONTINUED... ⚡
        </div>
      </div>

      <div class="flex flex-col md:flex-row items-center justify-between w-full gap-4 pt-4 border-t border-comic-ink/20">
        <div class="flex items-center gap-2">
          <span class="text-xl select-none">💥</span>
          <span class="font-black text-xs md:text-sm text-comic-ink tracking-wider">COMIC BOX @ 2026. ALL RIGHTS RESERVED.</span>
        </div>
        <div class="text-[10px] md:text-xs font-bold text-comic-ink/60 leading-relaxed max-w-sm text-center md:text-right">
          {{ t('footer.tagline') }}
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>
