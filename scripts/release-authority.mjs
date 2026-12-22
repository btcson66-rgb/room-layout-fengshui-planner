/**
 * Current release authority for the RoomFeng static site.
 *
 * Update this manifest only when an intentional, reviewed route change has
 * provenance. Historical baselines remain in their original evidence files.
 */
import { CONTENT_CLEANUP_TRANSITION } from './content-cleanup-transition.mjs';
import { adsenseReviewNoindexPaths } from '../src/config/adsense-review.mjs';

export const ROOMFENG_RELEASE_AUTHORITY = Object.freeze({
  contentCleanup001: CONTENT_CLEANUP_TRANSITION,
  buildPages: 191,
  sitemapUrls: 161,
  // 2026-12-22 2027 農曆工具：入厝搬家選日、過年日期與大掃除排程；沒有網址被移除或轉址。
  lunarYear2027: Object.freeze({
    previousBuildPages: 189,
    previousSitemapUrls: 159,
    addedRoutes: Object.freeze(['/zh/lunar-moving-date-picker/', '/zh/lunar-new-year-cleaning-planner/']),
    removedRoutes: Object.freeze([]),
  }),
  // 2026-12-22 開門視線計算工具；部署前線上 sitemap 是 yearlyDirection001 之後的 158。
  doorwaySightline001: Object.freeze({
    previousBuildPages: 188,
    previousSitemapUrls: 158,
    addedRoutes: Object.freeze(['/zh/doorway-sightline-check/']),
    removedRoutes: Object.freeze([]),
  }),
  // 2026-12-22 年度方位專題：新增九宮方位圖工具與「財位怎麼找」長青文章；沒有網址被移除或轉址。
  // 部署前線上 sitemap 是 adsenseLowValue002 之後的 156。
  yearlyDirection001: Object.freeze({
    previousBuildPages: 186,
    previousSitemapUrls: 156,
    addedRoutes: Object.freeze([
      '/zh/blog/wealth-corner-study-corner-feng-shui/',
      '/zh/flying-star-floor-plan/',
    ]),
    removedRoutes: Object.freeze([]),
  }),
  // 2026-12-15 AdSense「缺乏價值的內容」整理：3 篇與房間配置主題無關的清潔文刪檔，
  // 301 到相近主題（src/data/redirects.mjs）。HTML 與 sitemap 各少 3 頁。
  adsenseLowValue002: Object.freeze({
    previousBuildPages: 189,
    previousSitemapUrls: 159,
    addedRoutes: Object.freeze([]),
    removedRoutes: Object.freeze([
      '/zh/blog/bathroom-washbasin-overflow-hole-cleaning-feng-shui/',
      '/zh/blog/bedroom-hair-straightener-cleaning-feng-shui/',
      '/zh/blog/living-room-projector-lens-cleaning-feng-shui/',
    ]),
  }),
  // Week 1 keeps the 19 documents live and removes only their sitemap entries.
  adsenseReviewWeek1: Object.freeze({
    previousSitemapUrls: 178,
    addedRoutes: Object.freeze([]),
    removedRoutes: adsenseReviewNoindexPaths,
  }),
  // 2026-12-03 內容精簡：217 合併、112 移除、1 新文章、2 分類 noindex。
  // 詳細覆核見 docs/seo-cleanup-review-20261203.md；已核准發布；部署狀態由線上 readback 驗證。
  // 2026-11-20 美國尺寸答案頁：新增 3 個英文答案頁（10x10 放得下 queen 嗎、10x12 放得下 king 嗎、
  // 300 平方英尺有多大），沿用 src/us-seo/answer-pages.ts 的資料模型。沒有任何網址被移除或轉址。
  // 部署前線上 sitemap 是 categoryHubs001 之後的 515；候選 sitemap 必須剛好多出下面三個網址。
  usAnswerPages002: Object.freeze({
    previousBuildPages: 525,
    previousSitemapUrls: 515,
    addedRoutes: Object.freeze([
      '/en/how-big-is-300-square-feet/',
      '/en/king-bed-in-10x12-room/',
      '/en/queen-bed-in-10x10-room/',
    ]),
    removedRoutes: Object.freeze([]),
  }),
  // 2026-11-10 分類拆分：feng-shui 的 166 篇依主題移到 living-room（51）與新增的
  // kitchen／bathroom／entryway 三個 Hub（50／35／30）。新增 3 個 Hub 網址；feng-shui
  // 文章由 291 降到 125 篇，分頁由 6 頁變 3 頁（少 /4/ /5/ /6/）；living-room 由 1 篇變
  // 52 篇，多出 /2/。淨變化：+3 −3 +1 = +1。
  categoryHubs001: Object.freeze({
    previousBuildPages: 524,
    previousSitemapUrls: 514,
    addedRoutes: Object.freeze([
      '/zh/category/bathroom/',
      '/zh/category/entryway/',
      '/zh/category/kitchen/',
      '/zh/category/living-room/2/',
    ]),
    removedPaginationRoutes: Object.freeze([
      '/zh/category/feng-shui/4/',
      '/zh/category/feng-shui/5/',
      '/zh/category/feng-shui/6/',
    ]),
  }),
  // 2026-10-19 需求閘門合併：下面暫停索引的 904 篇刪檔、改 301 到語意最近的保留文章
  // （src/data/demandConsolidation.mjs），sitemap 不變。
  demandConsolidation001: Object.freeze({
    previousBuildPages: 1428,
    redirectedBlogArticles: 904,
  }),
  // 2026-10-10 搜尋需求閘門：904 篇 GSC 3 個月需求不足的文章改 noindex 並移出 sitemap，
  // 文章索引／分類分頁因此少 36 頁。清單見 src/data/searchDemandPolicy.mjs。
  searchDemandPrune001: Object.freeze({
    previousBuildPages: 1464,
    previousSitemapUrls: 1454,
    heldBlogArticles: 904,
    removedPaginationRoutes: 36,
  }),
  productionRepair001: Object.freeze({
    previousBuildPages: 1458,
    previousSitemapUrls: 1448,
    addedRoutes: Object.freeze([
      '/en/about/',
      '/en/privacy/',
      '/en/terms/',
      '/en/contact/',
      '/en/disclaimer/',
      '/en/changelog/',
    ]),
  }),
  // Historical PRODUCT-006 launch baseline; the route is now published with noindex.
  transition: Object.freeze({
    previousBuildPages: 1457,
    previousSitemapUrls: 1447,
    addedRoute: '/en/contractor-margin-guard/',
    sourcePullRequest: 103,
    baselineCorrectionPullRequest: 104,
  }),
});
