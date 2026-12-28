# 下潛一萬米
整頁是一片海，往下捲＝下潛 0 → 10,935 公尺；48 種生物、每種 3 個可玩場景、24 個深度標尺。雙擊 index.html 即用（字型要連網，沒網路會換系統字）。

- 加／改生物：zones/z*.js（格式看 SPEC.md），查證寫在同名 .facts.md
- 深度標尺：zones/marks.js；背景與聲音：zones/env.js；引擎：engine.js；介面：style.css
- 改了岩壁要重跑 `node tools/bake.cjs`（產生 img/）
- 檢查：`node tools/check.cjs z3`；出圖：`node tools/render.cjs z3 [生物id]`
- 瀏覽器測試：`node tools/test.cjs pc`、`node tools/test.cjs m`；流暢度：`node tools/open.cjs`、`node tools/fps.cjs`（一次跑一支，電腦只有 8GB）
- 坑：畫布一律用 willReadFrequently（CPU 畫），用顯示卡畫反而只剩 1–3 張/秒
