# THE WHITE HART LEDGER · 白鹿账簿（v1.6 / M1 完整内容版）

> **1362 年 · 圣裘德河谷** —— 移动端优先的成人向暗黑中世纪文字叙事模拟游戏（支持 Web、PWA、单文件离线 HTML 及 Capacitor Android APK 封装）。

## 核心特性

- **统一暗调写实油画视觉体系**：月夜蓝雾哥特主视觉 + 4 张开局身份特写 + 6 名教区人物写实肖像 + 4 张中世纪主场景油画 + 纯 SVG 路径烫金 Logo + 6 款尺寸自适应黑金哥特雕花徽印。
- **M1 年轻寡妇篇完整内容**：
  - **55 个声明式 Storylet**（含 6 名人物多幕深线、跨季连锁暗线、1362 黑死病后真实历史乱象与 6 场换季急报）
  - **14 种独立把柄**（当堂亮牌 / 卖给仇家 / 投入壁炉，持有戒心暗涨与反噬失窃）
  - **7 件随身旧物** & **16 种多结局**（含 5 条中途崩盘线与多条势力/人物深线结局）
  - **动态季节收支账单** & **JSON 存档码导入/导出**
- **开源真实中世纪音效包（CC0 1.0）**：基于 **Howler.js** 驱动 Kenney RPG Audio / Impact Sounds 实录 OGG（启封、翻页、落印、银币、推木门、拔刀警告、教堂重钟），叠加雨夜壁炉微噪氛围音，详见 [AUDIO_CREDITS.md](./AUDIO_CREDITS.md)。
- **工程化与自动化验收**：Vite 6 + TypeScript 5.8 + Valibot 严格 Schema 校验 + Vitest（含 900 局蒙特卡洛经济模拟）+ Capacitor 预置。

## 快速开发与构建

```bash
npm install
npm test              # Valibot Schema 全量校验 + 900 局经济模拟
npm run dev           # 启动本地开发服务器
npm run build         # 构建模块化 dist/（供 GitHub Pages / Capacitor APK）
npm run build:single  # 构建单文件离线成品 dist-single/index.html
```

## 打包 Android APK（Capacitor）

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/filesystem @capacitor/preferences
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
