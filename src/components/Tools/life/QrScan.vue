<template>
  <div class="space-y-6">
    <!-- 详情头部 -->
    <DetailHeader />

    <!-- 工具主体框 (开发中静态占位) -->
    <div class="comic-panel p-8 md:p-12 bg-white text-center space-y-6 relative overflow-hidden">
      <!-- 装饰用网点底纹 -->
      <div class="absolute inset-0 comic-dots-pattern opacity-5 pointer-events-none"></div>
      
      <div class="relative z-10">
        <div class="text-6xl md:text-7xl select-none animate-bounce mb-4">🛠️</div>
        <h2 class="text-2xl md:text-3xl font-black text-comic-ink tracking-wide">
          【二维码扫描】开发中
        </h2>
        <p class="text-sm md:text-base font-bold text-comic-ink/60 max-w-md mx-auto leading-relaxed mt-2">
          当前工具栏目已注册成功，页面骨架及视觉排版已就绪。主策划正在编写【二维码扫描】的本地业务计算逻辑，敬请期待！
        </p>
        <div class="pt-6">
          <router-link to="/" class="comic-btn">
            返回首页列表
          </router-link>
        </div>
      </div>
    </div>

    <!-- 详细说明 -->
    <ToolDetail>
      <p class="text-sm font-bold leading-relaxed">
        二维码扫描支持通过上传本地图片进行解码，或者请求你的摄像头权限，进行实时对焦扫描，解析结果可一键复制。
      </p>
    </ToolDetail>
  </div>
</template>

<script setup lang="ts">
import DetailHeader from '../../Layout/DetailHeader.vue'
import ToolDetail from '../../Layout/ToolDetail.vue'
</script>
