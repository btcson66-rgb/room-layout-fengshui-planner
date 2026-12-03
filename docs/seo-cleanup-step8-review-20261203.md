# RoomFeng step8：preflight 修正與上線前覆核

日期：2026-12-03（Asia/Taipei）。工作目錄 `D:/room-layout-fengshui-planner-seo-cleanup`，分支 `seo-cleanup`。

**完整 npm run preflight 已通過；check_cleanup 為 0 ERROR、0 WARN。** 未 push、未部署；未在原工作目錄執行變更操作。原工作包與 ZIP 持續排除在 commit 和 build 之外。

## 1. Preflight 修正與自動執行檢查

### 本機完整檢查

只在家庭行事曆文章 H2「反光、聲音與電子螢幕」末尾新增使用者逐字提供的段落，未改動該文章其他內容／front matter。非空白字元由 **1,771 → 1928**，原有 **1,800** 字元下限未降低。

本次完整執行 package.json 的 preflight：amazon:preflight → check → build → audit:content → audit:headings → test:scripts → test:www-redirect → test:moving-os，整條命令 exit code **0**。

- Amazon 檢查通過；Astro check 0 errors、0 warnings（2 個既有 unused-parameter hints）。
- Build 189 頁；content audit **10,701 項、0 failed**。
- Heading audit：189 HTML、178 indexable documents，通過。
- Script tests **103/103**、www redirect **4/4**、Moving OS **26/26** 通過。
- 日誌：本機 `seo-cleanup/step8-preflight.log`。

### PR／push main／Cloudflare 是否自動執行

1. `.github/workflows/preflight.yml:7–9` 觸發為 pull_request、workflow_dispatch，`:49` 明確執行 **npm run preflight 整條命令**。PR 會完整跑；這支 workflow 沒有 push 觸發。
2. `.github/workflows/deploy-cloudflare-pages.yml:3–7` 的 push main 會觸發 Cloudflare 發布 workflow。它在 `:58`、`:60`、`:94`、`:96`、`:107` 分別跑 check、build、audit:content、audit:headings、test:www-redirect，成功後才到 `:126` 的 pages deploy。**本次字數稽核會自動執行，失敗會擋住這條部署流程。**
3. 但部署 workflow **不等同目前完整 preflight**：它沒有呼叫 npm run preflight，也沒有明確呼叫 amazon:preflight、test:scripts、test:moving-os；其中 Amazon 有另跑 refresh，但 refresh 不等於 preflight 的 check。舊註解只列四步，已落後 package.json。
4. 從其他管道直接在 Cloudflare 控制台發佈是否跑同一條命令，不能只靠 repo 推定；本次未查改外部設定。沒有把本機 preflight 通過說成所有發布管道都已驗證。

本次依要求只說明，**沒有修改 workflow 或發布設定**。

## 2. TODO(人工) 18 處核對

逐字搜尋原供稿 `seo-cleanup/content/new/balcony-layout-guide.md`，它只有 **1 個 literal TODO(人工)**，是實際陽台照片。原規格另有「示意平面圖 SVG 若可沿用則放入」的要求，但當時未落成第二個待辦；這是本次補上的項目，並非聲稱從原文找回一段不存在的 TODO。

補上不可見註解：「檢查原 8 篇陽台文章的示意平面圖（SVG）是否可沿用；可用者放在對應小節，否則補一張與本文示意尺寸一致的陽台配置圖。」沒有生成虛構照片／實測圖。

已逐一確認：陽台 **2 處**，plan.retitle_low_visibility 的 16 篇各 **1 處**，合計 **18 處**。

| # | 檔案：目前行號 | 待辦內容 |
|---|---|---|
| 1 | `src/content/blog/balcony-layout-guide.md:24` | TODO(人工): 補一張自家或實際案例的陽台照片，標出通道、排水孔與欄杆內側三個區域 |
| 2 | `src/content/blog/balcony-layout-guide.md:26` | TODO(人工): 檢查原 8 篇陽台文章的示意平面圖（SVG）是否可沿用；可用者放在對應小節，否則補一張與本文示意尺寸一致的陽台配置圖。 |
| 3 | `src/content/blog/bed-size-room-guide.md:22` | TODO(人工): 補一張實際房間照片或實測紀錄 |
| 4 | `src/content/blog/door-window-room-layout.md:21` | TODO(人工): 補一張實際房間照片或實測紀錄 |
| 5 | `src/content/blog/furniture-measurement-checklist.md:21` | TODO(人工): 補一張實際房間照片或實測紀錄 |
| 6 | `src/content/blog/home-office-bedroom-layout.md:32` | TODO(人工): 補一張實際房間照片或實測紀錄 |
| 7 | `src/content/blog/humid-bedroom-layout.md:21` | TODO(人工): 補一張實際房間照片或實測紀錄 |
| 8 | `src/content/blog/moving-furniture-checklist.md:21` | TODO(人工): 補一張實際房間照片或實測紀錄 |
| 9 | `src/content/blog/rental-room-feng-shui-fixes.md:21` | TODO(人工): 補一張實際房間照片或實測紀錄 |
| 10 | `src/content/blog/renter-no-drill-storage.md:20` | TODO(人工): 補一張實際房間照片或實測紀錄 |
| 11 | `src/content/blog/room-circulation-width-guide.md:21` | TODO(人工): 補一張實際房間照片或實測紀錄 |
| 12 | `src/content/blog/room-layout-faq.md:21` | TODO(人工): 補一張實際房間照片或實測紀錄 |
| 13 | `src/content/blog/room-layout-mistakes.md:21` | TODO(人工): 補一張實際房間照片或實測紀錄 |
| 14 | `src/content/blog/sleep-quality-bedroom-layout.md:21` | TODO(人工): 補一張實際房間照片或實測紀錄 |
| 15 | `src/content/blog/sofa-bedroom-layout.md:21` | TODO(人工): 補一張實際房間照片或實測紀錄 |
| 16 | `src/content/blog/student-room-layout-guide.md:21` | TODO(人工): 補一張實際房間照片或實測紀錄 |
| 17 | `src/content/blog/tatami-platform-bedroom.md:21` | TODO(人工): 補一張實際房間照片或實測紀錄 |
| 18 | `src/content/blog/under-bed-storage-feng-shui.md:22` | TODO(人工): 補一張實際房間照片或實測紀錄 |

## 3. 未修改 origin/main 與候選版本頁數核對

基底 SHA：`318e92dcbac96fb60d5253c5e1dff514982e8758`。在被排除的 `seo-cleanup/node_modules/baseline-origin-main/` 匯出這個 ref 的完整 tracked 快照，沒有切換、reset 或修改任何 checkout。package.json 與 lockfile 與候選一致，沿用同一份已安裝相依套件；在快照內實際執行 npm run build，exit 0，**528 頁**、933 條轉址。這次計數以兩邊實際 dist/*.html 的完整清單為準，並非引用舊報告數字。

### 四組前後頁數

`/zh/ 文章` 僅計 src/content/blog 對應的文章 URL；blog 索引／分頁、分類、工具及格局指南歸 `/zh/ 其他頁面`。404.html 等非 zh/en 路由歸其他。

| 分組 | 基底 | 目前 | 差異 |
|---|---:|---:|---:|
| /zh/ 文章 | 411 | 92 | -319 |
| /zh/ 其他頁面 | 58 | 38 | -20 |
| /en/ | 50 | 50 | +0 |
| 其他 | 9 | 9 | +0 |
| **總計** | **528** | **189** | **−339** |

**/en/ 不僅都是 50 頁，兩邊 URL 集合也完全相同。** 其他 9 頁也沒有頁數差異。

### 數學對帳

```text
528 − 移除 112 − 合併 217 + 新建 1 − 自動減少分頁 11 = 189
```

- `/zh/ 文章`：411 − merge 208 − remove 112 + create 1 = **92**。
- `/zh/ 其他頁面`：58 − merge 9 − blog 分頁 7 − 分類分頁 4 = **38**。
- 因此計畫本體減少 **328** 頁，另外因文章集合縮小自然減少 **11** 個分頁；沒有未解釋差額。

### 9 個非 blog 合併頁逐頁列出

| 原 URL | plan 承接 URL |
|---|---|
| `/zh/bed-facing-door-feng-shui/` | `/zh/blog/bed-facing-door-feng-shui/` |
| `/zh/bedroom-feng-shui-layout/` | `/zh/feng-shui-bedroom-checker/` |
| `/zh/layout-guides/10x10-bedroom-layout/` | `/zh/layout-guides/3x3m-bedroom-layout/` |
| `/zh/layout-guides/10x12-bedroom-queen-desk/` | `/zh/layout-guides/3x3-6m-bedroom-layout/` |
| `/zh/layout-guides/300-sq-ft-studio-layout/` | `/zh/studio-apartment-layout/` |
| `/zh/layout-guides/narrow-bedroom-layout/` | `/zh/blog/long-narrow-bedroom-layout/` |
| `/zh/mirror-facing-bed-feng-shui/` | `/zh/blog/mirror-facing-bed-bedroom/` |
| `/zh/room-layout-matcher/` | `/zh/room-size-layout-templates/` |
| `/zh/small-space-layout-vault/` | `/zh/room-size-layout-templates/` |

### 額外的 11 個分頁逐頁列出

| 不再產生的 URL | 原因 |
|---|---|
| `/zh/blog/3/` | 文章 411 → 92；每頁 50 篇，9 頁 → 2 頁。 |
| `/zh/blog/4/` | 文章 411 → 92；每頁 50 篇，9 頁 → 2 頁。 |
| `/zh/blog/5/` | 文章 411 → 92；每頁 50 篇，9 頁 → 2 頁。 |
| `/zh/blog/6/` | 文章 411 → 92；每頁 50 篇，9 頁 → 2 頁。 |
| `/zh/blog/7/` | 文章 411 → 92；每頁 50 篇，9 頁 → 2 頁。 |
| `/zh/blog/8/` | 文章 411 → 92；每頁 50 篇，9 頁 → 2 頁。 |
| `/zh/blog/9/` | 文章 411 → 92；每頁 50 篇，9 頁 → 2 頁。 |
| `/zh/category/feng-shui/2/` | 分類 125 → 32 篇；3 頁 → 1 頁。 |
| `/zh/category/feng-shui/3/` | 分類 125 → 32 篇；3 頁 → 1 頁。 |
| `/zh/category/living-room/2/` | 分類 52 → 9 篇；2 頁 → 1 頁。 |
| `/zh/category/room-planning/2/` | 分類 53 → 14 篇；2 頁 → 1 頁。 |

沒有標籤頁或英文頁的額外增刪；未為這些自然減少的分頁擅自新增 plan 外轉址。

全量逐頁差異共有 **341 筆（340 個消失 URL、1 個新 URL）**，扣除新增後淨減 339。每筆都有 action／分頁原因與承接 URL，見 [逐頁 CSV](seo-cleanup-step8-page-diff-20261203.csv)。**對不上的頁面：0。**

## 4. 429 筆人工覆核摘要與所有裁量項目

### 依類型分組

| 類型 | 筆數 | 處理 |
|---|---:|---|
| 審核文章清單 | 321 | 321 = 208 merge + 112 remove 清理，另 1 筆保留 blog 同名誤報。 |
| 文章 relatedPosts／relatedTools 等裸 slug | 72 | 72；依映射替換／移除／轉工具引用並去重，另含 6 筆保留 blog 同名誤報。 |
| 動態規則與工具頁引用 | 4 | 4；改用實際 href（含錨點）與 rule.id。 |
| 庫存文章叢集 | 1 | 1；更新叢集清單。 |
| 中文指南的路由與導覽 | 11 | 11；四個合併路由的入口／導覽與不可達分支清除。 |
| 保留的英文路由識別碼 | 19 | 19；全部確認保留，不刪英文頁。 |
| 移除頁的導流卡片 | 1 | 1；移除指向已刪頁的精選卡片。 |
| **合計** | **429** | 1 個 remove 連結項目 + 428 個裸 slug 項目。 |

最終 26 個保留提示逐一確認為：6 個文章 relatedPosts + 1 個審核清單中的有效 blog 同名引用（合計 **7**）、**19** 個英文識別碼。其餘 **403 筆**已修正／移除失效引用。沒有待猜測的中文壞連結。

原 [429 筆 CSV](seo-cleanup-link-review-20261203.csv) 已加入可篩選的類型欄；原始行號、原始項目與逐項處理欄均保留。

### 保守做法／實作判斷逐條列出

1. **保守處理｜src/content/blog/living-room-family-calendar-feng-shui.md**：step7 的 1,771 字元文章先保留、不轉址、不放寬門檻；step8 改為加入本次使用者逐字提供的段落。 依據：供稿鎖定原則；本次明確補文指示。
2. **保守處理｜src/content/blog/bedroom-ceiling-fan-feng-shui.md**：plan 外且基底不存在的 bedroom-window-condensation-feng-shui 連結拆成純文字，移除 relatedPosts；沒有猜測新頁／轉址。 依據：不自創 plan 外的承接頁。
3. **保守處理｜src/content/blog/kitchen-upper-cabinet-feng-shui.md**：plan 外且基底不存在的 kitchen-range-hood-feng-shui 連結拆成純文字，移除 relatedPosts；沒有猜測新頁／轉址。 依據：不自創 plan 外的承接頁。
4. **保守處理｜分類 bathroom**：實際保留 4 篇，工作包註解預估 5 篇；保留原分類與實際動態數量，沒有為湊數移動文章。 依據：plan URL 與實際 front matter 優先。
5. **保守處理｜分類 small-room**：實際保留 2 篇，工作包註解預估 4 篇；保留原分類與實際動態數量，沒有為湊數移動文章。 依據：plan URL 與實際 front matter 優先。
6. **實作判斷｜src/content/blog/bedroom-hair-straightener-cleaning-feng-shui.md**：依供稿允許的分類調整，選現有 bedroom 分類；slug／URL 不變。 依據：文章路由與 category 無關。
7. **實作判斷｜src/content/blog/balcony-layout-guide.md**：新文章 category 沿用陽台來源文章的 feng-shui，未另造分類。 依據：沿用原來源分類。
8. **實作判斷｜src/content/blog/balcony-layout-guide.md**：新文章 tags 選陽台配置、曬衣、收納；是模板 metadata 的選擇，並非另寫內文。 依據：沿用文章題目與內容中的詞。
9. **實作判斷｜src/content/blog/balcony-layout-guide.md**：新文章 relatedPosts 選 small-room-storage-zones、laundry-room-feng-shui、renter-no-drill-storage。 依據：使用仍存在、與陽台收納／曬衣相關的保留文章。
10. **實作判斷｜所有 content/merge 的參考資料候選**：參考資料曾用與新增段落至少 3 個中文字二字組重合做初篩，再刪未搬入數字句及重複來源。這是我自定的初篩方式，並非工作包明訂標準；176 筆實際處理記錄全部附在裁量 CSV。 依據：工作包要求只保留相關候選、移除未搬入數字、避免重複；自定初篩需透明列報。
11. **保守處理｜共用圖片／元件**：未發現需要另刪的來源專用 public 圖；英文頁、付費區或其他頁仍使用的共用圖／元件保留。 依據：不能因中文來源合併而誤刪共用資產。
12. **實作判斷｜src/pages/zh/rental-room-layout.astro**：供稿指定的 H2 由 MovingOsContextCta 的 heading 產生，因此新增內容插在該元件前。 依據：對應實際渲染的標題位置，不改供稿標題。
13. **實作判斷｜src/pages/zh/blog/[slug].astro**：FAQ 解析同時支援原有粗體 Q 與新增 H3，保留可見文字，移除六題上限以納入新增題目。 依據：FAQPage 應與實際新增 FAQ 一致。
14. **實作判斷｜relatedPosts／relatedTools**：合併到工具的 relatedPosts 改放 relatedTools；保留完整小節錨點，移除重複與指向自身的項目。 依據：工具路徑不能冒充文章 slug。
15. **實作判斷｜src/content/blog/moving-furniture-checklist.md**：同分類只剩一篇，原有補相關文章機制不足；保留 room-circulation-width-guide 並加 furniture-measurement-checklist。 依據：兩篇皆為 keep，且與家具搬運／量測相關。
16. **實作判斷｜src/pages/zh/blog/[slug].astro**：faq 分類頁 noindex,follow 仍可作為 FAQ 文章的真實分類連結；未刪除該分類頁。 依據：noindex 不等於頁面不存在，也不是禁止 follow。
17. **實作判斷｜src/components/BaseHead.astro、Layout.astro**：讓 zh alternate 可省略；失去中文翻譯的英文頁刪 zh，x-default 回到英文自身，不把承接頁稱為翻譯。 依據：供稿 hreflang 規則。
18. **實作判斷｜src/pages/zh/layout-guides/[slug].astro**：刪四個合併路由的資料／入口／兄弟導覽與不可達分支，只生成兩個保留路由。 依據：共用動態模板無法靠刪單一同名檔案完成。
19. **實作判斷｜src/data/redirects.mjs**：將指定 apply_redirects.py 的 906 條最終結果寫回真正來源，保留原 postbuild 產生器與格式／目標檢查。 依據：不能只改 dist 一次性輸出。
20. **實作判斷｜seo-cleanup/run-rewrite.py（未提交）**：跳過 redirects.mjs、demandConsolidation.mjs、searchDemandPolicy.mjs 的結構化識別碼；它們不是導覽連結。 依據：避免把 from 識別碼改成目的地、破壞轉址表；歷史資料不作現行輸出來源。
21. **實作判斷｜Header.astro、Footer.astro、src/i18n/en.ts**：原腳本把相對 import 的 /zh 尾段誤判成網址；還原三個 import，再在本機執行器加入 URL 左邊界限制。 依據：修正腳本誤判，不改模組語意；提供的工具原檔維持。
22. **實作判斷｜scripts/content-quality-audit.mjs 與六個既有測試**：按已核准刪頁更新 8 個指南、4 個 Product、189 HTML／178 sitemap URL 與 244 個退休轉址的斷言；否定句不保證畫質不當成承諾。 依據：讓舊測試驗證新拓撲；字數門檻未降低。
23. **實作判斷｜src/content/blog/bedroom-wardrobe-door-opening-clearance-feng-shui.md**：將既有床頭支撐文字連到保留的 bed-head-against-wall，未新增敘述。 依據：補足原稽核要求的有效相關連結，不增加填充內容。
24. **實作判斷｜src/content/blog/balcony-layout-guide.md**：第二個人工 TODO 記錄原圖示規格尚未落成的 SVG 示意平面圖要求；不是聲稱工作包原有第二個 literal TODO。 依據：原供稿只有一個 TODO；本次明確要求補成陽台兩個待辦。

上述 24 項之外，另附 **176 筆參考資料的逐條採用／略過／刪句記錄**（採用 68 條、略過 43 條、刪句 65 次），以及 **26 筆裸 slug 保留判斷**。全部 226 項合併於 [完整裁量 CSV](seo-cleanup-step8-judgments-20261203.csv)，包含每項原文、位置與原因。沒有把自定的參考資料初篩判準說成使用者規格。

## 5. 本機預覽

已以隱藏背景程序啟動 Astro preview，只監聽 **127.0.0.1:4321**；下列四頁逐一 HTTP 請求皆為 200。這是本機預覽，沒有公開部署。

- [small-room-storage-zones](http://127.0.0.1:4321/zh/blog/small-room-storage-zones/) — HTTP 200
- [bed-head-against-wall](http://127.0.0.1:4321/zh/blog/bed-head-against-wall/) — HTTP 200
- [kitchen-countertop-zoning-feng-shui](http://127.0.0.1:4321/zh/blog/kitchen-countertop-zoning-feng-shui/) — HTTP 200
- [balcony-layout-guide](http://127.0.0.1:4321/zh/blog/balcony-layout-guide/) — HTTP 200

PID／日誌保留在未提交的 seo-cleanup/step8-preview.pid、step8-preview.log。

## check_cleanup.py 完整輸出

```text
plan：auto 12、create 1、keep 130、merge 217、noindex 2、remove 112

== _redirects ==
INFO  靜態 906 條、動態（* 或 :placeholder）0 條
OK    沒有重複的來源
OK    217 個合併頁都 301 到正確目的地
OK    沒有轉址鏈，也沒有轉到已合併／移除頁的規則

== 頁面是否存在（build 輸出） ==
OK    133 個保留／新建／noindex 頁都在
OK    329 個合併／移除頁都已不在 build 裡

== noindex ==
OK    noindex 設定符合清單

== 站內連結（含 canonical、hreflang、JSON-LD、RSS、sitemap） ==
INFO  掃了 194 個檔案
OK    沒有連到合併／移除頁的連結

== 合併小節錨點（站內連結會帶 #錨點 連過去） ==
OK    所有合併小節的錨點都找得到

== sitemap ==
INFO  2 個 sitemap 檔、179 個網址
OK    sitemap 裡沒有合併／移除／noindex 網址

結果：0 個 ERROR、0 個 WARN
```

提交訊息：`step8: preflight fix and review`。本報告提交後會再次執行指定 check_cleanup 命令，於交付訊息貼出最終完整輸出；若輸出不同，會先處理再交付。
