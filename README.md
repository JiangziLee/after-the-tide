# 潮汐之后 · After the Tide

一款在微缩群岛上调查地名的中文解谜游戏。用鼠标旋转岛屿，比对古今铭牌，找回一条中断的渡船航线。纳拉语、岛屿和时代均为虚构。设计以李姜梓的 ToneGrove 和 etb-web 2.0 研究经历为灵感。

## 直接游玩

双击 `dist/After-the-Tide.html`，用启用硬件加速、支持 WebGL 2 的桌面浏览器打开，推荐 Chrome。也可以只把这个 HTML 文件发给朋友。文字、几何、光照、水面和环境音效均在本机生成，无网可玩，无需密钥或账户。

- 点击铭牌或岛屿调查。拖动海面旋转，滚轮调节远近，罗盘恢复视角。方向键可以微调角度。
- 用田野笔记记录猜想。点选空格后选择刻字，已填入的格子也能修改。按 Esc 关闭面板。
- 画面下方的目标文字可点击。卡住时，使用题目旁的分级提示。第二幕可拖动滑杆或聚焦滑杆后按 End。
- 默认静音。右上角可以打开海风、潮声和纸张音效。点击问号可查看说明或清除本局进度。
- 自动存档保留在当前浏览器。移动单文件、使用隐私窗口、禁用本地存储或改变网址可能导致存档无法延续。若需固定存档地址，建议使用本地服务或静态托管。
- 谜底另放在 [ANSWERS.md](ANSWERS.md)，不随单文件版分发。

## 本地开发和测试

建议使用 Node.js 24 和 npm。安装依赖后启动 Vite。

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

默认地址为 http://127.0.0.1:5173/ 。在另一个终端执行以下命令。浏览器测试使用本机已安装的 Google Chrome，截图保存在 .playtest/。

```sh
npm test
npm run playtest
npm run build
GAME_URL="file://$PWD/dist/After-the-Tide.html" npm run playtest
```

将 dist 目录作为静态站点发布，或直接分发其中的 After-the-Tide.html。构建脚本将样式和脚本内嵌，并保留 Three.js 的 MIT 许可。分文件版的 index.html 需通过 HTTP 服务打开。

## 代码导览

- src/game.ts 管理地点、词根、音变、进度、答案验证和存档恢复。
- src/world.ts 与 src/sea.ts 负责群岛几何、海面着色器、光照、镜头与拾取。
- src/art.ts 生成纳拉字形、插画与图标。src/sound.ts 负责非音乐音效。
- src/main.ts 和 src/style.css 负责田野笔记、各幕交互和界面。
- tests/ 包含纯逻辑测试与浏览器通关测试。scripts/offline.mjs 封装离线文件。
