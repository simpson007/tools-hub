# tools-hub

> A privacy-first client-side developer & productivity toolbox built with Vue 3, TypeScript, Vite, Pinia, Element Plus, Tailwind CSS, and Vue I18n.

纯前端本地运行的开发者与效率工具箱（数据不上传服务端），基于 **Vue 3 + TypeScript + Pinia + Element Plus + Tailwind CSS** 构建，支持多语言切换（`vue-i18n`）与工具分类检索。

## 核心功能模块

- **开发编码工具**：JSON 格式化/校验、Base64 / URL 编解码、时间戳转换、正则表达式测试、MD5 哈希计算
- **文本处理工具**：字数统计、文本去重、大小写转换、简繁转换（`opencc-js`）
- **二维码工具**：二维码生成（`qrcode`）与图片二维码本地解码（`jsqr`）
- **国际化与状态管理**：基于 `vue-i18n` 与 `pinia` 管理界面语言、收藏与最近使用记录

## 技术栈

- Vue 3.4 + TypeScript 5 + Vite 5
- Pinia + Vue Router + Vue I18n
- Element Plus + Tailwind CSS + Sass

## 本地运行

```bash
pnpm install

# 启动开发服务
pnpm dev

# 类型检查与生产构建
pnpm build
```

## License

MIT
