# THE WHITE HART LEDGER · 白鹿账簿（v2.0 发行级架构）

> **1362 年 · 圣裘德河谷** —— 移动端优先的成人向暗黑中世纪叙事模拟游戏（支持 Web、PWA 离线安装、单文件便携 HTML 与 Capacitor Android APK）。

## v2.0 完整特性

- **15 张全统一暗调写实油画资产**：月夜玛格丽特主封面 + 4 张开局身份特写 + 6 名教区人物肖像 + 4 张中世纪主场景油画 + 纯 SVG 路径烫金 Logo + 6 款尺寸自适应黑金哥特雕花徽印。
- **M1+ 完整叙事与博弈系统**：
  - **58 个声明式 Storylet**（含 6 人完整多幕深线、多拍连贯对话、跨季连锁暗线、1362 黑死病后真实历史乱象与 6 场换季急报）
  - **3 回合交互式「教区终审」高潮戏**（地契质证 → 教区品行质询 → 铜秤落定与归宿拍板；满足条件还可提前发起终审）
  - **6 人差异化专属交易**（休伯特搅黄债局、马丁暗改税单、伊内丝枕边情报、托马斯告解洗名、罗兰骑士压阵、维拉半价暗购秘药）+ 退场人物锁定机制
  - **白鹿酒馆经营升级**（修缮楼上雅间 / 雇佣看门恶汉 / 预聘郡城讼师）与动态季节收支账单
  - **14 种独立把柄**、**7 件随身旧物**、**16 种全可达多结局**（5 条提前崩盘线 + 多条深线归宿）
  - **跨周目永久元档案**（图鉴秘闻 + 16 结局谱永久收录）与 **JSON 存档码导入/导出**
- **全平台 MP3 音频与暗黑配乐**：Howler.js 驱动 7 个 CC0 Kenney 中世纪实录音效（通用 MP3，100% 兼容 iOS Safari / Android WebView）+ 24 秒无缝循环 D-Dorian 暗黑大提琴/鲁特琴/微雨配乐，详见 [AUDIO_CREDITS.md](./AUDIO_CREDITS.md)。
- **工程化质量防线**：Vite 6 + TypeScript 5.8 + Valibot 严格 Schema 与**零死 Flag 自动化校验** + Vitest 3,000 局 100% 节点/结局可达性验证 + `vite-plugin-pwa` 离线安装。

## 开发与构建命令

```bash
npm install
npm test              # Valibot Schema + 零死 Flag 校验 + 3000 局全可达性模拟
npm run dev           # 启动本地开发服务
npm run build         # 构建 PWA 网页版 dist/（含 manifest 与 Service Worker）
npm run build:apk     # 构建无 Service Worker 的 dist/ 供 Capacitor 封装 APK
npm run build:single  # 构建单文件离线成品 dist-single/index.html
```

## 打包 Android APK（Capacitor）

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/filesystem @capacitor/preferences
npm run build:apk
npx cap add android
npx cap sync android
npx cap open android
```
