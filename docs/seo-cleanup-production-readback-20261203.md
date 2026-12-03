# 內容精簡正式站讀回

2026-12-03（Asia/Taipei），PR #163 於 12:41 合併到 `688d2e7`。合併前 preflight、UIUX browser evidence、Lighthouse Preview 三個必要檢查均成功。

Cloudflare 已完成部署，正式 sitemap 為 178 個頁面 URL；四個承接／新建頁回傳 200，抽查合併來源正確回 301。部署後 readback、production browser、Final Live Crawl browser 檢查通過，但 SEO parity 仍硬性要求所有英文代表頁都有 zh alternate，導致 job 在部署完成後被標為 failure。

核准的計畫已移除 `/zh/layout-guides/10x10-bedroom-layout/`，因此其英文保留頁只應輸出 en、x-default，不可把承接頁冒充翻譯。本次僅修改這個代表頁在新版本上預期的 hreflang 集合；部署前舊版仍要求原有 zh、en、x-default。其餘代表頁維持原規則，不降低 canonical、狀態碼、sitemap、H1、JSON-LD 或 noindex 檢查。

另有尚待處理的公開快取：抽查 `/zh/blog/living-room-sewing-machine-feng-shui/`、`/zh/blog/living-room-air-purifier-outlet-cleaning-feng-shui/` 的原始 URL 仍回舊文章 200，帶 Age 與 `s-maxage=604800`；同一已移除路由加 release 查詢參數時來源回 404，任意不存在的新路由也回 404。這表示來源已刪除，但不能宣稱原始 URL 都已變 404。

本機 Cloudflare Wrangler OAuth 已過期且 refresh 失敗，未清除快取、未修改 Cloudflare 設定。完整部署完成狀態與快取結果以後續即時驗證為準；快取未清除前應列為未完成的線上收尾項目。
