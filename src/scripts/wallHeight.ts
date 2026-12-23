/**
 * 掛鐘、掛畫、電視、全身鏡要掛多高：算中心、上下緣和釘子高度，並畫成依比例的牆面圖。
 *
 * 純計算，無 DOM。單位都是公分，電視尺寸用吋。掛鐘的數字和〈客廳掛鐘位置圖〉同一套，
 * 鏡子用平面鏡成像的幾何關係，電視用眼睛到螢幕中心的仰角。
 */

export type WallKind = 'clock' | 'picture' | 'tv' | 'mirror';
export type Below = 'none' | 'seat' | 'cabinet';

export interface WallInput {
  kind: WallKind;
  ceiling: number;
  /** 掛鐘與圓形物件只用 width 當直徑；電視的寬高由 inches 算。 */
  width: number;
  height: number;
  inches: number;
  /** 掛點離物件上緣多遠。 */
  hook: number;
  below: Below;
  belowHeight: number;
  belowWidth: number;
  /** 看電視時眼睛離地高度與到螢幕的距離。 */
  eye: number;
  distance: number;
  tallest: number;
  shortest: number;
}

export interface WallResult {
  input: WallInput;
  width: number;
  height: number;
  center: number;
  top: number;
  bottom: number;
  /** 掛點離地；電視看支架，為 null。 */
  nail: number | null;
  /** 建議範圍內的中心高度。 */
  range: [number, number];
  /** 下方家具或天花板讓建議範圍放不下。 */
  conflict: boolean;
  /** 電視：眼睛到螢幕中心的仰角。 */
  angle: number | null;
  /** 鏡子：照到全身需要的上緣、下緣。 */
  mirrorNeed: { top: number; bottom: number; covers: boolean } | null;
}

export const KIND_LABEL: Record<WallKind, string> = { clock: '掛鐘', picture: '掛畫', tv: '電視', mirror: '全身鏡' };

const base = { width: 40, height: 40, inches: 55, hook: 5, below: 'none', belowHeight: 85, belowWidth: 210, eye: 105, distance: 280, tallest: 175, shortest: 158, ceiling: 260 } as const;
export const WALL_DEFAULTS: Record<WallKind, WallInput> = {
  clock: { ...base, kind: 'clock', width: 35, height: 35 },
  picture: { ...base, kind: 'picture', width: 120, height: 60, below: 'seat' },
  tv: { ...base, kind: 'tv', below: 'cabinet', belowHeight: 45, belowWidth: 180 },
  mirror: { ...base, kind: 'mirror', width: 40, height: 120 },
};

const CEILING_GAP: Record<WallKind, number> = { clock: 40, picture: 15, tv: 15, mirror: 5 };
const CLOCK_SEAT_GAP = 50;
const CLOCK_CABINET_GAP = 30;
const PICTURE_GAP: [number, number] = [15, 30];
const TV_CABINET_GAP = 10;
export const TV_MAX_ANGLE = 15;
/** 眼睛離頭頂約 10 公分。 */
const EYE_BELOW_HEAD = 10;

const tidy = (value: number) => Math.round(value * 10) / 10;
const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high);
export const tvSize = (inches: number) => {
  const cm = (inches * 2.54) / Math.hypot(16, 9);
  return { width: tidy(cm * 16), height: tidy(cm * 9) };
};

export function validateWall(input: WallInput): string {
  const { kind, ceiling, width, height, inches, hook, below, belowHeight, belowWidth, eye, distance, tallest, shortest } = input;
  const between = (value: number, low: number, high: number) => Number.isFinite(value) && value >= low && value <= high;
  if (!between(ceiling, 180, 600)) return '天花板高度請填 180 到 600 公分。';
  if (kind === 'tv') {
    if (!between(inches, 19, 120)) return '電視尺寸請填 19 到 120 吋。';
    if (!between(eye, 40, 190)) return '眼睛高度請填 40 到 190 公分。';
    if (!between(distance, 60, 900)) return '觀看距離請填 60 到 900 公分。';
  } else {
    if (!between(width, 5, 400)) return kind === 'clock' ? '鐘面直徑請填 5 到 400 公分。' : '寬度請填 5 到 400 公分。';
    if (kind !== 'clock' && !between(height, 5, 250)) return '高度請填 5 到 250 公分。';
    if (!between(hook, 0, kind === 'clock' ? width : height)) return '掛點離上緣的距離，要在物件的高度以內。';
  }
  if (kind === 'mirror') {
    if (![tallest, shortest].every((value) => between(value, 80, 220))) return '身高請填 80 到 220 公分。';
    if (shortest > tallest) return '最矮的人不會比最高的人高，請對調兩格數字。';
  } else if (below !== 'none' && (!between(belowHeight, 10, 250) || !between(belowWidth, 20, 600))) {
    return '下方家具請填高 10 到 250、寬 20 到 600 公分。';
  }
  const size = kind === 'tv' ? tvSize(inches).height : kind === 'clock' ? width : height;
  return size + CEILING_GAP[kind] > ceiling ? '這個物件比牆面還高，請檢查尺寸。' : '';
}

export function analyzeWall(input: WallInput): WallResult {
  const { kind, ceiling, below, belowHeight, eye, distance, tallest, shortest } = input;
  const { width, height } = kind === 'tv' ? tvSize(input.inches) : { width: input.width, height: kind === 'clock' ? input.width : input.height };
  const half = height / 2;
  const highest = ceiling - CEILING_GAP[kind] - half;
  const floor = below === 'none' || kind === 'mirror' ? half : belowHeight + half;
  let low: number;
  let high: number;
  let wish: number;
  let conflict = false;
  let mirrorNeed: WallResult['mirrorNeed'] = null;

  if (kind === 'clock') {
    high = Math.min(180, 200 - half, highest);
    low = Math.min(160, high);
    const gap = below === 'seat' ? CLOCK_SEAT_GAP : below === 'cabinet' ? CLOCK_CABINET_GAP : 0;
    if (below !== 'none') low = Math.max(low, floor + gap);
    wish = 170;
  } else if (kind === 'picture') {
    if (below === 'none') [low, high] = [145, 160];
    else [low, high] = [floor + PICTURE_GAP[0], floor + PICTURE_GAP[1]];
    high = Math.min(high, highest);
    if (below === 'none') low = Math.min(low, high);
    wish = 150;
  } else if (kind === 'tv') {
    const rise = distance * Math.tan((TV_MAX_ANGLE * Math.PI) / 180);
    low = Math.max(eye - 10, below === 'none' ? half + 20 : floor + TV_CABINET_GAP);
    high = Math.min(eye + rise, highest);
    wish = eye;
  } else {
    // 平面鏡：上緣要到眼睛與頭頂的中點，下緣不能高過眼睛高度的一半。
    const top = tallest - EYE_BELOW_HEAD / 2;
    const bottom = (shortest - EYE_BELOW_HEAD) / 2;
    mirrorNeed = { top: tidy(top), bottom: tidy(bottom), covers: height >= top - bottom - 1e-9 };
    if (mirrorNeed.covers) {
      low = Math.max(top - half, half + 5);
      high = Math.min(Math.max(bottom + half, low), highest);
      wish = (top + bottom) / 2;
    } else {
      low = high = wish = Math.min(top - half, highest);
    }
  }
  if (low > high + 1e-9) {
    conflict = true;
    // 先避開家具，再避開天花板；兩邊都不夠時貼著家具上方。
    const center = clamp(low, floor, Math.max(floor, ceiling - half));
    [low, high, wish] = [center, center, center];
  }
  const center = tidy(clamp(wish, low, high));
  const top = tidy(center + half);
  return {
    input, width, height, center, top, bottom: tidy(center - half),
    nail: kind === 'tv' ? null : tidy(top - input.hook),
    range: [tidy(low), tidy(high)],
    conflict,
    angle: kind === 'tv' ? tidy((Math.atan2(center - eye, distance) * 180) / Math.PI) : null,
    mirrorNeed,
  };
}

const span = ([from, to]: readonly [number, number]) => (from === to ? `${from}` : `${from} 到 ${to}`);

export function describeWall(result: WallResult): Array<{ title: string; text: string }> {
  const { input, width, height, center, top, bottom, nail, range, conflict, angle, mirrorNeed } = result;
  const { kind, below, belowHeight, belowWidth, ceiling } = input;
  const name = KIND_LABEL[kind];
  const lines = [{
    title: '掛多高',
    text: `${name}中心離地 ${center} 公分，下緣 ${bottom}，上緣 ${top}。${conflict || range[0] === range[1] ? '' : kind === 'tv' ? '螢幕中心越接近眼睛高度越舒服。' : `中心在 ${span(range)} 公分之間都可以。`}`,
  }];
  if (nail !== null) lines.push({ title: '釘子位置', text: `從地面往上量 ${nail} 公分。這是上緣 ${top} 減掉掛點到上緣的 ${input.hook} 公分。` });
  else lines.push({ title: '鎖孔位置', text: '支架的孔位和螢幕中心通常不在同一點。先在牆上標出螢幕中心，再照支架說明書往上或往下換算。' });
  if (conflict) lines.push({ title: '這面牆太擠', text: `下方家具和天花板之間放不下建議的間距。圖上先讓${name}避開家具；比較好的做法是換小一點的，或換一面牆。` });

  if (kind === 'clock') {
    if (below === 'seat') lines.push({ title: '換個位置更好', text: '沙發和床的正上方是掉落範圍，能換到側牆就換。一定要掛這裡，先確認固定牢靠，再留 50 公分以上間距。' });
    if (width < 25 || width > 50) lines.push({ title: '鐘面大小', text: `直徑 ${width} 公分${width < 25 ? '偏小，離 3 公尺看會比較吃力' : '偏大，先用紙剪一個同樣大小的圓貼上去看'}。客廳常用 30 到 45 公分。` });
  }
  if (kind === 'picture') {
    if (below === 'none') lines.push({ title: '為什麼是這個高度', text: '畫廊常用中心離地 145 到 150 公分，台灣居家文章多寫 150 到 160 公分，兩者都以站著的視線為準。主要坐著看，可以再低 10 到 15 公分。' });
    else {
      const [from, to] = [Math.round((belowWidth * 2) / 3), Math.round((belowWidth * 3) / 4)];
      lines.push({ title: '和家具的距離', text: `畫的下緣離家具上緣 ${tidy(bottom - belowHeight)} 公分，常見做法是 15 到 30 公分。離太遠，畫和家具看起來會各自分開。` });
      lines.push({ title: '寬度', text: `家具寬 ${belowWidth} 公分，掛畫總寬抓 ${from} 到 ${to} 公分比較協調。你的 ${width} 公分${width < from ? '偏窄，可以兩三幅並排' : width > belowWidth ? '比家具還寬，建議換小' : width > to ? '稍寬，先貼紙看比例' : '剛好在範圍內'}。` });
    }
    if (below === 'seat') lines.push({ title: '安全', text: '人會靠坐的位置，畫框用兩個掛點，換成壓克力面比玻璃安心。' });
  }
  if (kind === 'tv' && angle !== null) {
    const limit = Math.floor(input.eye + input.distance * Math.tan((TV_MAX_ANGLE * Math.PI) / 180));
    lines.push({
      title: '抬頭角度',
      text: `從眼睛高 ${input.eye} 公分、距離 ${input.distance} 公分看，螢幕中心${Math.abs(angle) < 0.5 ? '和眼睛同高' : `${angle > 0 ? '往上' : '往下'} ${Math.abs(angle)} 度`}。${angle > TV_MAX_ANGLE ? `超過 ${TV_MAX_ANGLE} 度，看久了脖子容易痠，建議降低或坐遠一點。` : `在上下 ${TV_MAX_ANGLE} 度以內。以這個距離，中心最高不要超過 ${Math.min(limit, Math.floor(ceiling - CEILING_GAP.tv - height / 2))} 公分。`}`,
    });
    lines.push({ title: '螢幕大小', text: `${input.inches} 吋的 16:9 螢幕約寬 ${width}、高 ${height} 公分，不含外框。` });
  }
  if (mirrorNeed) {
    lines.push(mirrorNeed.covers
      ? { title: '照得到全身嗎', text: `可以。${input.tallest} 公分的人需要上緣到 ${mirrorNeed.top}，${input.shortest} 公分的人需要下緣低於 ${mirrorNeed.bottom}，這面鏡子兩邊都蓋得到。` }
      : { title: '照得到全身嗎', text: `照不全。要同時照到兩個人的頭和腳，鏡面至少要 ${tidy(mirrorNeed.top - mirrorNeed.bottom)} 公分高，現在少 ${tidy(mirrorNeed.top - mirrorNeed.bottom - height)} 公分。照這個高度掛，頭照得到，${input.shortest} 公分的人看不到自己的腳。` });
    lines.push({ title: '和站多遠無關', text: '平面鏡退後再多步，照到的範圍也不會變大。照不到腳，只能把鏡子往下移或換長一點的。' });
  }
  return lines;
}

/** 依比例的牆面圖。文字只有固定字串，數字都經過驗證，輸出可直接放進 innerHTML。 */
export function renderWallSvg(result: WallResult): string {
  const { input, width, height, center, top, bottom, nail } = result;
  const { kind, ceiling, below, belowHeight, belowWidth } = input;
  const n = (value: number) => Math.round(value * 10) / 10;
  const furniture = below !== 'none' && kind !== 'mirror';
  const wall = Math.max(ceiling * 1.1, (furniture ? Math.max(width, belowWidth) : width) + 170);
  const u = wall / 100;
  const y = (cm: number) => n(ceiling - cm);
  const cx = wall / 2 + 12 * u;
  const x = n(cx - width / 2);
  const text = (tx: number, cm: number, body: string, extra = '') =>
    `<text x="${n(tx)}" y="${n(ceiling - cm + 1.3 * u)}" paint-order="stroke" stroke="#fbf8ef" stroke-width="${n(0.9 * u)}"${extra}>${body}</text>`;
  const stroke = `stroke="#24463b" stroke-width="${n(0.45 * u)}"`;
  const box = (bx: number, from: number, to: number, w: number, fill: string, r = 0) =>
    `<rect x="${n(bx)}" y="${y(to)}" width="${n(w)}" height="${n(to - from)}" rx="${n(r)}" fill="${fill}" ${stroke}/>`;

  let under = '';
  if (furniture) {
    const left = cx - belowWidth / 2;
    under = below === 'seat'
      ? box(left, 12, belowHeight, belowWidth, '#e6d3bd', 1.6 * u) + box(left, 12, Math.min(belowHeight * 0.52, 45), belowWidth, '#f1e3d3', 1.2 * u)
      : box(left, 0, belowHeight, belowWidth, '#ecebe3');
    under += text(cx, Math.min(belowHeight * 0.28, 22), below === 'seat' ? '沙發或床頭' : '櫃子或桌子', ` font-size="${n(3 * u)}"`);
  }
  const object = kind === 'clock'
    ? `<circle cx="${n(cx)}" cy="${y(center)}" r="${n(width / 2)}" fill="#fff" ${stroke}/><path d="M${n(cx)} ${y(center + width * 0.34)}V${y(center)}L${n(cx + width * 0.22)} ${y(center + width * 0.1)}" fill="none" ${stroke} stroke-linecap="round"/>`
    : kind === 'tv' ? box(x, bottom, top, width, '#2c3a36', 0.6 * u)
      : box(x, bottom, top, width, kind === 'mirror' ? '#dcebf1' : '#cfe3d8')
        + (kind === 'picture' ? `<path d="M${n(x + width * 0.1)} ${y(bottom + height * 0.18)}l${n(width * 0.25)} ${n(-height * 0.38)}l${n(width * 0.17)} ${n(height * 0.2)}l${n(width * 0.15)} ${n(-height * 0.3)}l${n(width * 0.23)} ${n(height * 0.48)}z" fill="#8fb8a4"/>` : '');

  // 左側比例人形：鏡子用最高的人，其他用 165 公分。電視改標眼睛高度。
  const stature = kind === 'mirror' ? input.tallest : 165;
  const px = 9 * u;
  const person = kind === 'tv'
    ? `<path d="M${n(2 * u)} ${y(input.eye)}H${n(x)}" stroke="#5b6f8a" stroke-width="${n(0.4 * u)}" stroke-dasharray="${n(1.6 * u)} ${n(1.1 * u)}"/>` + text(2 * u, input.eye - 4 * u, `眼睛 ${input.eye}`, ' text-anchor="start" fill="#40536d"')
    : `<g fill="#aab6c5"><circle cx="${n(px)}" cy="${y(stature - 11)}" r="11"/><rect x="${n(px - 17)}" y="${y(stature - 25)}" width="34" height="${n(stature * 0.36)}" rx="12"/><rect x="${n(px - 13)}" y="${y(stature * 0.52)}" width="11" height="${n(stature * 0.52)}" rx="5"/><rect x="${n(px + 2)}" y="${y(stature * 0.52)}" width="11" height="${n(stature * 0.52)}" rx="5"/></g>`
      + text(px, stature + 3.4 * u, `${stature}`, ' fill="#40536d"');

  const dimX = x - 5 * u;
  const topLabel = Math.max(top, center + 5 * u);
  const bottomLabel = Math.min(bottom, center - 5 * u);
  const dims = `<path d="M${n(dimX)} ${y(0)}V${y(center)}m${n(-1.2 * u)} 0h${n(2.4 * u)}M${n(dimX)} ${y(center)}H${n(cx)}" stroke="#a3431f" stroke-width="${n(0.45 * u)}" fill="none"/>`
    + text(dimX - 1.6 * u, center, `中心 ${center}`, ` text-anchor="end" fill="#a3431f" font-size="${n(4.2 * u)}"`)
    + text(x + width + 1.6 * u, Math.min(topLabel, ceiling - 2 * u), `上緣 ${top}`, ' text-anchor="start"')
    + text(x + width + 1.6 * u, bottomLabel, `下緣 ${bottom}`, ' text-anchor="start"')
    + (nail !== null ? `<circle cx="${n(cx)}" cy="${y(nail)}" r="${n(0.9 * u)}" fill="#a3431f"/>`
      + text(dimX - 1.6 * u, Math.min(Math.max(nail, center + 5.5 * u), ceiling - 2 * u), `釘子 ${nail}`, ` text-anchor="end" fill="#a3431f" font-size="${n(4.2 * u)}"`) : '');
  const pad = 5 * u;
  return `<svg viewBox="${n(-pad / 2)} ${n(-pad)} ${n(wall + pad)} ${n(ceiling + pad * 2)}" role="img" aria-label="${KIND_LABEL[kind]}牆面圖：天花板 ${ceiling} 公分，中心離地 ${center}、上緣 ${top}、下緣 ${bottom} 公分" font-family="'Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif" font-size="${n(3.6 * u)}" font-weight="600" text-anchor="middle" fill="#16483f">`
    + `<rect x="${n(-pad / 2)}" y="${n(-pad)}" width="${n(wall + pad)}" height="${n(ceiling + pad * 2)}" fill="#fbf8ef"/>`
    + `<rect width="${n(wall)}" height="${n(ceiling)}" fill="#fff" ${stroke}/>`
    + `<path d="M0 ${y(0)}H${n(wall)}" stroke="#24463b" stroke-width="${n(1.1 * u)}"/>`
    + under + person + object + dims
    + `<text x="${n(wall / 2)}" y="${n(-1.3 * u)}">天花板 ${ceiling} 公分</text>`
    + '</svg>';
}
