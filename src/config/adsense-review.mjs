// Keep these URLs available for existing links while excluding them from search and ads.
export const adsenseReviewNoindexPaths = Object.freeze([
  '/en/contractor-margin-guard/',
  '/en/small-space-layout-vault/',
  '/en/moving-new-home-os/',
  '/en/room-layout-matcher/',
  '/en/8x10-bedroom-layout/',
  '/en/9x10-bedroom-layout/',
  '/en/11x12-bedroom-layout/',
  '/en/12x12-bedroom-layout/',
  '/en/350-sq-ft-studio-apartment-layout/',
  '/en/400-sq-ft-studio-apartment-layout/',
  '/en/450-sq-ft-studio-apartment-layout/',
  '/en/500-sq-ft-studio-apartment-layout/',
  '/en/queen-bed-in-10x10-room/',
  '/en/king-bed-in-10x12-room/',
  '/en/how-big-is-300-square-feet/',
  '/en/awkward-living-room-layout/',
  '/en/long-narrow-living-room-layout/',
  '/en/living-room-layout-with-fireplace-and-tv/',
]);

// Google 的「無發布商內容畫面上的 Google 廣告」政策：導覽、聯絡、法律與網站說明這類
// 畫面不放廣告。這些頁面照常索引，也保留 google-adsense-account 驗證 meta，
// 只是不載入 adsbygoogle.js。
const adFreeTrustPages = ['about', 'contact', 'privacy', 'terms', 'disclaimer', 'changelog'];
export const adsenseAdFreePaths = Object.freeze([
  ...adFreeTrustPages.flatMap((page) => [`/${page}/`, `/zh/${page}/`, `/en/${page}/`]),
  '/zh/blog/',
  '/404/',
]);
const adFreePatterns = [
  /^\/zh\/blog\/\d+\/$/, // 文章列表分頁
  /^\/zh\/category\/[^/]+\/(?:\d+\/)?$/, // 分類列表與其分頁
];

/** @param {string} pathname */
export function isAdsenseAdFreePath(pathname) {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return adsenseAdFreePaths.includes(path) || adFreePatterns.some((pattern) => pattern.test(path));
}
