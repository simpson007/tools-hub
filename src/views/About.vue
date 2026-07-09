<template>
  <div class="space-y-8">
    <div class="flex items-center gap-3">
      <router-link to="/" class="comic-btn comic-btn-red text-xs md:text-sm py-2 px-3 flex items-center gap-1">
        <span>⬅</span> <span>返回</span>
      </router-link>
      <h1 class="text-2xl md:text-3xl font-black text-comic-ink tracking-wide comic-title-3d">
        关于本站
      </h1>
    </div>

    <!-- 漫画分镜网格 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <!-- 镜格一: 什么是 COMIC BOX -->
      <div class="comic-panel p-6 bg-white min-h-[220px] flex flex-col justify-between transform -rotate-1 shadow-comic-lg relative overflow-hidden">
        <div class="absolute inset-0 comic-dots-pattern opacity-5 pointer-events-none"></div>
        <div class="space-y-3 relative z-10">
          <div class="inline-block bg-comic-red text-white font-black text-xs px-2 py-0.5 border border-comic-ink rounded">PANEL #1</div>
          <h2 class="text-xl font-black text-comic-ink">💥 什么是 COMIC BOX？</h2>
          <p class="text-xs font-bold leading-relaxed text-comic-ink/80">
            这是一个完全免费开源的纯前端工具箱。网站所有的计算逻辑、数据转换、文本处理、图片压缩都在您的本地浏览器（使用 Web API 和 JS 算法）完成。我们保证不往任何后端服务器发送您的敏感数据，为您提供极致的离线安全性。
          </p>
        </div>
        <div class="text-[10px] font-black text-comic-ink/40 uppercase relative z-10">Origin story</div>
      </div>

      <!-- 镜格二: 视觉风格 -->
      <div class="comic-panel p-6 bg-comic-yellow min-h-[220px] flex flex-col justify-between transform rotate-1 shadow-comic-lg relative overflow-hidden">
        <div class="absolute inset-0 comic-dots-pattern opacity-10 pointer-events-none"></div>
        <div class="space-y-3 relative z-10">
          <div class="inline-block bg-comic-ink text-white font-black text-xs px-2 py-0.5 border border-comic-ink rounded">PANEL #2</div>
          <h2 class="text-xl font-black text-comic-ink">🎨 极具视觉张力</h2>
          <p class="text-xs font-bold leading-relaxed text-comic-ink/80">
            我们创新地将美漫格调融入交互设计中：粗描边、偏移硬阴影、半色调网点背景和微倾斜的切格布局，让工具界面拥有动作电影般的视觉冲击力！
          </p>
        </div>
        <div class="text-[10px] font-black text-comic-ink/40 uppercase relative z-10">Art design</div>
      </div>

      <!-- 镜格三: 技术栈 -->
      <div class="comic-panel p-6 bg-white min-h-[220px] flex flex-col justify-between transform -rotate-2 shadow-comic-lg relative overflow-hidden">
        <div class="absolute inset-0 comic-dots-pattern opacity-5 pointer-events-none"></div>
        <div class="space-y-3 relative z-10">
          <div class="inline-block bg-comic-blue text-white font-black text-xs px-2 py-0.5 border border-comic-ink rounded">PANEL #3</div>
          <h2 class="text-xl font-black text-comic-ink">⚙️ 超快与坚固</h2>
          <p class="text-xs font-bold leading-relaxed text-comic-ink/80">
            基于尖端的前端框架构建。包括 Vue 3 单页面框架、Vite 构建工具（带来毫秒级热更新与极佳的打包体积）、TypeScript（类型严谨少出错）、Pinia（极简状态共享）以及 Tailwind CSS 响应式原子类开发。
          </p>
        </div>
        <div class="text-[10px] font-black text-comic-ink/40 uppercase relative z-10">Tech stacks</div>
      </div>

      <!-- 镜格四: 安全免责 -->
      <div class="comic-panel p-6 bg-comic-green min-h-[220px] flex flex-col justify-between md:col-span-1 transform rotate-2 shadow-comic-lg relative overflow-hidden">
        <div class="absolute inset-0 comic-dots-pattern opacity-10 pointer-events-none"></div>
        <div class="space-y-3 relative z-10">
          <div class="inline-block bg-comic-ink text-white font-black text-xs px-2 py-0.5 border border-comic-ink rounded">PANEL #4</div>
          <h2 class="text-xl font-black text-comic-ink">🛡️ 隐私与免责声明</h2>
          <p class="text-xs font-bold leading-relaxed text-comic-ink/80">
            1. 本站是一个纯前端的静态项目，不提供任何数据收集行为。<br />
            2. 使用本站工具处理的任何文本、图片数据均不离机，请放心使用。<br />
            3. 所有工具功能仅提供便利，若涉及核心安全和加密数据，请双重核对确认。
          </p>
        </div>
        <div class="text-[10px] font-black text-comic-ink/40 uppercase relative z-10">Privacy statement</div>
      </div>

      <!-- 镜格五: 联系我们 -->
      <div class="comic-panel p-6 bg-white min-h-[220px] flex flex-col justify-between md:col-span-2 shadow-comic-lg relative overflow-hidden">
        <div class="absolute inset-0 comic-dots-pattern opacity-5 pointer-events-none"></div>
        <div class="space-y-3 relative z-10">
          <div class="inline-block bg-comic-red text-white font-black text-xs px-2 py-0.5 border border-comic-ink rounded">PANEL #5</div>
          <h2 class="text-xl font-black text-comic-ink">🤝 共同建设 COMIC BOX</h2>
          <p class="text-xs font-bold leading-relaxed text-comic-ink/80">
            本项目完全开源，如果您有任何好玩的工具想法、发现了 Bug 或者想贡献其他好用的小工具，欢迎提交 PR 与 Issue！我们将持续丰富文本、开发、图片、数据、生活、娱乐六大分类的功能，打造成最有趣的工具箱。
          </p>
        </div>
        <div class="flex items-center gap-4 mt-4 relative z-10">
          <a href="#" class="comic-btn text-xs py-1.5 px-3">🚀 GitHub 仓库</a>
          <a href="#" class="comic-btn comic-btn-blue text-xs py-1.5 px-3">📧 反馈建议</a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 不需要额外的逻辑
</script>
