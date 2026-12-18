# tools-hub

**简体中文** | [English](./README.en.md) | [在线演示](https://tools.justvibe.cloud/)

> A privacy-first, client-side developer & productivity toolbox built with Vue 3, TypeScript, Vite, Pinia, Element Plus, Tailwind CSS, and Vue I18n — featuring 12 tool categories with lazy-loaded dedicated modules.

纯前端本地运行的开发者与效率工具箱（数据不上传服务端），基于 **Vue 3 + TypeScript + Vite + Pinia + Element Plus + Tailwind CSS** 构建。采用**配置驱动 + 组件按需懒加载**架构，将开发编码、文本处理、图片处理、数据转换、生活效率与互动小游戏统一收纳在 12 个分类下。

---

## 架构设计

```mermaid
flowchart LR
  Registry["Tool Registry<br/>src/data/tools.ts + additionalTools.ts"] --> Router["Dynamic Lazy Loader<br/>() => import(...)"]
  Router --> Dedicated["Dedicated Tool Components<br/>dev / text / image / data / life / fun"]
  Router --> Universal["UniversalTool.vue<br/>通用配置化工具引擎"]
  State["Pinia + Vue I18n<br/>分类检索 / 收藏 / 多语言"] --> Registry
```

---

## 核心功能模块

- **开发与数据工具**：JSON 格式化与校验、CSV/TSV ↔ JSON 互转、Base64 / URL 编解码、正则表达式测试、时间戳转换、UUID 批量生成、MD5 / HMAC 哈希计算
- **文本处理工具**：字数统计、文本去重、大小写转换、简繁转换（`opencc-js`）、摩斯电码
- **图片与二维码工具**：本地图片压缩、格式转换、图片转 Base64、二维码生成（`qrcode`）与图片二维码解码（`jsqr`）
- **生活效率与互动小游戏**：番茄钟、单位/日期换算、打字练习，以及 AI 五子棋、2048、数独、扫雷、俄罗斯方块、数字华容道、贪吃蛇等纯前端小游戏
- **工程化亮点**：全工具组件动态 `import()` 代码分割（构建自动拆分为独立 chunk），首屏轻量；支持 `vue-i18n` 国际化切换

---

## 技术栈

| 模块 | 技术选型 |
| :--- | :--- |
| 框架与构建 | Vue 3.4、TypeScript 5、Vite 5 |
| 状态与路由 | Pinia、Vue Router、Vue I18n |
| UI 与样式 | Element Plus、Tailwind CSS、Sass |
| 本地能力库 | `qrcode`、`jsqr`、`opencc-js`、`ts-md5` |

---

## 本地运行

```bash
pnpm install

# 启动本地开发服务
pnpm dev

# TypeScript 类型检查 + 生产构建
pnpm build
```

---

## License

MIT
