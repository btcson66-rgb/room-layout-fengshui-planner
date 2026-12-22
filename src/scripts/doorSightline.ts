/**
 * 開門視線：站在門口看進來，家具有多少正對門、平移多少能錯開、屏風要多寬多高。
 *
 * 座標以門所在的牆為 y = 0，往室內為正；x 從進門後的左牆量起。單位都是公分。
 * 純計算，無 DOM。只處理視線與尺寸，不判斷吉凶。
 */

export type HingeSide = 'left' | 'right';
export type Swing = 'in' | 'out';

export interface SightlineInput {
  roomWidth: number;
  roomDepth: number;
  doorLeft: number;
  doorWidth: number;
  hinge: HingeSide;
  swing: Swing;
  /** 站立時的眼睛高度。 */
  eyeHeight: number;
  item: { label: string; x: number; y: number; width: number; depth: number; height: number };
}

export interface ScreenPlan {
  /** 屏風離門牆的距離。 */
  distance: number;
  left: number;
  width: number;
  height: number;
  /** 屏風兩側到牆的寬度。 */
  gapLeft: number;
  gapRight: number;
  /** 屏風到家具之間的距離。 */
  gapBehind: number;
}

export interface SightlineResult {
  input: SightlineInput;
  /** 家具落在門洞正前方的寬度，0 代表沒有正對。 */
  overlap: number;
  doorHitsItem: boolean;
  /** 剛好離開門洞正前方要平移幾公分；null 代表那一側空間不夠。 */
  shiftLeft: number | null;
  shiftRight: number | null;
  /** 屏風最少要離門多遠，才不會被門片打到。 */
  minimumScreenDistance: number;
  screen: ScreenPlan | null;
  /** 視線涵蓋範圍（凸多邊形）。 */
  sightArea: Point[];
}

type Point = readonly [number, number];

export const WALKWAY_CM = 75;
export const NARROW_WALKWAY_CM = 60;
/** 眼睛離門框至少這麼遠；人不會把頭貼在門框上。 */
const EYE_INSET_CM = 20;
const SCREEN_CLEARANCE_CM = 10;
const OUTWARD_DOOR_SCREEN_CM = 60;

export function validateSightline(input: SightlineInput): string {
  const { roomWidth, roomDepth, doorLeft, doorWidth, eyeHeight, item } = input;
  const all = [roomWidth, roomDepth, doorLeft, doorWidth, eyeHeight, item.x, item.y, item.width, item.depth, item.height];
  if (!all.every(Number.isFinite)) return '每一格都要填數字。';
  if (![roomWidth, roomDepth].every((value) => value >= 120 && value <= 1500)) return '空間長寬請填 120 到 1500 公分。';
  if (doorWidth < 60 || doorWidth > 200) return '門寬請填 60 到 200 公分。';
  if (doorLeft < 0 || doorLeft + doorWidth > roomWidth) return '門超出這面牆了，請檢查門寬與門到左牆的距離。';
  if (eyeHeight < 90 || eyeHeight > 200) return '眼睛高度請填 90 到 200 公分。';
  if (![item.width, item.depth, item.height].every((value) => value >= 2 && value <= 400)) return '家具尺寸請填 2 到 400 公分。';
  if (item.x < 0 || item.y < 0 || item.x + item.width > roomWidth || item.y + item.depth > roomDepth) return '家具超出空間了，請檢查它到左牆和門牆的距離。';
  return '';
}

function convexHull(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: Point[]) => {
    const chain: Point[] = [];
    for (const point of list) {
      while (chain.length >= 2 && cross(chain[chain.length - 2], chain[chain.length - 1], point) <= 0) chain.pop();
      chain.push(point);
    }
    return chain.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

/** 凸多邊形在 y 這條水平線上的左右端點。 */
function sliceAt(polygon: Point[], y: number): [number, number] {
  const xs: number[] = [];
  polygon.forEach((a, index) => {
    const b = polygon[(index + 1) % polygon.length];
    if ((a[1] - y) * (b[1] - y) > 0) return;
    if (a[1] === b[1]) xs.push(a[0], b[0]);
    else xs.push(a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]));
  });
  return [Math.min(...xs), Math.max(...xs)];
}

const roundUp5 = (value: number) => Math.ceil(value / 5 - 1e-9) * 5;

export function analyzeSightline(input: SightlineInput): SightlineResult {
  const { roomWidth, doorLeft, doorWidth, hinge, swing, eyeHeight, item } = input;
  const doorRight = doorLeft + doorWidth;
  const itemRight = item.x + item.width;
  const overlap = Math.max(0, Math.min(doorRight, itemRight) - Math.max(doorLeft, item.x));

  // 門片掃過以鉸鏈為圓心的四分之一圓；只看門洞這一側。
  const hingeX = hinge === 'left' ? doorLeft : doorRight;
  const nearestX = Math.min(Math.max(hingeX, Math.max(item.x, doorLeft)), Math.min(itemRight, doorRight));
  const doorHitsItem = swing === 'in' && overlap > 0 && Math.hypot(nearestX - hingeX, item.y) < doorWidth;

  const left = itemRight - doorLeft;
  const right = doorRight - item.x;
  const eyes: Point[] = [[doorLeft + EYE_INSET_CM, 0], [doorRight - EYE_INSET_CM, 0]];
  const sightArea = convexHull([
    ...eyes, [item.x, item.y], [itemRight, item.y], [item.x, item.y + item.depth], [itemRight, item.y + item.depth],
  ]);

  const minimumScreenDistance = swing === 'in' ? doorWidth + SCREEN_CLEARANCE_CM : OUTWARD_DOOR_SCREEN_CM;
  let screen: ScreenPlan | null = null;
  if (item.y - minimumScreenDistance >= SCREEN_CLEARANCE_CM) {
    const [from, to] = sliceAt(sightArea, minimumScreenDistance);
    const width = Math.min(roomWidth, roundUp5(to - from));
    const start = Math.min(Math.max(0, (from + to - width) / 2), roomWidth - width);
    // 視線由眼睛連到家具頂端，取近緣與遠緣較高者。
    const height = Math.max(...[item.y, item.y + item.depth].map((y) => eyeHeight + ((item.height - eyeHeight) * minimumScreenDistance) / y));
    screen = {
      distance: minimumScreenDistance,
      left: start,
      width,
      height: roundUp5(height),
      gapLeft: start,
      gapRight: roomWidth - start - width,
      gapBehind: item.y - minimumScreenDistance,
    };
  }

  return {
    input,
    overlap,
    doorHitsItem,
    shiftLeft: overlap > 0 && item.x >= left ? left : null,
    shiftRight: overlap > 0 && roomWidth - itemRight >= right ? right : null,
    minimumScreenDistance,
    screen,
    sightArea,
  };
}

const r = (value: number) => Math.round(value);

export function describeSightline(result: SightlineResult): Array<{ title: string; text: string }> {
  const { input, overlap, screen } = result;
  const { item } = input;
  const inDoorway = (x: number) => x > input.doorLeft && x < input.doorLeft + input.doorWidth;
  const edgeInDoorway = overlap < item.width && (inDoorway(item.x) || inDoorway(item.x + item.width));
  const share = r((overlap / item.width) * 100);
  const hasFire = item.label.includes('爐');
  const lines = [{
    title: '正對多少',
    text: overlap <= 0
      ? `${item.label}不在門洞正前方。從門口仍可能斜著看到，但進門直走不會碰到它。`
      : `${item.label}有 ${Math.ceil(overlap)} 公分落在門洞正前方，占它寬度的 ${share}%。${edgeInDoorway ? '它有邊角落在門洞範圍內，靠那一側走會碰到。' : ''}`,
  }];
  if (result.doorHitsItem) {
    lines.push({ title: '先處理門片', text: `門往內開會打到${item.label}。先移家具或限制開門角度，再談視線。` });
  }
  if (overlap > 0) {
    const moves = [
      result.shiftLeft === null ? '' : `往左 ${Math.ceil(result.shiftLeft)} 公分`,
      result.shiftRight === null ? '' : `往右 ${Math.ceil(result.shiftRight)} 公分`,
    ].filter(Boolean);
    lines.push({
      title: '平移',
      text: hasFire
        ? '爐台、水槽和管線不要自行移動，要改位置請找合格人員。先確認有人站在爐前時，門片打不到他。'
        : moves.length
          ? `${moves.join('，或')}，就會離開門洞正前方。移過去之前先量那一側的插座、窗和走道。`
          : `左右兩側都不夠它完全移開，可以${item.depth < item.width ? '改試轉 90 度，或' : ''}只移開最常撞到的那個角。`,
    });
  }
  if (!screen) {
    lines.push({ title: '屏風', text: `屏風至少要離門 ${r(result.minimumScreenDistance)} 公分，後面還要留 ${SCREEN_CLEARANCE_CM} 公分，但${item.label}離門只有 ${r(item.y)} 公分，中間放不下。` });
  } else {
    // 往室內開的門全開時停在鉸鏈那一側，可能剛好堵住屏風旁的路。
    const leafX = input.hinge === 'left' ? input.doorLeft : input.doorLeft + input.doorWidth;
    const sides = [
      { name: '左', gap: screen.gapLeft, toLeaf: screen.left - leafX, hinged: input.hinge === 'left' },
      { name: '右', gap: screen.gapRight, toLeaf: leafX - screen.left - screen.width, hinged: input.hinge === 'right' },
    ].map((side) => ({
      ...side,
      blocked: input.swing === 'in' && side.hinged
        && Math.hypot(Math.max(0, side.toLeaf), screen.distance - input.doorWidth) < NARROW_WALKWAY_CM,
    })).sort((a, b) => b.gap - a.gap);
    const best = sides.find((side) => side.gap >= NARROW_WALKWAY_CM && !side.blocked) ?? sides[0];
    const widest = best.gap;
    const verdict = widest < NARROW_WALKWAY_CM
      ? `兩側最寬只剩 ${r(widest)} 公分，走不過去，不建議放。`
      : `${best.name}側留 ${r(widest)} 公分可走${widest < WALKWAY_CM ? '，單人勉強' : ''}。${best.blocked ? '門片也開在這一側，全開時會擋住這條路，要先關門才走得過去。' : ''}${screen.gapBehind < NARROW_WALKWAY_CM ? `屏風後面到${item.label}只有 ${r(screen.gapBehind)} 公分，不能當走道。` : ''}`;
    lines.push({
      title: '屏風',
      text: `放在離門 ${r(screen.distance)} 公分處，要 ${screen.width} 公分寬、${screen.height} 公分高才能完全遮住。${verdict}`,
    });
    if (widest >= NARROW_WALKWAY_CM && screen.height > 150) {
      lines.push({ title: '高度提醒', text: '這個高度的屏風重心高，要固定在牆或地面。只想遮住雜亂處，可以降低高度，但會看到上半部。' });
    }
  }
  if (hasFire) lines.push({ title: '爐火安全', text: '屏風和門簾都不是防火設備，不要靠近爐火，也不要擋住爐前站位、排煙和出口。' });
  return lines;
}

/** 依比例繪圖，門在下方。數字以外只用到固定的 label，label 會跳脫。 */
export function renderSightlineSvg(result: SightlineResult, idPrefix = 'sightline'): string {
  const { roomWidth: W, roomDepth: D, doorLeft, doorWidth, hinge, swing, item } = result.input;
  const n = (value: number) => Math.round(value * 10) / 10;
  const unit = Math.max(W, D * 0.75) / 100;
  const pad = 8 * unit;
  const foot = (swing === 'out' ? doorWidth + 8 * unit : 14 * unit);
  const y = (value: number) => D - value;
  const label = item.label.replace(/[&<>"]/g, '');
  const text = (x: number, ty: number, size: number, fill: string, body: string, anchor = 'middle') =>
    `<text x="${n(x)}" y="${n(ty)}" font-size="${n(size * unit)}" fill="${fill}" text-anchor="${anchor}" font-weight="700" paint-order="stroke" stroke="#fbf8ef" stroke-width="${n(0.9 * unit)}">${body}</text>`;

  const hingeX = hinge === 'left' ? doorLeft : doorLeft + doorWidth;
  const freeX = hinge === 'left' ? doorLeft + doorWidth : doorLeft;
  const direction = swing === 'in' ? -1 : 1;
  const sweep = (hinge === 'left') === (swing === 'in') ? 1 : 0;
  const s = result.screen;
  const itemLabelY = Math.min(Math.max(y(item.y + item.depth / 2) + 1.6 * unit, 7 * unit), D - 3 * unit);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(-pad)} ${n(-pad)} ${n(W + pad * 2)} ${n(D + pad + foot)}" role="img" aria-labelledby="${idPrefix}-title ${idPrefix}-desc" font-family="'Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif">`
    + `<title id="${idPrefix}-title">從門口看${label}的視線平面圖</title>`
    + `<desc id="${idPrefix}-desc">空間 ${n(W)} 乘 ${n(D)} 公分，門在下方。${describeSightline(result).map((line) => `${line.title}：${line.text}`).join('').replace(/[&<>"]/g, '')}</desc>`
    + `<rect x="${n(-pad)}" y="${n(-pad)}" width="${n(W + pad * 2)}" height="${n(D + pad + foot)}" fill="#fbf8ef"/>`
    + `<rect width="${n(W)}" height="${n(D)}" fill="#fff"/>`
    + `<rect x="${n(doorLeft)}" width="${n(doorWidth)}" height="${n(D)}" fill="#d6e6ee" opacity="0.6"/>`
    + `<polygon points="${result.sightArea.map(([px, py]) => `${n(px)},${n(y(py))}`).join(' ')}" fill="#e2a33b" opacity="0.28"/>`
    + `<rect x="${n(item.x)}" y="${n(y(item.y + item.depth))}" width="${n(item.width)}" height="${n(item.depth)}" fill="#dfe8df" stroke="#285c4d" stroke-width="${n(0.6 * unit)}"/>`
    + `<rect width="${n(W)}" height="${n(D)}" fill="none" stroke="#283f39" stroke-width="${n(1.4 * unit)}"/>`
    + `<rect x="${n(doorLeft)}" y="${n(D - unit)}" width="${n(doorWidth)}" height="${n(2 * unit)}" fill="#fbf8ef"/>`
    + `<path d="M${n(hingeX)} ${n(D)}V${n(D + direction * doorWidth)}A${n(doorWidth)} ${n(doorWidth)} 0 0 ${sweep} ${n(freeX)} ${n(D)}" fill="none" stroke="#9b6a3c" stroke-width="${n(0.6 * unit)}" stroke-dasharray="${n(1.8 * unit)} ${n(1.3 * unit)}"/>`
    + (s ? `<rect x="${n(s.left)}" y="${n(y(s.distance) - 1.2 * unit)}" width="${n(s.width)}" height="${n(2.4 * unit)}" fill="#aa492b"/>`
      + text(s.left + s.width / 2, y(s.distance) + 6.4 * unit, 4, '#8a3820', `屏風寬 ${s.width}`) : '')
    + text(Math.min(Math.max(item.x + item.width / 2, 12 * unit), W - 12 * unit), itemLabelY, 4.6, '#1d4437', label)
    + text(doorLeft + doorWidth / 2, D + (swing === 'out' ? -3 : 6) * unit, 4.2, '#6b4a28', '門')
    + text(W / 2, -2.6 * unit, 4, '#4f584f', `${n(W)} 公分`)
    + '</svg>';
}
