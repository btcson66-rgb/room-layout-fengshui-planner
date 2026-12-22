/**
 * 坪數換算器下方的房間俯視圖：把長寬換成一張依比例、擺好家具的圖。
 *
 * 純計算，無 DOM。家具只會放在牆內、互不重疊、避開門片開啟範圍，且床邊保留走道的位置，
 * 從門口也要走得到每一件；放不下就列入 missing，不硬塞。單位皆為公分，原點在左上角，門固定在下方那面牆。
 */

export const WALKWAY_CM = 60;
export const DOOR_CM = 90;
const DOOR_OFFSET_CM = 10;
const CHAIR_CM = 60;
const PING_PER_SQUARE_CM = 3025 / 100000000;
/** 超過這個坪數，通常是一整戶而不是一個房間。 */
export const WHOLE_HOME_PING = 15;
export const MIN_SIDE_CM = 100;
export const MAX_SIDE_CM = 10000;

export interface Rect { x: number; y: number; w: number; h: number }
export type FurnitureKind = 'bed' | 'wardrobe' | 'desk' | 'chair' | 'sofa';
export interface Item extends Rect { kind: FurnitureKind; label: string }
export interface PingLayout {
  width: number;
  length: number;
  door: (Rect & { side: 'left' | 'right' }) | null;
  items: Item[];
  /** 床邊與衣櫃、沙發前方要留空的範圍，只供計算，不畫出來。 */
  clear: Rect[];
  missing: string[];
  /** 床邊最窄的走道；沒有床時為 null。 */
  walkway: (Rect & { cm: number }) | null;
}

export const pingOf = (width: number, length: number) => width * length * PING_PER_SQUARE_CM;

const to5 = (value: number) => Math.round(value / 5) * 5;

/** 快速按鈕的長寬：3:4 長方形、取 5 公分整數。5 坪沿用換算器原本的 330 × 500。 */
export function presetSize(ping: number): { width: number; length: number } {
  if (ping === 5) return { width: 330, length: 500 };
  const short = Math.sqrt((ping / PING_PER_SQUARE_CM) * 0.75);
  return { width: to5(short), length: to5((short * 4) / 3) };
}

export const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

type Wall = 'left' | 'right' | 'top' | 'bottom';
const rect = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });

/** 貼著某面牆、離角落 at 公分的家具，加上它前方的一塊空間。 */
function against(wall: Wall, at: number, long: number, deep: number, front: number, W: number, L: number): [Rect, Rect] {
  if (wall === 'left') return [rect(0, at, deep, long), rect(deep, at, front, long)];
  if (wall === 'right') return [rect(W - deep, at, deep, long), rect(W - deep - front, at, front, long)];
  if (wall === 'top') return [rect(at, 0, long, deep), rect(at, deep, long, front)];
  return [rect(at, L - deep, long, deep), rect(at, L - deep - front, long, front)];
}

const BEDS = [
  { label: '雙人床', wide: 152, score: 16 },
  { label: '單人床', wide: 105, score: 8 },
] as const;
const BED_LONG = 188;
const PIECES = [
  { kind: 'wardrobe', label: '衣櫃', long: 120, deep: 60, front: WALKWAY_CM, score: 4, walls: ['right', 'left', 'top', 'bottom'] },
  { kind: 'desk', label: '書桌', long: 120, deep: 60, front: CHAIR_CM, score: 2, walls: ['right', 'left', 'bottom', 'top'] },
  { kind: 'sofa', label: '三人沙發', long: 210, deep: 90, front: WALKWAY_CM, score: 1, walls: ['left', 'bottom', 'right', 'top'] },
] as const;

/**
 * 60 公分寬的人能不能從門口走到每一個 targets。只需檢查貼著牆或家具邊緣的位置，
 * 因為任何走得通的路線都能推到這些邊線上。椅子推進桌下，不算擋路。
 */
function walkable(door: Rect, solid: Rect[], targets: Rect[], W: number, L: number): boolean {
  const b = WALKWAY_CM;
  const lines = (max: number, edges: number[]) => [...new Set([0, max, ...edges])].filter((v) => v >= 0 && v <= max).sort((p, q) => p - q);
  const xs = lines(W - b, [door.x, ...solid.flatMap((r) => [r.x - b, r.x + r.w])]);
  const ys = lines(L - b, solid.flatMap((r) => [r.y - b, r.y + r.h]));
  const open = (r: Rect) => !solid.some((other) => overlaps(r, other));
  const seen = new Set<number>();
  const queue = [[xs.indexOf(door.x), ys.length - 1]];
  const left = new Set(targets);
  while (queue.length && left.size) {
    const [i, j] = queue.pop()!;
    const key = i * ys.length + j;
    if (seen.has(key)) continue;
    seen.add(key);
    for (const [p, q] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
      if (p < 0 || q < 0 || p >= xs.length || q >= ys.length || seen.has(p * ys.length + q)) continue;
      const [x, y] = [Math.min(xs[i], xs[p]), Math.min(ys[j], ys[q])];
      const swept = rect(x, y, Math.abs(xs[i] - xs[p]) + b, Math.abs(ys[j] - ys[q]) + b);
      if (!open(swept)) continue;
      for (const target of left) if (overlaps(swept, target)) left.delete(target);
      queue.push([p, q]);
    }
  }
  return !left.size;
}

type Attempt = PingLayout & { score: number };

function attempt(W: number, L: number, side: 'left' | 'right', bed: (typeof BEDS)[number] | null, turned: boolean, centred: boolean): Attempt | null {
  const door = W >= MIN_SIDE_CM && L >= MIN_SIDE_CM
    ? { ...rect(side === 'left' ? DOOR_OFFSET_CM : W - DOOR_CM - DOOR_OFFSET_CM, L - DOOR_CM, DOOR_CM, DOOR_CM), side }
    : null;
  if (!door) return null;
  const items: Item[] = [];
  const clear: Rect[] = [];
  const missing: string[] = [];
  const inside = (r: Rect) => r.x >= 0 && r.y >= 0 && r.x + r.w <= W && r.y + r.h <= L;
  const free = (solid: Rect[], open: Rect[]) =>
    [...solid, ...open].every(inside)
    && solid.every((r) => ![door, ...items, ...clear].some((other) => overlaps(r, other)))
    && open.every((r) => !items.some((other) => overlaps(r, other)));
  let score = 0;

  if (bed) {
    const [w, h] = turned ? [BED_LONG, bed.wide] : [bed.wide, BED_LONG];
    const body = rect(0, 0, w, h);
    const aisle = turned ? rect(0, h, w, WALKWAY_CM) : rect(w, 0, WALKWAY_CM, h);
    if (!free([body], [aisle])) return null;
    items.push({ ...body, kind: 'bed', label: bed.label });
    clear.push(aisle);
    if (!walkable(door, items, clear, W, L)) return null;
    score += bed.score;
  }

  for (const piece of PIECES) {
    const chair = piece.kind === 'desk';
    let spot: [Rect, Rect] | undefined;
    const targets = [...clear, ...items.filter((item) => item.kind === 'chair')];
    for (const wall of piece.walls) {
      const span = (wall === 'left' || wall === 'right' ? L : W) - piece.long;
      const step = Math.max(5, to5(span / 60));
      const run: [Rect, Rect][] = [];
      for (let at = 0; at <= span; at = at < span ? Math.min(at + step, span) : span + 1) {
        const [body, front] = against(wall, at, piece.long, piece.deep, piece.front, W, L);
        if (free(chair ? [body, front] : [body], chair ? [] : [front])) run.push([body, front]);
        else if (run.length) break;
      }
      // 衣櫃靠角落；其他家具先試那段空牆的中間，看起來比較像真的房間。
      if (centred && piece.kind !== 'wardrobe' && run.length) run.unshift(run[run.length >> 1]);
      const solid = items.filter((item) => item.kind !== 'chair');
      spot = run.find(([body, front]) => walkable(door, [...solid, body], [...targets, front], W, L));
      if (spot) break;
    }
    if (!spot) { missing.push(piece.label); continue; }
    items.push({ ...spot[0], kind: piece.kind, label: piece.label });
    if (chair) items.push({ ...spot[1], kind: 'chair', label: '椅子' });
    else clear.push(spot[1]);
    score += piece.score;
  }
  return { width: W, length: L, door, items, clear, missing, walkway: walkwayBeside(items, W, L), score };
}

function walkwayBeside(items: Item[], W: number, L: number): PingLayout['walkway'] {
  const bed = items.find((item) => item.kind === 'bed');
  if (!bed) return null;
  const turned = bed.w === BED_LONG;
  let end = turned ? L : W;
  let from = turned ? bed.w / 2 : bed.h * 0.8;
  for (const item of items) {
    if (item === bed) continue;
    const start = turned ? item.y : item.x;
    const beside = turned ? item.x < bed.w && item.y >= bed.h : item.y < bed.h && item.x >= bed.w;
    if (!beside || start >= end) continue;
    end = start;
    const [low, high] = turned ? [item.x, Math.min(item.x + item.w, bed.w)] : [item.y, Math.min(item.y + item.h, bed.h)];
    from = (low + high) / 2;
  }
  return turned
    ? { ...rect(from, bed.h, 0, end - bed.h), cm: end - bed.h }
    : { ...rect(bed.w, from, end - bed.w, 0), cm: end - bed.w };
}

/** 依固定順序試幾種擺法，取放得下最多（床優先）的第一種；同樣的長寬永遠得到同一張圖。 */
export function planPing(width: number, length: number): PingLayout {
  let best: Attempt | null = null;
  search: for (const bed of [...BEDS, null]) {
    for (const turned of bed ? [false, true] : [false]) {
      for (const side of ['right', 'left'] as const) {
        for (const centred of [true, false]) {
          const next = attempt(width, length, side, bed, turned, centred);
          if (next && (!best || next.score > best.score)) best = next;
          if (best && !best.missing.length) break search;
        }
      }
    }
    if (best) break;
  }
  if (!best) {
    return { width, length, door: null, items: [], clear: [], missing: ['床', ...PIECES.map((piece) => piece.label)], walkway: null };
  }
  const { score: _score, ...layout } = best;
  const bed = layout.items.find((item) => item.kind === 'bed');
  if (!bed) layout.missing.unshift('床');
  else if (bed.label === '單人床') layout.missing.unshift('雙人床');
  return layout;
}

/** 取一位小數；離整數不到 0.1 坪就寫整數，例如 500 × 665 公分是 10.06 坪，寫 10 坪。 */
const roundPing = (ping: number) => (ping >= 1 && Math.abs(ping - Math.round(ping)) < 0.1 ? Math.round(ping) : Math.round(ping * 10) / 10);

const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join('、')}和${names.at(-1)}` : names[0]);

/** 一句話說明放得下什麼、床邊走道剩多少。 */
export function describePing(layout: PingLayout): string {
  const { width, length, items, missing, walkway } = layout;
  const size = `${width} × ${length} 公分（約 ${roundPing(pingOf(width, length))} 坪）`;
  const placed = items.filter((item) => item.kind !== 'chair').map((item) => item.label);
  if (!placed.length) return `${size}放不下床、衣櫃、書桌或沙發。`;
  const others = missing.filter((name) => !name.includes('床'));
  return `${size}放得下${list(placed)}`
    + (walkway ? `，床邊最窄的走道 ${walkway.cm} 公分。` : '。')
    + (missing.includes('床') ? `床邊留不出 ${WALKWAY_CM} 公分走道，所以沒有畫床。` : '')
    + (missing.includes('雙人床') ? '雙人床擺不進去，改畫單人床。' : '')
    + (others.length ? `照這樣擺，${list(others)}放不下。` : '');
}

/** 圖容易讓人誤會時的提醒：太大不會是一個房間，太狹長多半是只改了坪數、沒改寬度。 */
export function cautionPing(width: number, length: number): string {
  const ping = pingOf(width, length);
  const ratio = Math.max(width, length) / Math.min(width, length);
  return (ping > WHOLE_HOME_PING
    ? `${Math.round(ping)} 坪通常是一整戶，會再隔成好幾個房間；圖上沒有隔間，只是用家具比大小。`
    : '')
    + (ratio >= 4 ? '這組長寬很狹長，如果不是實際形狀，請把寬度一起改掉。' : '');
}

const FILL: Record<FurnitureKind, string> = { bed: '#cfe3d8', wardrobe: '#ecebe3', desk: '#e3e9d6', chair: 'none', sofa: '#f1e3d3' };
const VIEW_W = 300;
const LEFT = 26;
const TOP = 24;

/** 依比例畫圖。輸入只有數字，文字都是上面的固定字串，輸出可直接放進 innerHTML。 */
export function renderPingSvg(layout: PingLayout): string {
  const { width: W, length: L, door, items, walkway } = layout;
  const s = Math.min((VIEW_W - LEFT * 2) / W, 360 / L);
  const n = (value: number) => Math.round(value * 10) / 10;
  const w = W * s;
  const h = L * s;
  const x0 = (VIEW_W - w) / 2;
  const height = n(h + TOP + 22);
  const text = (x: number, y: number, body: string, extra = '') => `<text x="${n(x)}" y="${n(y)}"${extra}>${body}</text>`;

  let grid = '';
  if (s * 100 >= 14) {
    for (let x = 100; x < W; x += 100) grid += `M${n(x * s)} 0V${n(h)}`;
    for (let y = 100; y < L; y += 100) grid += `M0 ${n(y * s)}H${n(w)}`;
  }

  const furniture = items.map((item) => {
    const [ix, iy, iw, ih] = [item.x * s, item.y * s, item.w * s, item.h * s];
    const chair = item.kind === 'chair';
    const box = `<rect x="${n(ix)}" y="${n(iy)}" width="${n(iw)}" height="${n(ih)}" rx="2" fill="${FILL[item.kind]}" stroke="${chair ? '#8aa79b' : '#24463b'}"${chair ? ' stroke-dasharray="3 3"' : ''}/>`;
    const chars = [...item.label];
    const [cx, cy] = [ix + iw / 2, iy + ih / 2];
    if (chars.length * 12 + 2 <= iw && ih >= 14) return box + text(cx, cy + 4, item.label);
    if (chars.length * 13 + 2 <= ih && iw >= 13) {
      return box + chars.map((char, i) => text(cx, cy + 4 + (i - (chars.length - 1) / 2) * 13, char)).join('');
    }
    return box;
  }).join('');

  let doorway = '';
  if (door) {
    const [a, b] = [door.x * s, (door.x + door.w) * s];
    const [hinge, tip] = door.side === 'right' ? [b, a] : [a, b];
    const r = n(DOOR_CM * s);
    doorway = `<path d="M${n(a)} ${n(h)}H${n(b)}" stroke="#ebf4ef" stroke-width="5"/>`
      + `<path d="M${n(hinge)} ${n(h)}V${n(h - DOOR_CM * s)}" stroke="#24463b" stroke-width="2"/>`
      + `<path d="M${n(hinge)} ${n(h - DOOR_CM * s)}A${r} ${r} 0 0 ${door.side === 'right' ? 0 : 1} ${n(tip)} ${n(h)}" fill="none" stroke="#24463b" stroke-dasharray="3 3"/>`
      + (r >= 20 ? text((a + b) / 2, h - r * 0.3, '門') : '');
  }

  let aisle = '';
  if (walkway && walkway.cm * s >= 24) {
    const [ax, ay, aw, ah] = [walkway.x * s, walkway.y * s, walkway.w * s, walkway.h * s];
    aisle = `<path d="M${n(ax)} ${n(ay)}${aw ? `h${n(aw)}m0 -4v8M${n(ax)} ${n(ay - 4)}v8` : `v${n(ah)}m-4 0h8M${n(ax - 4)} ${n(ay)}h8`}" stroke="#a3431f" fill="none"/>`
      + text(ax + aw / 2 + (ah ? 14 : 0), ay + ah / 2 + (ah ? 4 : -5), String(walkway.cm), ' fill="#a3431f"');
  }

  return `<svg viewBox="0 0 ${VIEW_W} ${height}" role="img" aria-label="${W} × ${L} 公分房間俯視圖" font-size="12" font-weight="600" text-anchor="middle" fill="#16483f">`
    + text(VIEW_W / 2, 15, `寬 ${W} 公分`)
    + text(0, 0, `長 ${L} 公分`, ` transform="translate(${n(x0 - 9)} ${n(TOP + h / 2)}) rotate(-90)"`)
    + `<g transform="translate(${n(x0)} ${TOP})"><rect width="${n(w)}" height="${n(h)}" fill="#fff"/>`
    + (grid ? `<path d="${grid}" stroke="#c3d8cd" stroke-width=".7"/>` : '')
    + furniture + aisle
    + `<rect width="${n(w)}" height="${n(h)}" fill="none" stroke="#24463b" stroke-width="3"/>${doorway}</g></svg>`;
}
