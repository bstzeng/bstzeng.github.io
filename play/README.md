# 掌上遊樂場

手機、平板的短篇遊戲合集。每款遊戲一個資料夾，只有 `index.html` 和 `main.js`。

- `kit/kit.js`：畫布、觸控、迴圈、音效、選單、暫停、結算、最高分。用 `boot({...})` 啟動。
- `kit/kit3d.js`：3D 遊戲的渲染器、燈光、粒子。
- `kit/cards.js`：撲克牌和籌碼。
- `games.js`：目錄清單。新增遊戲時加一行，並放一張 `thumbs/<slug>.jpg`。
- `kit/new.sh slug 標題 描述 [3d]`：產生新遊戲的 `index.html`。

成績存在 `localStorage`，鍵名以 `play.` 開頭。
