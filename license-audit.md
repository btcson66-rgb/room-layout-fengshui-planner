# License Audit

This audit covers the direct dependencies installed for this project. Licenses were checked from the installed package metadata in `node_modules`.

| Package | Version | License | Use | Notes |
| --- | ---: | --- | --- | --- |
| `astro` | 7.0.3 | MIT | Static site framework | Required by the agreed tech stack. |
| `@astrojs/sitemap` | 3.7.3 | MIT | Sitemap generation | Produces static sitemap output during build. |
| `@astrojs/check` | 0.9.9 | MIT | Astro and TypeScript diagnostics | Used by `npm run check`. |
| `jspdf` | 4.2.1 | MIT | PDF export | Used by the planner tool's "Export PDF" feature. PNG export uses the native Canvas API with no extra dependency. |
| `typescript` | 6.0.3 | Apache-2.0 | Type checking | Installed package metadata reports Apache-2.0. |
| `sharp` | 0.34.5 | Apache-2.0 | Build-time brand asset generation | Dev dependency used by `scripts/generate-brand-assets.mjs` to rasterize self-made SVG artwork into committed PNG files. |
| `lunar-javascript` | 1.7.9 | MIT | Lunar calendar data generation | Dev dependency used only by `scripts/generate-lunar-2027.mjs` to write `src/data/lunar2027.json`; not shipped to the browser. |
| `exceljs` | 4.4.0 | MIT | On-demand XLSX generation | Loaded only when a Moving OS purchaser requests an XLSX export. |

## Self-Made Assets

All furniture, door, window, mirror, UI logo/icon, favicon, Apple touch icon, Moving OS floor-plan diagrams, and Open Graph image representations in this project are self-made SVG or CSS shapes (see `src/planner/`, `src/moving-os/`, the shared components, and `scripts/generate-brand-assets.mjs`). No third-party icon set, font, or unclear visual asset is used. Third-party photos are listed below. The site uses commercially available system fonts only.

The bedroom elevation and section diagrams in `public/images/diagrams/` are drawn by `scripts/draw-bedroom-diagrams.mjs` from the worked examples in their articles. Each one says it is a diagram with example dimensions, not a photo or a measurement.

## Third-Party Photos

Checked on Wikimedia Commons on 2026-12-26. Cropped to 600 × 720 and converted to WebP. Neither licence requires credit; the article credits the photographers anyway. These are never labelled as our own field photos.

| File | Photographer | Licence | Source |
| --- | --- | --- | --- |
| `public/images/calamondin-pot.webp` | Daderot | Public domain | https://commons.wikimedia.org/wiki/File:Citrus_x_microcarpa_-_Hong_Kong_Park_Conservatory_-_IMG_9814.JPG |
| `public/images/lucky-bamboo-vase.webp` | Bernard Ladenthin | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Many_Dracaena_sanderiana.jpg |
| `public/images/phalaenopsis-pot.webp` | RobertoMM | Public domain | https://commons.wikimedia.org/wiki/File:Phalaenopsis_equestris_in_pot.JPG |

## Imported Editorial Content

The `roomfeng_seo_upgrade_pack` articles and structured feng shui rule data were imported as site editorial content supplied by the site owner. They are not third-party package code and are not included as a zip or temporary build artifact.

## Arcada Planner Attribution Stance

The product direction may be informed by `fedepaj/arcada-planner`, which is MIT licensed. This project did not copy code, assets, icons, fonts, or text from that project; the planner was implemented independently. If any MIT code pattern is reused in the future, the reused portions must be attributed here.

## Advertising Placeholders

`AdSlot.astro` renders clearly marked placeholder boxes when no AdSense client is configured. When `PUBLIC_ADSENSE_CLIENT` is set, `BaseHead.astro` loads the Google AdSense script and `AdSlot.astro` renders live ad units using each page's configured slot. The `ads.txt` record in `public/ads.txt` is a publisher verification file, not a code dependency.

## Interactive room model
Three.js (three, MIT) including RoundedBoxGeometry, loaded on request. Furniture is built from original procedural geometry. Type declarations @types/three (MIT) use @types/stats.js, @types/webxr, @tweenjs/tween.js, meshoptimizer (MIT) and @dimforge/rapier3d-compat (Apache-2.0) as development dependencies. Studio editorial model image generated for RoomFeng, no external stock assets.

## Room sharing
qrcode-generator 2.0.4 (MIT, Kazuhiko Arase) is dynamically loaded when the visitor opens the sharing dialog. The QR code is generated on the device.
