# 漸進式腹膜透析｜啟動與增量評估

成人 incremental PD 的臨床決策輔助工具：判斷透析需求、評估低劑量起始適用性、追蹤何時增量，並估算 renal／peritoneal weekly Kt/V。

線上版：https://yht5582-source.github.io/incremental-pd-clinical-guide/

## 檔案

- `index.html`：頁面與樣式
- `app.js`：評估與計算引擎（`PD.evaluate`、`PD.calculate`）及介面
- `tests.cjs`：引擎與標記測試，執行 `node tests.cjs`

純靜態網站，推送到 `main` 後由 GitHub Pages 發布。更新 `app.js` 時請一併修改 `index.html` 內的 `?v=` 版本號。

## 使用限制

本工具僅供決策輔助，實際處方由醫師確認。頁面標示的警訊門檻屬院內操作草案，未經前瞻性驗證。輸入資料只在瀏覽器記憶體運算，不上傳也不保存。
