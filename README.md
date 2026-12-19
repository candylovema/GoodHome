# 飛飛想 II · 百坪尊榮豪邸直售官網（GoodHome）

桃園市桃園區「飛飛想 II」百坪豪邸屋主直售專屬官網（同步 591 刊登物件編號 `S21417972`）。

## 物件重點
- **總價**：2,888 萬元（含 3 個平面車位，單價 28.61 萬/坪）
- **權狀坪數**：100.95 坪（主建物 46.47 坪 + 附屬建物 0.54 坪 + 公設 23.63 坪 + 3 平面車位 30.31 坪）
- **格局**：4 房 2 廳 3 衛 1 陽台（3 間獨立套房 + 1 房 + 專用露臺）
- **特色**：毛胚名師設計高檔裝潢、全屋原裝日立吊隱式冷暖空調、單純一層兩戶雙電梯大梯廳（同層兩戶均可售）、住商兩相宜
- **屋主直售**：馬先生 `0972-528-577 轉 4773433`（仲介勿擾）

## 部署架構（零建置純靜態網站）
本專案採純靜態 HTML / CSS / JavaScript 與本地最佳化圖檔，無須額外 Build 步驟：
- **GitHub Pages**：`Settings → Pages → Deploy from a branch → main / (root)`
- **Cloudflare Workers**：已配置 `wrangler.jsonc`（`name: "goodhome"`, `assets.directory: "."`），搭配 Cloudflare Builds 的 `Build command: None`、`Deploy command: npx wrangler deploy` 即可自動部署上線。
