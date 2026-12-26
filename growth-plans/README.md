# 備用上線方案

這裡放已經寫好、測過、還沒上線的改動。排程只看數據、說出該用哪一個方案；套用要由人下指令。

## 套用一個方案

1. 從最新的 `main` 開新分支，確認上一次部署已完成。
2. `node scripts/apply-growth-plan.mjs <字母> --check`：只檢查，不寫檔。
3. `node scripts/apply-growth-plan.mjs <字母>`：整批寫入，並記到 `releases.json`。任何一項不符就完全不動檔案。
4. `npm run build`，接著跑 `npm run check`、`npm run test:scripts`、`npm run audit:content`、`npm run audit:headings`、`npm run audit:us-seo`、`node scripts/release-build-authority.mjs`、`node scripts/seo-production-parity.mjs`。
5. 看一次手機與桌面畫面，開 PR，綠燈才合併，部署後確認網址 200 與 sitemap 數量。

`build` 和 `check` 不要同時跑，兩者會搶同一個快取資料夾。

## 檔案

- `plans.json`：方案清單。`notBefore`／`notAfter` 是可以套用的日期，`requires` 是前置方案，`runbook` 代表只有操作手冊。
- `<id>/plan.json`：`replacements`（原文必須剛好出現一次，或用 `linePrefix` 換整行）、`touch`（更新文章或工具頁的日期）、`addedRoutes`。
- `<id>/files/`：新檔案，路徑和 repo 相同。`{{DATE}}` 會換成套用日期；圖片原樣複製。
- `releases.json`：已套用的紀錄。頁數與 sitemap 的預期值由它算出，不要手改。

## 規則

- 一次最多 3 個新頁面。
- 改到方案引用的段落時，`growth-plans.test.mjs` 會失敗；同一個 PR 內把方案一起改好。
- 方案不得改動廣告碼、`ads.txt`、`robots.txt`、canonical、hreflang 與 noindex。

## 實拍照片

照片放在 repo 外面的資料夾，檔名是場景編號加字母，例如 `01-a.jpg`；數字填在同一個資料夾的 `數字.csv`。場景清單在 `src/data/fieldPhotoScenes.mjs`。

1. `node scripts/import-field-photos.mjs <資料夾> --check`：檢查檔名、尺寸與數字。
2. 逐張看過照片：捲尺讀數要和 `數字.csv` 一致，而且看不到臉、門牌、姓名、電話、證件或鑰匙。
3. `node scripts/import-field-photos.mjs <資料夾>`：縮圖、移除拍攝地點、寫入 `src/data/fieldPhotos.json`，並更新文章日期。
4. 建置與檢查同上，再開 PR。

只能放真的在現場拍的照片。AI 生成、圖庫或別人的照片都不能用「實拍量測」標示。原始照片不要放進這個 repo。
