import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { fileURLToPath } from 'node:url';
import { reviewReadyBlogSlugs, reviewReadyCategorySlugs } from './src/data/contentQuality.mjs';
import { createSitemapLastmodLookup } from './scripts/sitemap-lastmod.mjs';
import { satteri } from '@astrojs/markdown-satteri';
import { redirectLinksPlugin } from './src/lib/remark-redirect-links.mjs';
import { stripEditorCommentsPlugin } from './src/lib/remark-strip-editor-comments.mjs';
import { adsenseReviewNoindexPaths } from './src/config/adsense-review.mjs';

const normalizePath = (pathname) => (pathname.endsWith('/') ? pathname : `${pathname}/`);
const lastmodForUrl = createSitemapLastmodLookup(fileURLToPath(new URL('.', import.meta.url)));

export default defineConfig({
  output: 'static',
  site: 'https://roomfeng.win',
  prefetch: true,
  build: {
    // Keep the first viewport from waiting on small route-scoped stylesheets.
    // Astro still emits the same CSS rules; they are inlined per static page
    // so the production gate measures the rendered candidate, not a CSS
    // network race.
    inlineStylesheets: 'always',
  },
  markdown: {
    // 內文連到已 301 的舊文章時，build 時直接改連最終頁面（見 src/lib/remark-redirect-links.mjs）。
    // Astro 7 預設處理器是 Sätteri，remarkPlugins 已不適用，外掛改掛在 mdastPlugins。
    processor: satteri({ mdastPlugins: [redirectLinksPlugin(), stripEditorCommentsPlugin()] }),
  },
  integrations: [
    sitemap({
      filter(page) {
        const path = new URL(page).pathname;
        const normalizedPath = normalizePath(path);
        if (adsenseReviewNoindexPaths.includes(normalizedPath)) return false;
        if (normalizedPath === '/zh/bed-facing-door-feng-shui/') return false;
        if (/^\/(?:en|zh)\/moving-new-home-os\/(?:app|activate)\/$/.test(normalizedPath)) return false;
        // PRODUCT-002 Phase 2 is a private/noindex UX surface; keep it out of
        // the public sitemap until a separate launch decision is approved.
        if (/^\/(?:en|zh)\/layout-vault\/(?:activate\/)?$/.test(normalizedPath)) return false;

        // 索引與分類的分頁網址（/zh/blog/2/、/zh/category/feng-shui/3/）要先認出來，
        // 否則下面的 blogMatch 會把 "2" 當成文章 slug、查不到而整頁被排除。
        const blogPageMatch = normalizedPath.match(/^\/zh\/blog\/(\d+)\/$/);
        if (blogPageMatch) return true;
        const categoryPageMatch = normalizedPath.match(/^\/zh\/category\/([^/]+)\/(\d+)\/$/);
        if (categoryPageMatch) return reviewReadyCategorySlugs.has(categoryPageMatch[1]);

        const blogMatch = normalizedPath.match(/^\/zh\/blog\/([^/]+)\/$/);
        if (blogMatch && !reviewReadyBlogSlugs.has(blogMatch[1])) return false;
        const categoryMatch = normalizedPath.match(/^\/zh\/category\/([^/]+)\/$/);
        if (categoryMatch && !reviewReadyCategorySlugs.has(categoryMatch[1])) return false;
        return !path.startsWith('/tools/') && path !== '/zh/' && path !== '/404' && path !== '/404/' && path !== '/404.html';
      },
      serialize(item) {
        return { ...item, lastmod: lastmodForUrl(item.url).lastmod };
      },
    }),
  ],
});
