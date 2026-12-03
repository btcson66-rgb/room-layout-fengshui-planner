# 內容精簡發布檢查修正

日期：2026-12-03（Asia/Taipei）。使用者已審核內容並授權發布到 main。

`git fetch origin` 後 main 仍為 `318e92d`，`git rebase --no-autostash origin/main` 無衝突。重新 build、完整 preflight、check_cleanup（0 ERROR、0 WARN）通過。

直接 `git push origin seo-cleanup:main` 被 GitHub 保護分支拒絕：必須 PR，且 preflight、UIUX browser evidence、Lighthouse Preview 三個檢查均成功。沒有關閉保護、使用管理員繞過或 force push，改走 PR #163。

PR 首輪的完整 npm preflight 已通過，但 workflow 額外執行的產品 Phase 3 測試仍要求已合併的中文銷售頁、免費配對頁、四個尺寸指南存在；UIUX Review 03 亦開啟已合併的中文 10x10 指南。這些斷言與已核准計畫衝突。本次只修驗證資料與測試，不改讀者內容、廣告、Analytics、購買功能或授權行為：

- 英文銷售頁與免費配對功能仍驗證原本規則；中文來源必須不存在且各自 301 到 `/zh/room-size-layout-templates/`。
- 六個英文尺寸指南維持；兩個中文 keep 指南必須有真實 layout IDs，四個中文 merge 指南則驗證精確承接轉址。
- Review 03、04 的中文指南樣本改為保留的 `/zh/layout-guides/3x3m-bedroom-layout/`，原有排版、H1、工具入口與溢出檢查維持。
- 發布 SEO parity 原本仍把上一波美國答案頁當成 pending transition（515 → 518），但線上已為 518、候選為 178。加入固定 `contentCleanup001`：由 `318e92d` 未改版 build 對照候選，精確登記新增 1、退出 sitemap 341。此清單不從線上動態放寬，英文 URL 不列入移除項目。
- SEO parity 部署前必須核對 518 → 178 的每個新增／移除 URL，部署後仍必須是 178，原本的 post-deploy 嚴格檢查維持。代表中文指南改驗 keep URL；已退出 sitemap 的歷史分類分頁不再當成仍須存在的歷史新增項目。
- 加入 transition 測試：移除項目唯一、全部為中文、包含兩個 noindex 分類與中文銷售頁，且精確對帳到 178。

本機檢查：完整 preflight 通過；產品三項路由回歸通過；Review 03 實際瀏覽器回歸通過；發布頁數 authority 通過；線上／候選 SEO parity 通過；US SEO 與 1,538 項算式驗證通過；產品幾何 16 項、授權隔離 8 項通過；cleanup 0 ERROR、0 WARN。雲端三項必要檢查在這個修正提交推送後重新執行，結果以 PR 即時狀態為準。

原資料夾 233 筆未提交變更只讀驗證，status 位元組與全部檔案 SHA-256 一致。`seo-cleanup/`、工作包 ZIP 與本機驗證產物不提交。推送前 main 快照另保存在排除目錄的 release-backups/。
