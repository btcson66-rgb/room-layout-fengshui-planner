import { legacyCoverageRedirects } from './legacyCoverageRedirects.mjs';

/**
 * 站內 301 的單一來源；2026-12-03 內容精簡。
 * 既有 933 條規則經 apply_redirects.py 重整為 906 條：
 * 改目的地 439、移除指向刪除頁的 244、新增合併頁 217。
 * 由 scripts/postbuild-redirects.mjs 產出 dist/_redirects。
 * 此檔的 from 是轉址識別碼，不是站內連結，不可套用連結改寫。
 */
export const CLOUDFLARE_STATIC_REDIRECT_LIMIT = 2000;
/** @type {{ from: string; to: string; note: string }[]} */
export const redirects = [
  {
    "from": "/zh/blog/beam-over-bed-head-clearance-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-bed-pillow-zone-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-bed-shared-sleeping-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-bed-bedframe-storage-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-bed-bunk-bed-clearance-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-bed-child-height-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-bed-bedside-table-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-bed-reading-light-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-bed-ceiling-fan-clearance-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-bed-wardrobe-door-sweep-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-bed-window-condensation-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-bed-night-exit-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-bed-pet-route-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-bed-rental-furniture-shift-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-bed-seasonal-reset-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-desk-chair-height-clearance-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-desk-standing-up-route-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-desk-monitor-glare-zone-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-desk-low-ceiling-storage-boundary-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-desk-rental-no-drill-lighting-feng-shui/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/tools/room-planner/",
    "to": "/zh/room-layout-planner/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/tools/bedroom-layout/",
    "to": "/zh/bed-desk-wardrobe-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/tools/desk-placement/",
    "to": "/zh/desk-placement-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/tools/small-room-layout/",
    "to": "/zh/small-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/tools/feng-shui-bedroom-checker/",
    "to": "/zh/feng-shui-bedroom-checker/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/",
    "to": "/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-clothes-hanger-rust-cleaning-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-feng-shui-layout/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-folding-chair-storage-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-mosquito-screen-cleaning-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-rainwater-storage-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-sliding-door-lock-cleaning-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-sliding-door-roller-cleaning-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-window-lock-handle-cleaning-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-window-track-cleaning-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-window-track-sill-cleaning-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-bath-mat-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-bidet-seat-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-electric-heater-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-exhaust-fan-backdraft-shutter-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-exhaust-fan-cover-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-exhaust-fan-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-exhaust-fan-grille-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-exhaust-fan-motor-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-exhaust-fan-wall-switch-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-floor-drain-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-floor-drain-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-floor-drain-grate-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-floor-drain-odor-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-grab-bar-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-medicine-cabinet-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-medicine-cabinet-humidity-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-shower-caddy-storage-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-shower-curtain-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-shower-curtain-rod-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-shower-door-bottom-seal-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-shower-door-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-shower-mat-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-shower-silicone-mold-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-shower-squeegee-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-shower-stool-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-shower-wall-tile-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-skylight-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-toilet-base-floor-edge-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-toilet-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-toilet-paper-holder-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-toilet-plunger-storage-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-toilet-seat-height-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-toilet-seat-hinge-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-toothbrush-handle-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-toothbrush-sterilizer-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-towel-rack-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-towel-ring-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-vanity-cabinet-shelf-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-washbasin-drain-odor-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-washbasin-pop-up-stopper-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-water-heater-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-bed-frame-drawer-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-bedside-cleaning-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-bedside-table-route-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-charging-cable-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-child-safety-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-doorway-route-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-double-bed-exit-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-elder-care-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-folding-bed-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-headboard-gap-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-mattress-lift-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-move-in-checklist-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-night-light-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-pet-route-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-rental-move-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-seasonal-reset-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-shared-bedroom-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-small-room-turning-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-wardrobe-sweep-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-window-curtain-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-bed-foot-drawer-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-bedside-exit-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-bedside-table-clearance-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-elderly-route-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-folding-screen-stability-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-home-office-zoning-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-mirror-sightline-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-night-light-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-pet-route-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-rental-no-drill-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-shared-bedroom-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-sliding-door-track-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-studio-layout-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-two-door-bedroom-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-window-blinds-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-bed-frame-centering-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-bedside-storage-reset-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-child-safe-reach-feng-shui/",
    "to": "/zh/blog/bedroom-bed-left-wall-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-curtain-cleaning-access-feng-shui/",
    "to": "/zh/blog/bedroom-bed-left-wall-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-mattress-edge-clearance-feng-shui/",
    "to": "/zh/blog/bedroom-bed-left-wall-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-morning-routine-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-night-exit-light-feng-shui/",
    "to": "/zh/blog/bedroom-bed-left-wall-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-pet-bedside-access-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-rental-anchoring-check-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-rental-seasonal-reset-feng-shui/",
    "to": "/zh/blog/bedroom-bed-left-wall-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-renter-window-gap-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-shared-bedroom-reading-light-feng-shui/",
    "to": "/zh/blog/bedroom-bed-left-wall-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-wall-moisture-inspection-feng-shui/",
    "to": "/zh/blog/bedroom-bed-left-wall-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-wardrobe-door-clearance-feng-shui/",
    "to": "/zh/blog/bedroom-bed-left-wall-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-wall-rental-no-drill-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-bed-orientation-door-window-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-bedside-lamp-clearance-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-bedside-table-footprint-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-child-bed-transition-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-desk-bed-sharing-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-footboard-clearance-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-guest-bedroom-flexibility-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-lift-storage-footprint-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-mattress-height-entry-feng-shui/",
    "to": "/zh/blog/bed-size-room-bed-frame-mattress-gap-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-pet-bed-footprint-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-single-bed-footprint-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-tall-sleeper-length-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-two-person-turning-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-wardrobe-door-sweep-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-window-curtain-light-control-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-bedside-route-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-condensation-bed-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-drain-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-filter-access-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-wardrobe-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-filter-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-front-panel-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-humidity-meter-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-move-in-checklist-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-night-noise-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-power-outlet-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-rental-no-drill-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-seasonal-shutdown-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-wardrobe-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-small-room-layout-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-window-seal-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-purifier-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-purifier-filter-storage-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-quality-monitor-feng-shui/",
    "to": "/zh/blog/bedroom-night-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-baby-monitor-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-doorway-morning-light-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-doorway-night-light-control-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-doorway-sound-privacy-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-doorway-visual-privacy-night-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-facing-door-privacy-buffer-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-foot-doorway-luggage-clearance-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-foot-doorway-night-routine-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-art-lighting-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-air-gap-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-blackout-gap-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-condensation-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-double-rail-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-fabric-cleaning-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-glare-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-length-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-privacy-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-rail-cleaning-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-rod-fix-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-shadow-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-side-light-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-side-return-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-sill-contact-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-tieback-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-top-gap-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-window-curtain-cord-safety-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-window-opening-rain-screen-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-window-screen-maintenance-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-window-sill-maintenance-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedding-storage-feng-shui/",
    "to": "/zh/blog/humid-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedsheet-folding-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-clock-battery-storage-feng-shui/",
    "to": "/zh/blog/bedroom-bedside-clock-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-clock-display-brightness-feng-shui/",
    "to": "/zh/blog/bedroom-bedside-clock-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-earplugs-storage-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-fan-airflow-angle-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-fan-cord-clearance-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-fan-night-noise-feng-shui/",
    "to": "/zh/blog/bedroom-bedside-clock-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-fan-remote-control-night-route-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-fan-timer-power-strip-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-fan-window-cross-ventilation-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-floor-lamp-clearance-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-lamp-base-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-lamp-cord-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-lamp-shade-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-lamp-switch-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-rail-feng-shui/",
    "to": "/zh/blog/bedroom-bedside-clock-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-rug-cleaning-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-rug-night-route-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-table-cable-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-tissue-box-feng-shui/",
    "to": "/zh/blog/bedroom-bedside-clock-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-tray-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-water-spill-feng-shui/",
    "to": "/zh/blog/bedroom-bedside-clock-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-belt-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-blackout-curtain-feng-shui/",
    "to": "/zh/blog/sleep-quality-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bookshelf-feng-shui/",
    "to": "/zh/blog/bedroom-foot-of-bed-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-carbon-monoxide-alarm-feng-shui/",
    "to": "/zh/blog/stove-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-ceiling-fan-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-fan-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-ceiling-light-diffuser-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-color-layout/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-curtain-cleaning-feng-shui/",
    "to": "/zh/blog/sleep-quality-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-curtain-rod-cleaning-feng-shui/",
    "to": "/zh/blog/sleep-quality-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-curtain-tieback-cleaning-feng-shui/",
    "to": "/zh/blog/sleep-quality-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-dehumidifier-filter-cleaning-feng-shui/",
    "to": "/zh/blog/humid-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-electric-blanket-feng-shui/",
    "to": "/zh/blog/humid-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-fan-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-fan-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-fan-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-fan-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-floor-lamp-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-heating-pad-cord-cleaning-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-humidifier-water-tank-cleaning-feng-shui/",
    "to": "/zh/blog/humid-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-laundry-bag-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-makeup-brush-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-massage-gun-cleaning-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-mattress-edge-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-mattress-height-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-mattress-protector-feng-shui/",
    "to": "/zh/blog/bedroom-mattress-height-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-mattress-protector-storage-feng-shui/",
    "to": "/zh/blog/bedroom-mattress-height-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-mattress-side-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-bed-left-wall-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-mattress-vacuum-cleaning-feng-shui/",
    "to": "/zh/blog/humid-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-mirror-edge-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-night-walkway-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-nightstand-drawer-doorway-clearance-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-nightstand-lamp-switch-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-pajama-hamper-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-pajama-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-pillow-cleaning-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-pillow-dust-cleaning-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-pillow-edge-seam-cleaning-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-pillow-protector-drying-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-pillowcase-drying-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-pillowcase-wash-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-quilt-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-rental-bed-doorway-privacy-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-rental-bed-placement-window-door-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-rental-bed-window-condensation-curtain-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-rental-window-curtain-no-drill-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-robe-hook-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-rug-feng-shui/",
    "to": "/zh/blog/bedroom-foot-of-bed-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-scarf-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-sleep-earplugs-storage-feng-shui/",
    "to": "/zh/blog/bedroom-night-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-sleep-journal-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-sleep-mask-storage-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-smartphone-screen-cleaning-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-smoke-alarm-feng-shui/",
    "to": "/zh/feng-shui-bedroom-checker/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-socks-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-soundproofing-diy/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-space-heater-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-underwear-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-wake-up-light-feng-shui/",
    "to": "/zh/blog/bedroom-night-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-wardrobe-back-panel-cleaning-feng-shui/",
    "to": "/zh/blog/wardrobe-placement-bedroom/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-wardrobe-bottom-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-wardrobe-cleaning-feng-shui/",
    "to": "/zh/blog/wardrobe-placement-bedroom/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-wardrobe-door-track-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-wardrobe-door-opening-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-wardrobe-drawer-rail-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-wardrobe-shelf-liner-cleaning-feng-shui/",
    "to": "/zh/blog/wardrobe-placement-bedroom/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-water-bottle-storage-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-wealth-corner/",
    "to": "/zh/feng-shui-bedroom-checker/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-window-blinds-feng-shui/",
    "to": "/zh/blog/sleep-quality-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-with-balcony-layout/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bunk-bed-small-room-layout/",
    "to": "/zh/category/small-room/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/couple-bedroom-layout/",
    "to": "/zh/blog/sleep-quality-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dehumidifier-placement-bedroom/",
    "to": "/zh/blog/humid-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-chair-turning-feng-shui/",
    "to": "/zh/blog/desk-placement-wall-support-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-corner-depth-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-curtain-light-control-feng-shui/",
    "to": "/zh/desk-placement-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-desk-lamp-shadow-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-document-privacy-feng-shui/",
    "to": "/zh/blog/home-office-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-door-exit-route-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-doorway-privacy-feng-shui/",
    "to": "/zh/blog/desk-placement-wall-support-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-end-of-day-reset-feng-shui/",
    "to": "/zh/blog/home-office-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-standing-desk-clearance-feng-shui/",
    "to": "/zh/blog/desk-placement-wall-support-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-window-lighting/",
    "to": "/zh/desk-placement-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-chair-felt-pad-cleaning-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-chair-leg-cleaning-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-high-chair-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-serving-cart-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-table-apron-cleaning-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-table-centerpiece-cleaning-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-table-corner-cleaning-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-table-edge-cleaning-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-table-extension-lock-cleaning-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-table-extension-rail-cleaning-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-table-leaf-cleaning-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-table-leg-cleaning-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-table-runner-cleaning-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-table-under-cleaning-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-table-underside-cleaning-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/door-facing-door-feng-shui/",
    "to": "/zh/blog/room-circulation-width-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/door-facing-window-room-layout/",
    "to": "/zh/blog/room-circulation-width-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/door-first-sight-rules/",
    "to": "/zh/blog/room-circulation-width-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dresser-nightstand-layout/",
    "to": "/zh/blog/wardrobe-placement-bedroom/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/elderly-bedroom-layout/",
    "to": "/zh/category/bedroom/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-bicycle-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-electric-bicycle-charging-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-emergency-bag-storage-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-fire-door-closer-cleaning-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-key-tray-cleaning-feng-shui/",
    "to": "/zh/blog/entryway-coat-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-light-switch-cleaning-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-luggage-storage-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-mail-sorting-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-raincoat-drying-feng-shui/",
    "to": "/zh/blog/entryway-doormat-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-raincoat-storage-feng-shui/",
    "to": "/zh/blog/entryway-umbrella-stand-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-shoe-cabinet-cleaning-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-shoe-cabinet-hinge-cleaning-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-shoe-cabinet-ventilation-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-shoe-rack-dust-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-shoehorn-storage-feng-shui/",
    "to": "/zh/blog/entryway-bench-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-umbrella-stand-cleaning-feng-shui/",
    "to": "/zh/blog/entryway-umbrella-stand-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-umbrella-stand-drip-cleaning-feng-shui/",
    "to": "/zh/blog/entryway-umbrella-stand-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-umbrella-storage-feng-shui/",
    "to": "/zh/blog/entryway-coat-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-walker-storage-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-walking-cane-storage-feng-shui/",
    "to": "/zh/blog/entryway-bench-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-wet-shoes-drying-feng-shui/",
    "to": "/zh/blog/entryway-umbrella-stand-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/feng-shui-bedroom-plant-placement/",
    "to": "/zh/feng-shui-bedroom-checker/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/feng-shui-entry-bedroom-doorway/",
    "to": "/zh/category/feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/feng-shui-terms-glossary/",
    "to": "/zh/category/feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/first-apartment-room-layout/",
    "to": "/zh/rental-room-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-cable-management-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-cable-cleaning-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-document-holder-viewing-distance-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-doorway-sound-privacy-feng-shui/",
    "to": "/zh/blog/home-office-desk-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-drawer-cleaning-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-cable-channel-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-chair-turning-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-chair-wheel-drift-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-compact-monitor-view-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-conversation-privacy-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-corner-turning-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-desk-mat-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-document-privacy-reset-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-document-tray-privacy-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-door-swing-clearance-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-doorway-bag-drop-zone-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-doorway-quiet-hours-feng-shui/",
    "to": "/zh/blog/home-office-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-drawer-clearance-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-end-of-day-reset-feng-shui/",
    "to": "/zh/blog/home-office-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-evening-light-glare-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-floor-cable-boundary-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-folding-desk-rental-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-footrest-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-headset-cable-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-keyboard-distance-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-laptop-stand-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-monitor-height-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-monitor-privacy-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-mouse-placement-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-notebook-position-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-notice-board-privacy-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-phone-call-privacy-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-phone-stand-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-printer-paper-tray-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-rental-no-drill-privacy-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-renter-measurement-reset-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-shared-calendar-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-shared-home-interruption-rules-feng-shui/",
    "to": "/zh/blog/home-office-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-stationery-organizer-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-task-light-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-visitor-standing-zone-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-webcam-angle-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-monitor-height-window-glare-feng-shui/",
    "to": "/zh/desk-placement-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-task-light-diffuser-feng-shui/",
    "to": "/zh/desk-placement-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-task-light-keyboard-shadow-feng-shui/",
    "to": "/zh/desk-placement-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-task-light-window-blinds-feng-shui/",
    "to": "/zh/desk-placement-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-window-curtain-pulley-clearance-feng-shui/",
    "to": "/zh/desk-placement-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-document-cabinet-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-headset-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-keyboard-cleaning-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-paper-shredder-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-printer-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-webcam-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/ikea-style-small-room-planning/",
    "to": "/zh/category/room-planning/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kids-room-layout-safety/",
    "to": "/zh/category/bedroom/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-air-fryer-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-apron-storage-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-blender-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-bread-box-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-breakfast-nook-feng-shui/",
    "to": "/zh/blog/kitchen-island-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-chopstick-storage-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-colander-storage-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-cooktop-knob-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-countertop-corner-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-cutting-board-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-cutting-board-drying-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-cutting-board-rack-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-dish-rack-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-dish-rack-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-dish-towel-storage-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-dishwasher-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-dishwasher-detergent-dispenser-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-dishwasher-door-hinge-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-dishwasher-door-seal-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-dishwasher-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-dishwasher-filter-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-dishwasher-rack-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-dishwasher-spray-arm-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-dishwasher-spray-arm-hole-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-dishwashing-gloves-storage-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-dry-goods-cabinet-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-electric-griddle-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-electric-hot-pot-plug-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-electric-kettle-base-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-electric-kettle-cord-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-electric-kettle-handle-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-electric-kettle-lid-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-electric-kettle-scale-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-electric-kettle-spout-filter-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-fire-blanket-storage-feng-shui/",
    "to": "/zh/blog/stove-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-fire-extinguisher-feng-shui/",
    "to": "/zh/blog/stove-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-food-container-lid-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-food-container-seal-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-food-processor-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-food-scale-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-food-thermometer-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-food-wrap-storage-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-fridge-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-fridge-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-fridge-door-condiment-storage-feng-shui/",
    "to": "/zh/blog/kitchen-fridge-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-fruit-bowl-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-garbage-bin-feng-shui/",
    "to": "/zh/blog/kitchen-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-gas-leak-detector-feng-shui/",
    "to": "/zh/blog/stove-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-gas-stove-cleaning-feng-shui/",
    "to": "/zh/blog/stove-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-island-stool-feng-shui/",
    "to": "/zh/blog/kitchen-island-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-island-work-triangle-feng-shui/",
    "to": "/zh/blog/kitchen-island-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-knife-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-knife-handle-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-knife-sharpening-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-ladle-storage-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-leftover-food-storage-feng-shui/",
    "to": "/zh/blog/kitchen-fridge-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-lunch-box-storage-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-measuring-cup-spoon-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-microwave-turntable-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-oil-bottle-tray-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-opened-food-storage-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-oven-door-hinge-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-oven-door-seal-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-oven-mitt-storage-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-pantry-door-feng-shui/",
    "to": "/zh/blog/kitchen-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-pantry-expiry-check-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-peeler-storage-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-pot-lid-storage-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-pressure-cooker-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-refrigerator-door-seal-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-fridge-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-reusable-food-bag-storage-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-reusable-shopping-bag-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-rice-scoop-storage-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-serving-tray-storage-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-sink-aerator-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-sink-basin-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-sink-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-sink-drain-basket-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-sink-faucet-aerator-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-sink-faucet-handle-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-sink-strainer-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-smoke-alarm-feng-shui/",
    "to": "/zh/blog/stove-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-spatula-storage-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-spice-drawer-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-spice-rack-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-sponge-cloth-drying-storage-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-sponge-cloth-storage-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-stainless-steel-container-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-tea-canister-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-tea-tray-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-thermos-storage-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-toaster-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-tongs-storage-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-under-sink-moisture-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-under-cabinet-storage-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-water-dispenser-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-water-filter-faucet-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-window-feng-shui/",
    "to": "/zh/blog/kitchen-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/l-shaped-room-layout/",
    "to": "/zh/studio-apartment-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/laundry-detergent-storage-feng-shui/",
    "to": "/zh/blog/laundry-room-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/laundry-drying-rack-feng-shui/",
    "to": "/zh/blog/laundry-room-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/laundry-hamper-feng-shui/",
    "to": "/zh/blog/laundry-room-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/laundry-room-drying-rack-cleaning-feng-shui/",
    "to": "/zh/blog/laundry-room-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/laundry-washing-machine-detergent-drawer-feng-shui/",
    "to": "/zh/blog/laundry-room-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/laundry-washing-machine-door-gasket-cleaning-feng-shui/",
    "to": "/zh/blog/laundry-room-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/laundry-washing-machine-pedestal-cleaning-feng-shui/",
    "to": "/zh/blog/laundry-room-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-acoustic-panel-feng-shui/",
    "to": "/zh/blog/living-room-tv-viewing-distance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-air-conditioner-condensation-feng-shui/",
    "to": "/zh/blog/living-room-air-conditioner-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-air-conditioner-filter-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-air-conditioner-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-air-conditioner-return-air-feng-shui/",
    "to": "/zh/blog/living-room-air-conditioner-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-baby-gate-feng-shui/",
    "to": "/zh/category/living-room/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-blanket-storage-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-blinds-dust-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-bookshelf-back-panel-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-bookshelf-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-bookshelf-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-ceiling-fan-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-air-conditioner-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-coffee-table-caster-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-coffee-table-edge-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-coffee-table-top-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-coffee-table-under-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-coffee-table-under-surface-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-column-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-corner-shelf-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-curtain-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-curtain-dust-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-curtain-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-curtain-hem-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-curtain-rod-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-display-cabinet-glass-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-electric-heater-feng-shui/",
    "to": "/zh/blog/living-room-air-conditioner-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-extension-cord-feng-shui/",
    "to": "/zh/blog/living-room-tv-viewing-distance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-fire-extinguisher-feng-shui/",
    "to": "/zh/blog/entryway-robot-vacuum-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-fish-tank-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-floor-fan-speed-button-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-floor-lamp-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-floor-lamp-cord-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-floor-mirror-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-folding-table-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-footstool-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-high-chair-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-mail-organizer-feng-shui/",
    "to": "/zh/blog/living-room-family-calendar-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-pet-bed-feng-shui/",
    "to": "/zh/blog/living-room-air-conditioner-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-plant-stand-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-plant-watering-can-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-play-mat-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-power-strip-storage-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-puzzle-table-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-reading-nook-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-recliner-footrest-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-recycling-station-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-remote-control-storage-feng-shui/",
    "to": "/zh/blog/living-room-tv-viewing-distance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-room-divider-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-rug-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-rug-dust-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-rug-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-side-table-bottom-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-side-table-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-sofa-walkway-clearance-feng-shui/",
    "to": "/zh/blog/living-room-coffee-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-speaker-grille-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-tv-viewing-distance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-tv-console-back-cable-dust-feng-shui/",
    "to": "/zh/blog/living-room-tv-viewing-distance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-tv-console-leveling-feng-shui/",
    "to": "/zh/blog/living-room-tv-viewing-distance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-tv-stand-bottom-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-tv-viewing-distance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-uv-disinfection-lamp-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-tv-viewing-distance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-wall-art-feng-shui/",
    "to": "/zh/blog/living-room-wall-clock-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-window-blind-rail-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-window-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-window-latch-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-window-lock-handle-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-window-screen-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-window-seat-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-window-track-cleaning-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/loft-bed-small-room/",
    "to": "/zh/category/small-room/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/makeup-table-bedroom-layout/",
    "to": "/zh/blog/mirror-facing-bed-bedroom/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/minimalist-bedroom-layout/",
    "to": "/zh/category/bedroom/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/no-window-bedroom-layout/",
    "to": "/zh/category/bedroom/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/north-facing-room-layout/",
    "to": "/zh/category/room-planning/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/pet-friendly-room-layout/",
    "to": "/zh/category/room-planning/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/plug-outlet-room-layout/",
    "to": "/zh/category/room-planning/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/room-layout-for-couples-renting/",
    "to": "/zh/blog/room-circulation-width-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/room-layout-for-newlyweds/",
    "to": "/zh/blog/room-circulation-width-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/room-layout-for-parents-baby/",
    "to": "/zh/blog/room-circulation-width-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/room-layout-for-small-business-studio/",
    "to": "/zh/blog/room-circulation-width-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/room-layout-for-students-dorm/",
    "to": "/zh/blog/room-circulation-width-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/shared-bedroom-layout/",
    "to": "/zh/category/bedroom/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-air-conditioner-route-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-bed-walkway-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-bed-window-curtain-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-bedframe-floor-cleaning-feng-shui/",
    "to": "/zh/blog/small-5-ping-bedside-outlet-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-bedside-curtain-cord-feng-shui/",
    "to": "/zh/blog/small-5-ping-bedside-outlet-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-bedside-lighting-feng-shui/",
    "to": "/zh/blog/small-5-ping-bedside-outlet-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-bedside-table-footprint-feng-shui/",
    "to": "/zh/blog/small-5-ping-bedside-outlet-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-cleaning-tool-access-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-compact-chair-turning-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-desk-window-light-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-doorway-mirror-glare-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-doorway-night-noise-feng-shui/",
    "to": "/zh/blog/small-5-ping-bedside-outlet-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-entry-storage-turning-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-fan-airflow-bed-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-floorplan-visitor-route-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-folding-desk-clearance-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-laundry-basket-ventilation-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-mirror-sightline-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-monitor-cable-floor-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-move-in-measurement-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-noise-buffer-bedroom-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-pet-bed-footprint-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-plant-humidity-window-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-power-outlet-bed-desk-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-reading-corner-light-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-rental-no-drill-layout-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-rug-edge-trip-clearance-feng-shui/",
    "to": "/zh/blog/small-5-ping-bedside-outlet-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-seasonal-storage-reset-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-shared-bedroom-zoning-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-shared-storage-divider-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-storage-height-reach-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-wall-moisture-furniture-gap-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-wardrobe-door-clearance-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-window-airflow-cleaning-feng-shui/",
    "to": "/zh/blog/small-5-ping-bedside-outlet-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-window-blind-opening-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-window-condensation-bed-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-window-sill-storage-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-bedside-bookcase-corner-clearance-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-bedside-bookcase-drawer-clearance-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-bedside-bookcase-outlet-access-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-bedside-bookcase-shelf-height-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-bedside-storage-turning-clearance-feng-shui/",
    "to": "/zh/blog/bedroom-wardrobe-door-opening-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-desk-chair-turning-clearance-feng-shui/",
    "to": "/zh/blog/bedroom-wardrobe-door-opening-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-floor-mirror-doorway-clearance-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-folding-chair-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-folding-desk-layout-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-folding-table-doorway-clearance-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-open-shelf-door-clearance-feng-shui/",
    "to": "/zh/blog/bedroom-wardrobe-door-opening-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-aisle-turning-clearance-feng-shui/",
    "to": "/zh/blog/under-bed-storage-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedding-folding-humidity-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-basket-lid-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-basket-reach-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-box-bottom-cleaning-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-drawer-depth-feng-shui/",
    "to": "/zh/blog/under-bed-storage-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-folding-crate-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-folding-stool-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-hanging-pocket-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-hook-doorway-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-label-system-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-lid-box-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-restock-cycle-feng-shui/",
    "to": "/zh/blog/under-bed-storage-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-rolling-cart-clearance-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-seasonal-rotation-feng-shui/",
    "to": "/zh/blog/under-bed-storage-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-stacked-boxes-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-storage-bag-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-transparent-box-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-underbed-label-feng-shui/",
    "to": "/zh/blog/under-bed-storage-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-wall-shelf-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-books-desk-load-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-cable-repair-kit-label-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-child-items-reach-safety-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-cleaning-tools-access-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-corner-turning-clearance-feng-shui/",
    "to": "/zh/blog/under-bed-storage-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-entryway-return-routine-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-folded-clothes-drawer-capacity-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-folding-chair-wall-clearance-feng-shui/",
    "to": "/zh/blog/under-bed-storage-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-hanging-clothes-door-clearance-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-hobby-supplies-sort-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-luggage-rotation-clearance-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-medicine-cabinet-reach-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-mirror-box-breakage-clearance-feng-shui/",
    "to": "/zh/blog/under-bed-storage-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-pet-supplies-floor-zone-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-photo-equipment-case-clearance-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-priority-map-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-recycling-bag-odor-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-seasonal-fan-dehumidifier-zone-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-underbed-cleaning-clearance-feng-shui/",
    "to": "/zh/blog/under-bed-storage-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-vertical-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-entrance-bed-desk-zoning-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-bed-foot-clearance-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-bed-wardrobe-clearance-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-bedside-table-clearance-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-center-circulation-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-closet-corner-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-corner-shelf-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-curtain-bed-gap-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-desk-wall-support-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-desk-window-glare-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-doorway-privacy-buffer-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-entryway-storage-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-fan-airflow-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-mirror-placement-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-night-light-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-rental-measurement-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-rug-edge-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-shared-bedroom-zoning-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-wardrobe-door-opening-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-window-airflow-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/square-bedroom-layout-window-maintenance-feng-shui/",
    "to": "/zh/blog/square-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/toilet-door-facing-living-room-feng-shui/",
    "to": "/zh/blog/toilet-door-facing-bed/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/tv-facing-bed-bedroom/",
    "to": "/zh/blog/tv-facing-bed-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/tv-facing-window-living-room-feng-shui/",
    "to": "/zh/blog/tv-facing-bed-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/west-facing-room-heat/",
    "to": "/zh/category/room-planning/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/category/feng-shui/4/",
    "to": "/zh/category/feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/category/feng-shui/5/",
    "to": "/zh/category/feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/category/feng-shui/6/",
    "to": "/zh/category/feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/bed-facing-door-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/bedroom-feng-shui-layout/",
    "to": "/zh/feng-shui-bedroom-checker/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/air-conditioner-bedroom-layout/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-bicycle-storage-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-clothes-rack-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-drainage-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-garden-tools-storage-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-gas-cylinder-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-mosquito-screen-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-plant-shelf-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/balcony-storage-cabinet-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-bath-mat-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-electric-toothbrush-storage-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-exhaust-fan-noise-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-hand-towel-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-shower-curtain-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-shower-slippers-storage-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-shower-threshold-seal-feng-shui/",
    "to": "/zh/blog/bathroom-shower-doorway-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-toilet-brush-storage-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-toilet-cleaner-storage-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-toilet-lid-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-toilet-paper-holder-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-toothbrush-storage-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bathroom-towel-drying-feng-shui/",
    "to": "/zh/blog/bathroom-towel-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/beam-over-desk-workspace-guide/",
    "to": "/zh/blog/beam-over-desk-bed-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-against-wall-bedside-storage-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-air-conditioner-route-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-children-room-safety-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-curtain-sightline-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-roommate-schedule-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-facing-door-wardrobe-route-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-bedframe-vibration-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-bedside-access-feng-shui/",
    "to": "/zh/blog/bedroom-bed-left-wall-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-bedside-cabinet-height-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-bedside-corner-clearance-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-pillow-gap-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-sitting-support-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-against-wall-small-room-wardrobe-zone-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-head-direction/",
    "to": "/zh/blog/bed-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-bunk-bed-ceiling-clearance-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-daybed-wall-clearance-feng-shui/",
    "to": "/zh/blog/sofa-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-double-bed-walkway-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-rental-bed-disassembly-feng-shui/",
    "to": "/zh/blog/bed-size-room-guide/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-size-room-window-side-access-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bed-under-window-solutions/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-air-purifier-placement-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-cleaning-ladder-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-curtain-airflow-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-dehumidifier-coordination-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-desk-bed-zoning-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-drainage-route-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-fan-coordination-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-return-air-clearance-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-wardrobe-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-sidewall-bed-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-air-conditioner-window-ventilation-feng-shui/",
    "to": "/zh/blog/bedroom-air-conditioner-ceiling-direction-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-angle-to-door-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-doorway-line-of-sight-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-foot-doorway-clearance-feng-shui/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-foot-furniture-clearance-feng-shui/",
    "to": "/zh/blog/bedroom-foot-of-bed-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-head-wall-bedside-outlet-feng-shui/",
    "to": "/zh/blog/bedroom-bed-head-wall-power-outlet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-head-wall-gap-clearance-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-head-wall-sound-buffer-rental-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-clock-clearance-feng-shui/",
    "to": "/zh/blog/bedroom-bedside-clock-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-fabric-weight-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-curtain-window-opening-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-mirror-reflection-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-headboard-wall-shelf-clearance-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-window-curtain-clearance-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bed-window-rain-condensation-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-book-storage-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-curtain-draft-clearance-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-lamp-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-rug-walkway-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-bedside-wastebasket-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-charging-station-cable-cleaning-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-charging-station-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-curtain-feng-shui/",
    "to": "/zh/blog/sleep-quality-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-drying-rack-feng-shui/",
    "to": "/zh/blog/humid-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-eyeglasses-storage-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-feng-shui-checklist/",
    "to": "/zh/feng-shui-bedroom-checker/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-hairbrush-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-hat-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-headboard-stability-feng-shui/",
    "to": "/zh/blog/bed-head-against-wall/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-humidifier-feng-shui/",
    "to": "/zh/blog/humid-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-indoor-slippers-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-jewelry-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-layout-before-buying-furniture/",
    "to": "/zh/blog/moving-furniture-checklist/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-lighting-guide/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-mattress-ventilation-dehumidifying-feng-shui/",
    "to": "/zh/blog/humid-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-mattress-wall-gap-feng-shui/",
    "to": "/zh/blog/bedroom-bed-left-wall-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-pillow-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-wardrobe-lighting-feng-shui/",
    "to": "/zh/blog/bedroom-ceiling-light-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-worn-clothes-storage-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-bed-sleep-separation-feng-shui/",
    "to": "/zh/blog/home-office-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-floor-cable-boundary-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-laptop-dock-height-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-monitor-depth-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-plant-humidity-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-printer-ventilation-feng-shui/",
    "to": "/zh/blog/home-office-desk-printer-paper-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-rental-no-drill-feng-shui/",
    "to": "/zh/blog/desk-placement-wall-support-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-shared-desk-schedule-feng-shui/",
    "to": "/zh/blog/home-office-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-wardrobe-door-sweep-feng-shui/",
    "to": "/zh/blog/desk-placement-wall-support-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/desk-placement-window-glare-feng-shui/",
    "to": "/zh/desk-placement-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-chair-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-lighting-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-mirror-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-room-table-edge-safety-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/dining-sideboard-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/double-bed-against-wall-feng-shui/",
    "to": "/zh/blog/bedroom-bed-left-wall-access-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-bag-storage-feng-shui/",
    "to": "/zh/blog/entryway-coat-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-bench-doorway-clearance-feng-shui/",
    "to": "/zh/blog/entryway-bench-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-door-opening-radius-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-fire-extinguisher-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-hat-storage-feng-shui/",
    "to": "/zh/blog/entryway-coat-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-key-tray-feng-shui/",
    "to": "/zh/blog/entryway-coat-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-package-drop-zone-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-pet-leash-feng-shui/",
    "to": "/zh/blog/entryway-coat-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-recycling-station-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-schoolbag-storage-feng-shui/",
    "to": "/zh/blog/entryway-coat-rack-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-shoe-cabinet-doorway-clearance-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-stroller-feng-shui/",
    "to": "/zh/blog/entryway-shoe-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/entryway-wet-shoes-feng-shui/",
    "to": "/zh/blog/entryway-umbrella-stand-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/five-ping-bedroom-floor-plan-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/floor-plan-before-moving-guide/",
    "to": "/zh/blog/moving-furniture-checklist/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-chair-back-wall-clearance-feng-shui/",
    "to": "/zh/blog/desk-placement-wall-support-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-bedroom-work-sleep-zone-feng-shui/",
    "to": "/zh/blog/home-office-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-behind-chair-walkway-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-chair-angle-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-headphone-stand-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-pen-cup-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-shared-bedroom-door-path-feng-shui/",
    "to": "/zh/blog/home-office-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-visibility-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-facing-door-window-light-balance-feng-shui/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-lamp-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-monitor-wall-distance-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-phone-headset-reach-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-task-light-screen-glare-feng-shui/",
    "to": "/zh/desk-placement-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-window-curtain-clearance-feng-shui/",
    "to": "/zh/desk-placement-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-window-opening-clearance-feng-shui/",
    "to": "/zh/desk-placement-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-desk-window-reflection-glare-feng-shui/",
    "to": "/zh/desk-placement-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-ergonomic-chair-feng-shui/",
    "to": "/zh/blog/desk-placement-wall-support-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-power-strip-feng-shui/",
    "to": "/zh/blog/home-office-monitor-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-standing-desk-feng-shui/",
    "to": "/zh/blog/desk-placement-wall-support-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/home-office-window-glare-feng-shui/",
    "to": "/zh/desk-placement-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-baking-station-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-bowl-storage-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-coffee-machine-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-cooking-oil-storage-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-counter-doorway-clearance-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-cutting-board-storage-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-electric-hot-pot-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-electric-kettle-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-food-waste-bin-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-gas-stove-ventilation-feng-shui/",
    "to": "/zh/blog/stove-facing-door-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-induction-cooker-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-knife-storage-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-microwave-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-oven-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-sink-overflow-hole-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-spice-rack-feng-shui/",
    "to": "/zh/blog/kitchen-upper-cabinet-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-trash-bin-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-water-dispenser-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/kitchen-water-filter-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/laundry-ironing-board-storage-feng-shui/",
    "to": "/zh/blog/laundry-room-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/laundry-washing-machine-feng-shui/",
    "to": "/zh/blog/laundry-room-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/laundry-washing-machine-leveling-foot-cleaning-feng-shui/",
    "to": "/zh/blog/laundry-room-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-air-conditioner-drainage-feng-shui/",
    "to": "/zh/blog/living-room-air-conditioner-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-air-purifier-feng-shui/",
    "to": "/zh/blog/living-room-air-conditioner-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-ceiling-fan-feng-shui/",
    "to": "/zh/blog/living-room-air-conditioner-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-display-cabinet-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-floor-lamp-cord-storage-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-floor-lamp-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-plant-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-projector-feng-shui/",
    "to": "/zh/blog/living-room-tv-viewing-distance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-recliner-chair-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-robot-vacuum-dock-feng-shui/",
    "to": "/zh/blog/entryway-robot-vacuum-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-rocking-chair-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-speaker-placement-feng-shui/",
    "to": "/zh/blog/living-room-tv-viewing-distance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-tv-console-feng-shui/",
    "to": "/zh/blog/living-room-tv-viewing-distance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-tv-wall-mount-feng-shui/",
    "to": "/zh/blog/living-room-tv-viewing-distance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-window-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/living-room-window-film-feng-shui/",
    "to": "/zh/living-room-furniture-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/mattress-on-floor/",
    "to": "/zh/blog/floor-mattress-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/nordic-small-room-layout/",
    "to": "/zh/small-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/rental-room-layout-planning/",
    "to": "/zh/rental-room-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/seasonal-room-reset-guide/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-floorplan-zones-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-5-ping-two-person-turning-feng-shui/",
    "to": "/zh/blog/tiny-room-layout-under-5-ping/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-bedroom-bed-placement/",
    "to": "/zh/small-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-bed-window-opening-clearance-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-bedside-bookcase-bed-clearance-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-bedside-bookcase-doorway-clearance-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-bedside-bookcase-doorway-sightline-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-clothes-rack-doorway-clearance-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-drawer-unit-doorway-clearance-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-laundry-basket-doorway-clearance-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bed-opening-clearance-feng-shui/",
    "to": "/zh/blog/under-bed-storage-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-charging-cable-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-underbed-drawer-feng-shui/",
    "to": "/zh/blog/under-bed-storage-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-bedside-underbed-seasonal-clothes-feng-shui/",
    "to": "/zh/blog/under-bed-storage-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-doorway-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-electronics-charging-zone-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-important-documents-fire-route-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-laundry-basket-ventilation-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-lift-up-bed-opening-feng-shui/",
    "to": "/zh/blog/under-bed-storage-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-storage-shoes-entryway-capacity-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-wardrobe-door-turning-clearance-feng-shui/",
    "to": "/zh/blog/bedroom-wardrobe-door-opening-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/small-room-window-storage-clearance-feng-shui/",
    "to": "/zh/blog/small-room-storage-zones/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/studio-zoning-layout/",
    "to": "/zh/studio-apartment-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/wardrobe-door-types/",
    "to": "/zh/blog/bedroom-wardrobe-door-opening-clearance-feng-shui/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/layout-guides/10x10-bedroom-layout/",
    "to": "/zh/layout-guides/3x3m-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/layout-guides/10x12-bedroom-queen-desk/",
    "to": "/zh/layout-guides/3x3-6m-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/layout-guides/300-sq-ft-studio-layout/",
    "to": "/zh/studio-apartment-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/layout-guides/narrow-bedroom-layout/",
    "to": "/zh/blog/long-narrow-bedroom-layout/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/mirror-facing-bed-feng-shui/",
    "to": "/zh/blog/mirror-facing-bed-bedroom/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/room-layout-matcher/",
    "to": "/zh/room-size-layout-templates/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/small-space-layout-vault/",
    "to": "/zh/room-size-layout-templates/",
    "note": "2026-12-03 內容精簡：依工作包 apply_redirects.py 套用並展平既有規則"
  },
  {
    "from": "/zh/blog/bedroom-hair-straightener-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-hair-dryer-feng-shui/",
    "note": "2026-12-15 AdSense 低價值內容整理：與房間配置主題無關的清潔文合併到相近主題"
  },
  {
    "from": "/zh/blog/living-room-projector-lens-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-tv-viewing-distance-feng-shui/",
    "note": "2026-12-15 AdSense 低價值內容整理：與房間配置主題無關的清潔文合併到相近主題"
  },
  {
    "from": "/zh/blog/bathroom-washbasin-overflow-hole-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "2026-12-15 AdSense 低價值內容整理：與房間配置主題無關的清潔文合併到相近主題"
  },
  {
    "from": "/zh/blog/kitchen-refrigerator-defrost-drain-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-fridge-feng-shui/",
    "note": "冰箱除霜排水孔怎麼清潔？"
  },
  {
    "from": "/zh/blog/bathroom-toilet-tank-fill-valve-cleaning-feng-shui/",
    "to": "/zh/blog/bathroom-toilet-ventilation-feng-shui/",
    "note": "馬桶水箱進水閥怎麼清潔？"
  },
  {
    "from": "/zh/blog/bedroom-cat-litter-feng-shui/",
    "to": "/zh/blog/humid-bedroom-layout/",
    "note": "臥室貓砂盆放哪裡方便清理？"
  },
  {
    "from": "/zh/blog/living-room-air-purifier-outlet-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-air-conditioner-feng-shui/",
    "note": "空氣清淨機出風口怎麼清潔？"
  },
  {
    "from": "/zh/blog/kitchen-faucet-aerator-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-sink-feng-shui/",
    "note": "廚房水龍頭起泡器怎麼清潔？"
  },
  {
    "from": "/zh/blog/living-room-folding-clothes-rack-feng-shui/",
    "to": "/zh/blog/entryway-coat-rack-feng-shui/",
    "note": "客廳折疊衣帽架怎麼放？"
  },
  {
    "from": "/zh/blog/bedroom-bedside-cabinet-cleaning-feng-shui/",
    "to": "/zh/blog/bedside-table-feng-shui/",
    "note": "床頭櫃怎麼清潔整理？"
  },
  {
    "from": "/zh/blog/kitchen-rice-cooker-steam-vent-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "電子鍋蒸氣孔怎麼清潔？"
  },
  {
    "from": "/zh/blog/dining-room-tablecloth-cleaning-feng-shui/",
    "to": "/zh/blog/dining-room-table-chair-clearance-feng-shui/",
    "note": "餐桌桌巾沾到油漬怎麼清潔？"
  },
  {
    "from": "/zh/blog/kitchen-rice-cooker-inner-lid-cleaning-feng-shui/",
    "to": "/zh/blog/kitchen-countertop-zoning-feng-shui/",
    "note": "電子鍋內蓋和膠圈怎麼洗？"
  },
  {
    "from": "/zh/blog/balcony-flower-pot-tray-cleaning-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "陽台花盆托盤怎麼清潔才不堵排水？"
  },
  {
    "from": "/zh/blog/living-room-game-controller-cleaning-feng-shui/",
    "to": "/zh/blog/living-room-tv-viewing-distance-feng-shui/",
    "note": "遊戲手把怎麼清潔與收納？"
  },
  {
    "from": "/zh/blog/bedroom-cat-tree-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "臥室貓跳台靠窗怎麼放？"
  },
  {
    "from": "/zh/blog/bedroom-window-sill-cleaning-feng-shui/",
    "to": "/zh/blog/bedroom-bed-window-sill-clearance-feng-shui/",
    "note": "臥室窗台怎麼清潔與處理結露？"
  },
  {
    "from": "/zh/blog/balcony-dehumidifier-drain-cleaning-feng-shui/",
    "to": "/zh/blog/balcony-layout-guide/",
    "note": "陽台除濕機排水管怎麼整理？"
  },
  {
    "from": "/support/",
    "to": "/about/",
    "note": "2026-12-23 移除聯盟行銷：商品頁刪除，轉到關於本站"
  },
  {
    "from": "/zh/blog/room-layout-faq/",
    "to": "/zh/blog/room-circulation-width-guide/",
    "note": "2026-12-26 重疊頁合併：走道尺寸併成一篇"
  },
  {
    "from": "/zh/blog/room-layout-mistakes/",
    "to": "/zh/blog/room-circulation-width-guide/",
    "note": "2026-12-26 重疊頁合併：走道尺寸併成一篇"
  },
  {
    "from": "/zh/blog/door-window-room-layout/",
    "to": "/zh/blog/room-circulation-width-guide/",
    "note": "2026-12-26 重疊頁合併：門窗位置併入走道尺寸"
  },
  {
    "from": "/zh/blog/furniture-measurement-checklist/",
    "to": "/zh/blog/moving-furniture-checklist/",
    "note": "2026-12-26 重疊頁合併：量測清單併成一篇"
  },
  {
    "from": "/zh/about/",
    "to": "/about/",
    "note": "2026-12-26 中文信任頁在根目錄"
  },
  {
    "from": "/zh/contact/",
    "to": "/contact/",
    "note": "2026-12-26 中文信任頁在根目錄"
  },
  {
    "from": "/zh/privacy/",
    "to": "/privacy/",
    "note": "2026-12-26 中文信任頁在根目錄"
  },
  {
    "from": "/zh/bed-door-fix-selector/",
    "to": "/zh/blog/bed-facing-door-feng-shui/",
    "note": "2027-01-01 工具併入同題文章"
  },
  {
    "from": "/zh/desk-door-fix-check/",
    "to": "/zh/blog/desk-facing-door-layout/",
    "note": "2027-01-01 工具併入同題文章"
  },
  ...legacyCoverageRedirects,
];
export const redirectSources = new Set(redirects.map((entry) => entry.from));
export const redirectTargets = new Set(redirects.map((entry) => entry.to));
export function renderRedirectsFile() {
  return [
    '# 由 scripts/postbuild-redirects.mjs 從 src/data/redirects.mjs 產生，請勿手動編輯。',
    `# 共 ${redirects.length} 條 301。`,
    '',
    ...redirects.map((entry) => `${entry.from} ${entry.to} 301`),
    '',
  ].join('\n');
}
