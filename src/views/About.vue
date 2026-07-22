<template>
  <div class="space-y-8">
    <div class="flex items-center gap-3">
      <router-link to="/" class="comic-btn comic-btn-red text-xs md:text-sm py-2 px-3 flex items-center gap-1">
        <span>⬅</span> <span>{{ t('common.back') }}</span>
      </router-link>
      <h1 class="text-2xl md:text-3xl font-black text-comic-ink tracking-wide comic-title-3d">
        {{ t('about.title') }}
      </h1>
    </div>

    <!-- 漫画分镜网格 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <!-- 镜格一: 什么是 COMIC BOX -->
      <div class="comic-panel p-6 bg-white min-h-[220px] flex flex-col justify-between transform -rotate-1 shadow-comic-lg relative overflow-hidden">
        <div class="absolute inset-0 comic-dots-pattern opacity-5 pointer-events-none"></div>
        <div class="space-y-3 relative z-10">
          <div class="inline-block bg-comic-red text-white font-black text-xs px-2 py-0.5 border border-comic-ink rounded">PANEL #1</div>
          <h2 class="text-xl font-black text-comic-ink">{{ t('about.whatTitle') }}</h2>
          <p class="text-xs font-bold leading-relaxed text-comic-ink/80">
            {{ t('about.whatBody') }}
          </p>
        </div>
        <div class="text-[10px] font-black text-comic-ink/40 uppercase relative z-10">Origin story</div>
      </div>

      <!-- 镜格二: 视觉风格 -->
      <div class="comic-panel p-6 bg-comic-yellow min-h-[220px] flex flex-col justify-between transform rotate-1 shadow-comic-lg relative overflow-hidden">
        <div class="absolute inset-0 comic-dots-pattern opacity-10 pointer-events-none"></div>
        <div class="space-y-3 relative z-10">
          <div class="inline-block bg-comic-ink text-white font-black text-xs px-2 py-0.5 border border-comic-ink rounded">PANEL #2</div>
          <h2 class="text-xl font-black text-comic-ink">{{ t('about.visualTitle') }}</h2>
          <p class="text-xs font-bold leading-relaxed text-comic-ink/80">
            {{ t('about.visualBody') }}
          </p>
        </div>
        <div class="text-[10px] font-black text-comic-ink/40 uppercase relative z-10">Art design</div>
      </div>

      <!-- 镜格三: 技术栈 -->
      <div class="comic-panel p-6 bg-white min-h-[220px] flex flex-col justify-between transform -rotate-2 shadow-comic-lg relative overflow-hidden">
        <div class="absolute inset-0 comic-dots-pattern opacity-5 pointer-events-none"></div>
        <div class="space-y-3 relative z-10">
          <div class="inline-block bg-comic-blue text-white font-black text-xs px-2 py-0.5 border border-comic-ink rounded">PANEL #3</div>
          <h2 class="text-xl font-black text-comic-ink">{{ t('about.techTitle') }}</h2>
          <p class="text-xs font-bold leading-relaxed text-comic-ink/80">
            {{ t('about.techBody') }}
          </p>
        </div>
        <div class="text-[10px] font-black text-comic-ink/40 uppercase relative z-10">Tech stacks</div>
      </div>

      <!-- 镜格四: 安全免责 -->
      <div class="comic-panel p-6 bg-comic-green min-h-[220px] flex flex-col justify-between md:col-span-1 transform rotate-2 shadow-comic-lg relative overflow-hidden">
        <div class="absolute inset-0 comic-dots-pattern opacity-10 pointer-events-none"></div>
        <div class="space-y-3 relative z-10">
          <div class="inline-block bg-comic-ink text-white font-black text-xs px-2 py-0.5 border border-comic-ink rounded">PANEL #4</div>
          <h2 class="text-xl font-black text-comic-ink">{{ t('about.privacyTitle') }}</h2>
          <p class="text-xs font-bold leading-relaxed text-comic-ink/80">
            {{ t('about.privacyOne') }}<br />
            {{ t('about.privacyTwo') }}<br />
            {{ t('about.privacyThree') }}
          </p>
        </div>
        <div class="text-[10px] font-black text-comic-ink/40 uppercase relative z-10">Privacy statement</div>
      </div>

      <!-- 镜格五: 联系我们 -->
      <div class="comic-panel p-6 bg-white min-h-[220px] flex flex-col justify-between md:col-span-2 shadow-comic-lg relative overflow-hidden">
        <div class="absolute inset-0 comic-dots-pattern opacity-5 pointer-events-none"></div>
        <div class="space-y-3 relative z-10">
          <div class="inline-block bg-comic-red text-white font-black text-xs px-2 py-0.5 border border-comic-ink rounded">PANEL #5</div>
          <h2 class="text-xl font-black text-comic-ink">{{ t('about.contributeTitle') }}</h2>
          <p class="text-xs font-bold leading-relaxed text-comic-ink/80">
            {{ t('about.contributeBody') }}
          </p>
        </div>
        <div class="flex items-center gap-4 mt-4 relative z-10">
          <a href="#" class="comic-btn text-xs py-1.5 px-3">{{ t('about.repository') }}</a>
          <a href="#" class="comic-btn comic-btn-blue text-xs py-1.5 px-3">{{ t('about.feedback') }}</a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>
