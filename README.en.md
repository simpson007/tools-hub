# tools-hub

[简体中文](./README.md) | **English** | [Live Demo](https://tools.justvibe.cloud/)

A privacy-first, 100% client-side developer and productivity toolbox built with **Vue 3, TypeScript, Vite, Pinia, Element Plus, and Tailwind CSS** (all processing runs locally in the browser without uploading user data). It uses a **configuration-driven registry with dynamic lazy-loaded modules** spanning 12 utility categories.

---

## Architecture

```mermaid
flowchart LR
  Registry["Tool Registry<br/>src/data/tools.ts + additionalTools.ts"] --> Router["Dynamic Lazy Loader<br/>() => import(...)"]
  Router --> Dedicated["Dedicated Tool Components<br/>dev / text / image / data / life / fun"]
  Router --> Universal["UniversalTool.vue<br/>Config-Driven Fallback Engine"]
  State["Pinia + Vue I18n<br/>Search / Favorites / Localization"] --> Registry
```

---

## Key Modules

- **Developer & Data Utilities**: JSON formatter/validator, CSV/TSV ↔ JSON converter, Base64 & URL codecs, Regex tester, Unix timestamp converter, batch UUID generator, MD5 / HMAC hash calculator.
- **Text Processing**: Word counter, line deduplication, case converter, Simplified/Traditional Chinese conversion (`opencc-js`), Morse code encoder.
- **Image & QR Tools**: Client-side image compression, format conversion, Image-to-Base64, QR code generation (`qrcode`), and local QR image decoding (`jsqr`).
- **Productivity & Mini-Games**: Pomodoro timer, unit/date converters, typing practice, plus browser mini-games (AI Gomoku, 2048, Sudoku, Minesweeper, Tetris, Klotski, Snake).
- **Bundle Splitting & i18n**: Every dedicated tool is dynamically imported into its own chunk for fast initial load, with multi-language UI support via `vue-i18n`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| Core | Vue 3.4, TypeScript 5, Vite 5 |
| State & Routing | Pinia, Vue Router, Vue I18n |
| UI & Styling | Element Plus, Tailwind CSS, Sass |
| Browser Libraries | `qrcode`, `jsqr`, `opencc-js`, `ts-md5` |

---

## Quick Start

```bash
pnpm install

# Start dev server
pnpm dev

# Type-check & production build
pnpm build
```

---

## License

MIT
