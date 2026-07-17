<template>
  <div class="min-h-screen flex flex-col font-sans select-text text-comic-ink selection:bg-comic-yellow selection:text-comic-ink bg-comic-paper">
    <!-- 顶栏 -->
    <Header />

    <!-- 中部骨架 -->
    <div class="flex-1 flex items-stretch">
      <!-- 左侧分类导航 -->
      <Left />

      <!-- 主体渲染区 -->
      <main class="flex-1 min-w-0 p-4 md:p-8 flex flex-col justify-between">
        <!-- 页面转场 -->
        <div class="flex-grow">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>
        
        <!-- 底栏 -->
        <Floor />
      </main>
    </div>
    <ToastHost />
  </div>
</template>

<script setup lang="ts">
import Header from './components/Layout/Header.vue'
import Left from './components/Layout/Left.vue'
import Floor from './components/Layout/Floor.vue'
import ToastHost from './components/Layout/ToastHost.vue'
</script>

<style>
/* 可以在此处微调全局 transition 样式或重置 */
</style>
