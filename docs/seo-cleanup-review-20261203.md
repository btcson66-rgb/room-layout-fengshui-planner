# RoomFeng 內容精簡覆核

> 後續狀態：step8 已補文並通過完整 preflight，TODO 已核對為 18 處；本檔保留 step7 當時的歷史結果。最新核對見 [step8 覆核](seo-cleanup-step8-review-20261203.md)。

日期：2026-12-03（Asia/Taipei）

指定清理驗收：**0 ERROR、0 WARN，錨點 WARN 0**。分支 `seo-cleanup`，只在本機提交，未 push、未部署。

額外 repo preflight **仍未通過**：指定改寫後的家庭行事曆文章為 1,771 非空白字元，舊檢查要求至少 1,800，因此 characters／expanded-depth 兩項失敗。依「不要改寫已提供內容」與保守原則，保留這篇 keep 頁、保留指定文案、不轉址，沒有加填充文字或放寬字數門檻。此分支不可宣稱已通過完整發布檢查。

## 1. Repo 結構摘要（步驟 0）

### Fetch 與分支檢查

- 已執行 `git fetch origin`。原分支 `codex/roomfeng-affiliate-unlimited-rotation-20260902` 比 fetch 後的 `origin/main` **落後 278、超前 0**。
- 最新基底：`318e92d`（2026-11-23 的 main commit）。原工作目錄的分支未切換。
- 已執行使用者指定的 `git worktree add -b seo-cleanup ../room-layout-fengshui-planner-seo-cleanup origin/main`。
- 新工作目錄：`D:/room-layout-fengshui-planner-seo-cleanup`；分支 `seo-cleanup`。
- App worktree 工具兩次無法辨識 sourceRoot，因此改用原生 Git。沒有因此改動舊 checkout 的來源檔。

### 工作包排除檢查

- 已完整複製原工作目錄的 `seo-cleanup/` 到新 worktree 根目錄。
- `.git/info/exclude`（Git common dir 的本機排除規則）已有 `/seo-cleanup/`、`/roomfeng-seo-cleanup.zip`；新 worktree 的 git status 不列出工作包。
- ZIP 原件仍在 Downloads，沒有 commit。git ls-files 不含工作包或 ZIP；dist 也沒有 seo-cleanup/。
- 已完整重讀 CODEX_TASK；沒有把任何要求外部部署／帳號設定的文字當成本次授權。實際範圍由使用者指示與 plan.json 決定。

### 新 worktree 基準 build 與來源檢查

- `npm ci` 成功，package.json／lockfile 未更動。
- 改檔前 `npm run build` 成功：**528 頁、933 條轉址**。輸出 dist/；安裝及基準 build 日誌在本機 seo-cleanup/。
- 已重建全部 474 筆網址對照。keep／merge／remove 合計 459 筆，缺檔 **0**；三組分別為 **保留 0、合併 0、移除 0**。
- 陽台新文章當時不存在屬 create，並非缺檔。分類、文章列表與格局指南是動態路由，不能用「一個網址必須有一個同名檔案」判斷缺檔。

### 內容／路由／錨點結構

- 文章：src/content/blog/*.md，YAML front matter + Markdown；411 篇原始文章精簡後為 92 篇。
- Schema：src/content.config.ts；欄位 title、description、date、updated、category、tags、keywords、relatedTools、relatedPosts、noindex、howToName、howToSteps、howToTotalTime、plans、structure。
- src/pages/zh/blog/[slug].astro 以 collection post.id 產生 /zh/blog/檔名/。
- /zh/ 工具／落地頁依 src/pages/zh/*.astro 路由；格局指南由 src/pages/zh/layout-guides/[slug].astro 的 guides 與 getStaticPaths 產生。
- Markdown 使用 @astrojs/markdown-satteri；標題 ID 由其 github-slugger 規則產生。Astro 段落也使用同一套 renderer 轉 HTML，保留 H2/H3 文字與 ID；link-map 的錨點完全不需改動。
- `_redirects` **不是 public/ 靜態來源檔**：src/data/redirects.mjs → scripts/postbuild-redirects.mjs → dist/_redirects，由 package.json 的 postbuild 呼叫。已檢查 public/、src/data/、scripts/、astro.config.mjs、package.json 及 dist/。
- Sitemap：astro.config.mjs 的 @astrojs/sitemap + reviewReady 清單；scripts/sitemap-lastmod.mjs 與 postbuild-sitemaps.mjs 補 lastmod／robots Sitemap 列。
- 文章索引／分類：src/pages/zh/blog/[...page].astro、src/pages/zh/category/[category]/[...page].astro，從 collection 及內容品質清單分頁產生。
- 相關文章：relatedPosts／relatedTools 經文章模板解析，分類不足時依原有規則補相關文章；本次修正移除／合併造成的關聯項目與帶錨點 href。
- RSS、站內搜尋索引：未找到產生器／路由；沒有新增。
- llms.txt：public/llms.txt 靜態檔，連結已改成保留承接頁。
- 最終 build：**189 HTML 頁**；sitemap-0.xml 有 **178 個頁面 URL**。check_cleanup 會連 sitemap-index 的 1 個子 sitemap URL 一起計數，所以它顯示 179 個網址，兩者口徑不同。

## 2. 每個步驟的 commit

| 步驟／commit 訊息 | hash | 變更檔數（含刪除） | 刪除檔數 |
|---|---|---:|---:|
| step1: merge content | `cd45c20` | 266 | 213 |
| step2: create balcony guide | `408c018` | 1 | 0 |
| step3: remove pages | `b0bb570` | 112 | 112 |
| step4: redirects | `1d6c948` | 1 | 0 |
| step5: links and noindex | `d740404` | 116 | 0 |
| step6: rewrites, titles, category intros | `0894684` | 23 | 0 |
| step7: validation and review | `725cbb3` | 18 | 0 |

步驟 0 為唯讀來源調查與 build，沒有為它建立空 commit。步驟 1 的 217 個網址包含共用動態模板中的路由項目，所以刪除的網址數不等於刪除的實體檔數。

## 3. 找不到原始檔的網址，以及處理

**保留：0；合併：0；移除：0。** 沒有缺檔需要猜測處理。

委託包內的 58 個合併目標都已處理，其中部分明訂只刪來源／轉址、部分只加 FAQ；陽台目標在步驟 2 新建。217 個 merge 來源及 112 個 remove 來源已依計畫刪除／移除動態入口。130 個 keep URL 保留，原有文章發布 date 全數未改；有新內容的承接文章 updated 更新為 2026-12-03。

圖片：文章圖多由 front matter 的 plans 與共用 SVG 元件產生，未找到需要另刪的來源專用 public 圖片；英文頁、付費區仍在用的圖片／元件全部保留。

## 4. apply_redirects.py 報告及人工確認

| 項目 | 條數 |
|---|---:|
| 原規則 | 933 |
| 改目的地 | 439 |
| 刪除：目的地是 remove | 244 |
| 刪除：來源是 merge（重加） | 0 |
| 刪除：來源是 keep | 0 |
| 刪除：來源是 remove | 0 |
| 重複來源 | 0 |
| 迴圈 | 0 |
| 新增 merge 轉址 | 217 |
| 最終規則 | **906** |

已先用工作包 apply_redirects.py 處理基準 build 的實際轉址檔，將結果回寫到真正來源 src/data/redirects.mjs；最終 postbuild 再產出並驗證 dist/_redirects。沒有只改一次性輸出。

439 個舊目的地都展平到保留／新建承接頁；244 個以 remove 頁為目的地的舊規則刪除後保留 404，沒有猜測新目標。「來源是保留頁」與「迴圈」人工確認項目均為 0。

全部 **900 筆規則變更**列於 [逐條轉址覆核 CSV](seo-cleanup-redirect-review-20261203.csv)，包含每個原目的地與新目的地；完整工具原始輸出另保留在未提交的工作包目錄。

## 5. rewrite_links.py 報告及剩餘人工處理

- 已先預覽再寫入：52 個檔案、合併頁連結改寫 105 處、移除頁拆連結 1 處、舊轉址連結改寫 26 處。
- 腳本列出：**1 個無法自動處理的 remove 連結 + 428 個裸 slug 項目**。全部逐條覆核記錄在 [429 筆連結人工處理 CSV](seo-cleanup-link-review-20261203.csv)，保留當時原始行號及處理方式。
- relatedPosts：合併到文章就換 slug；合併到工具／落地頁就轉入 relatedTools；remove、自身連結刪掉，並去重。審核清單重建為 92 篇現存文章。
- 浴室精選列表的 bathroom-mirror-condensation-feng-shui 卡片移除，沒有留下缺少 href 的無效卡片。
- 轉址來源與歷史 demandConsolidation／searchDemandPolicy 的識別碼不屬於導覽連結，執行器明確排除這三個資料檔。歷史映射不再當成現行轉址來源，現行來源只有 redirects.mjs。
- 工具原本會把相對 import 的 ../i18n/zh 誤認成 /zh/ 舊網址；已還原三個 import，執行器加上 URL 左邊界限制。這些修正只在被排除的執行器內，不改提供的三支工具原檔。
- 最終再預覽：**0 個檔案需改寫、0 個合併頁／移除頁／舊轉址連結需修正**。
- 最終裸 slug 提示 26 筆逐條確認保留：**7 筆是保留的 blog slug 與被合併工具同名而誤報；19 筆是有效 /en/ 路由識別碼**。並非未處理的 /zh/ 壞連結。
- /zh/category/faq/、/zh/category/tutorial/ 保留並 noindex,follow，排除 sitemap。分類文章數由現存集合動態計算。

### hreflang 與 Layout Vault 推銷句／按鈕修改位置

- `src/pages/zh/layout-guides/[slug].astro:30` — 兩個中文保留指南共用的推銷句換成核准範本句；刪除免費配對舊按鈕及 Layout Vault 銷售按鈕。
- `src/pages/en/small-space-layout-vault.astro:28` — hreflang：已合併中文對應不再宣告 zh；x-default 對該頁回到英文自身。
- `src/pages/en/room-layout-matcher.astro:17` — hreflang：已合併中文對應不再宣告 zh；x-default 對該頁回到英文自身。
- `src/pages/en/layout-guides/[slug].astro:40` — hreflang：已合併中文對應不再宣告 zh；x-default 對該頁回到英文自身。
- `src/config/products.ts:52` — 中文銷售路徑指向範本庫，英文銷售路徑保留。
- `src/config/products.ts:53` — 中文預覽路徑指向範本庫，英文預覽路徑保留。

兩個保留指南使用共用模板，新句逐字為「想用你的實際房間試試嗎？到 5坪房間設計範本 比較 3～8 坪的睡眠、讀書、收納配置。」連結標籤與來源指定相同。Header／Footer 沒有指向中文銷售頁的推銷按鈕需刪。英文銷售頁、購買平台連結、授權驗證與付費區功能保留；build 中再檢查未留下把範本庫稱作 Layout Vault 的中文推銷連結。

### 規格外或矛盾項目（保守處理）

1. 指定家庭行事曆改寫使原始碼字數降到 1,771，與舊 1,800 門檻衝突：保留文章與指定文字，不轉址、不加字、不降低門檻。preflight 兩項失敗公開回報。
2. baseline 保留文章還有兩個 plan 外的舊壞連結：bedroom-window-condensation-feng-shui、kitchen-range-hood-feng-shui。保留可讀文字、拆除失效連結並移除 relatedPosts 識別碼；沒有建立頁面或轉址。
3. 分類導讀工作包註解中的預估分類篇數，部分與實際 front matter 不同：浴室實際 4、小房間實際 2。沒有自行搬分類來湊數；讀者看到的列表使用實際數量。離子夾分類依改寫規格從 feng-shui 改 bedroom，URL 不變。
4. 刪除中文銷售頁／四個中文格局來源後，舊測試的 12 個雙語指南、至少 5 個 Product、528／518 路由與歷史轉址目標斷言不再適用：已改為新計畫的 8 個保留雙語指南頁、4 個 Product、189／178 路由，仍驗證所有保留頁的 schema、幾何、路由、圖片與轉址不成鏈。

## 6. 步驟 6 沒能套用的項目

**沒有。** 5 篇改寫、16 篇標題／指定 H1 與 description、10 個分類導讀全部套用；導讀只在分類第 1 頁顯示，位於原短說明之下、文章列表之上。原文章未指示更改的 H1、description、數字維持；新導讀保留所提供的文字與連結。

陽台文章的參考資料依來源檔既有的完整標題／網址補齊，沒有另找或捏造網址。所有 keep 的發布日期不變；link-map.json 原檔及所有錨點均不需調整。

## 7. 所有 TODO(人工) 位置

共有 17 處（含 16 篇低曝光文的原創素材 TODO 及陽台文既有 TODO）：

- `src/content/blog/balcony-layout-guide.md:24` — <!-- TODO(人工): 補一張自家或實際案例的陽台照片，標出通道、排水孔與欄杆內側三個區域 -->
- `src/content/blog/bed-size-room-guide.md:22` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->
- `src/content/blog/door-window-room-layout.md:21` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->
- `src/content/blog/furniture-measurement-checklist.md:21` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->
- `src/content/blog/home-office-bedroom-layout.md:32` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->
- `src/content/blog/humid-bedroom-layout.md:21` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->
- `src/content/blog/moving-furniture-checklist.md:21` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->
- `src/content/blog/rental-room-feng-shui-fixes.md:21` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->
- `src/content/blog/renter-no-drill-storage.md:20` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->
- `src/content/blog/room-circulation-width-guide.md:21` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->
- `src/content/blog/room-layout-faq.md:21` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->
- `src/content/blog/room-layout-mistakes.md:21` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->
- `src/content/blog/sleep-quality-bedroom-layout.md:21` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->
- `src/content/blog/sofa-bedroom-layout.md:21` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->
- `src/content/blog/student-room-layout-guide.md:21` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->
- `src/content/blog/tatami-platform-bedroom.md:21` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->
- `src/content/blog/under-bed-storage-feng-shui.md:22` — <!-- TODO(人工): 補一張實際房間照片或實測紀錄 -->

## 8. check_cleanup.py 完整輸出

執行命令：

```text
python seo-cleanup/tools/check_cleanup.py --plan seo-cleanup/data/plan.json --redirects dist/_redirects --build-dir dist --link-map seo-cleanup/data/link-map.json
```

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

### 三個承接頁抽查

small-room-storage-zones、bed-head-against-wall、kitchen-countertop-zoning-feng-shui：新增 H2/H3 位置正確；追加 FAQ 各只出現一次、都在 FAQPage JSON-LD；參考資料沒有重複條目。另檢查全部新增的 52 題 FAQ 均已進入對應 FAQPage，所有供稿附錄標題都存在於輸出。

### 額外 repo 檢查

- 最終 npm run build：通過，189 頁，906 條規則。
- Astro check：0 errors、0 warnings（僅原有未使用參數提示；以本機最後日誌為準）。
- npm run test:scripts：**103/103 通過**。
- npm run audit:headings：189 HTML、178 indexable documents，通過。
- www redirect 測試：**4/4 通過**；moving-os 測試：**26/26 通過**。
- npm run preflight：Amazon 檢查、型別檢查與 build 通過；content audit 的 10,701 項中只剩家庭行事曆 source characters／expanded-depth 兩項失敗。後段檢查另行執行，未靜默略過。
- 工作包／ZIP 未 commit、未進 build；package／lockfile、部署 workflow、網域／Cloudflare／Analytics／AdSense 設定均未更動。

## 附加回報：原資料夾 233 筆未提交變更摘要（唯讀）

| 資料夾 | 檔數 | 唯讀判讀 |
|---|---:|---|
| repo 根目錄 | 1 | package.json 加入來源網址、事實、技術 SEO 與計算器稽核指令，擴大 preflight。 |
| public/ | 2 | favicon.svg 調整、新增英文 OG 圖。 |
| scripts/ | 6 | 品牌圖產生器與五個新增稽核／驗證資料檔。 |
| src/components/ | 4 | 聯盟商品卡欄位、語系 OG 圖、分析 consent 設定，以及新 ConsentBanner 與 Layout 掛載。 |
| src/content/blog/ | 203 | 文章參考資料、尺寸／示意說明、工具與延伸文章連結補充或修正。抽讀包含 EPA 來源與床頭／床尺寸的工具導流段落。 |
| src/data/ | 1 | 聯盟商品資料調整。 |
| src/lib/ | 1 | 聯盟 GA4 payload 擴充、tracking ID 與送達目的地驗證。 |
| src/pages/ | 9 | 中文工具／落地頁調整，包含表格水平捲動與窄螢幕尺寸限制。 |
| src/planner/ | 1 | 自訂家具名稱輸入增加可存取標籤。 |
| src/scripts/ | 3 | 聯盟事件追蹤、樑下計算的非有限值處理、書桌對門輸入上限與錯誤分支。 |
| src/styles/ | 1 | page-grid 子項 min-width: 0，改善表格造成的溢出。 |
| tests/ | 1 | 聯盟 GA4 事件欄位與送達行為測試調整。 |
| 合計 | **233** | **226 個已追蹤修改 + 7 個未追蹤檔。** |

這是差異內容的摘要判讀，不是對這些舊工作做完整驗收。收尾重新比對：233 筆 git status 的原始位元組完全一致；233 個檔案的 SHA-256 全部一致，**0 個內容差異**。未對舊工作目錄執行 stash、reset、checkout、clean 或 commit。
