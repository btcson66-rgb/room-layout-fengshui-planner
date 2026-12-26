/** 平面圖符號資料。網頁、下載圖表和測試都讀這一份。圖是自己畫的，尺寸都有出處。 */
import { INK, PAPER, circle, dot, ellipse, line, path, rect, text, wall } from './planDrawing.ts';

export const SYMBOL_CATEGORIES = [
  { id: 'door', label: '門', words: ['門'] },
  { id: 'window', label: '窗', words: ['窗'] },
  { id: 'wall', label: '牆、柱、樓梯', words: [] },
  { id: 'kitchen', label: '廚房', words: ['廚房'] },
  { id: 'bath', label: '衛浴、洗衣', words: ['衛浴', '浴室'] },
  { id: 'furniture', label: '家具', words: ['家具'] },
  { id: 'power', label: '插座、燈、冷氣', words: ['水電', '電氣'] },
] as const;
export type SymbolCategory = (typeof SYMBOL_CATEGORIES)[number]['id'];

/** 公分。最大值是 null 表示「以上」，最小值是 null 表示「以下」。 */
export type Measure = [name: string, min: number | null, max: number | null];
export interface SymbolSize {
  label?: string;
  parts: Measure[];
}
export interface SymbolLink {
  label: string;
  href: string;
}
export interface PlanSymbol {
  id: string;
  name: string;
  category: SymbolCategory;
  /** 俗名、圖上的縮寫、搜尋常打的字。 */
  aliases: string[];
  /** 120 × 90 的 SVG 內容。 */
  draw: string;
  tells: string;
  check: string;
  sizes?: SymbolSize[];
  /** 補充尺寸是怎麼來的。沒有可靠尺寸的符號就不寫。 */
  sizeNote?: string;
  sources?: SymbolLink[];
}

const DOOR: SymbolLink = { label: 'PRO360 房間門', href: 'https://www.pro360.com.tw/price/room_door' };
const BATH: SymbolLink = { label: 'PRO360 浴室尺寸', href: 'https://www.pro360.com.tw/guide/bathroom_size' };
const WINDOW: SymbolLink = { label: 'PRO360 窗戶尺寸', href: 'https://www.pro360.com.tw/guide/ready_made_window_sizes' };
const KITCHEN: SymbolLink = { label: 'PRO360 廚房尺寸', href: 'https://www.pro360.com.tw/guide/kitchen_size' };
const HOB: SymbolLink = { label: '商業周刊', href: 'https://www.businessweekly.com.tw/style/blog/6526' };
const PLAN_REVIEW: SymbolLink = { label: 'PRO360 看設計圖', href: 'https://www.pro360.com.tw/guide/review_design_plans' };
const FRIDGE: SymbolLink = { label: 'LG 冰箱尺寸', href: 'https://www.lg.com/tw/appliance-tips-and-guides/refrigerators/standard-refrigerator-size-should-choose/' };
const WASHER: SymbolLink = { label: 'LG 洗衣機尺寸', href: 'https://www.lg.com/tw/appliance-tips-and-guides/washer-dryers/how-to-choose-standard-washing-machine-size/' };
const AIRCON: SymbolLink = { label: 'LG LS-0910VHP 規格', href: 'https://www.lg.com/tw/air-conditioners/lg-LS-0910VHP-split-air-conditioners' };
const STAIR_CODE: SymbolLink = { label: '建築技術規則第 33 條', href: 'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0070115&flno=33' };
const HUNDRED: SymbolLink = { label: '100 室內設計', href: 'https://www.100.com.tw/article/7732' };
const BRICK: SymbolLink = { label: 'PRO360 隔間材料', href: 'https://www.pro360.com.tw/guide/how_to_choose_drywall' };
const WHITE_BRICK: SymbolLink = { label: 'PRO360 白磚', href: 'https://www.pro360.com.tw/price/drywall' };
const CNS: SymbolLink = { label: '國家標準 CNS 11567', href: 'https://www.cnsonline.com.tw/?node=detail&generalno=11567&locale=zh_TW' };
const BED_GUIDE: SymbolLink = { label: '床的尺寸對照表', href: '/zh/blog/bed-size-room-guide/' };
const PING_GUIDE: SymbolLink = { label: '各坪數家具擺法', href: '/zh/blog/ping-size-conversion-guide/' };

const thin = { width: 1 };
const dashed = { width: 1.6, dash: '6 4' };
const windowWall = wall(4, 38, 18, 16) + wall(98, 38, 18, 16);
const windowFrame = path('M22 38H98M22 54H98');
const arrowRight = (x: number, y: number): string => path(`M${x - 5} ${y - 4}L${x} ${y}L${x - 5} ${y + 4}`);
const arrowLeft = (x: number, y: number): string => path(`M${x + 5} ${y - 4}L${x} ${y}L${x + 5} ${y + 4}`);
const slashes = Array.from({ length: 13 }, (_, index) => line(17 + index * 7, 32, 20 + index * 7, 58, { width: 1.3 })).join('');
const drainGrid = [-12, -6, 0, 6, 12].map((offset) => {
  const half = Math.round(Math.sqrt(18 * 18 - offset * offset) * 10) / 10;
  return path(`M${44 + offset} ${45 - half}V${45 + half}M${44 - half} ${45 + offset}H${44 + half}`, thin);
}).join('');

export const PLAN_SYMBOLS: PlanSymbol[] = [
  {
    id: 'single-door', name: '單開門', category: 'door', aliases: ['平開門', '房門', '房間門', '浴室門', '門的方向', '開門方向', '門扇', '弧線', '四分之一圓', 'D', 'door'],
    draw: wall(4, 70, 24, 10) + wall(92, 70, 24, 10) + path('M28 6A64 64 0 0 1 92 70', thin) + rect(28, 6, 4, 64),
    tells: '直線是門片，四分之一圓是門片掃過的地板。弧線畫在哪一間，門就往哪一間開。直線接著牆的那一端是鉸鏈，門把在另一端。',
    sizes: [{ label: '房門', parts: [['寬', 80, 90]] }, { label: '浴室門', parts: [['寬', 75, 80]] }],
    sizeNote: '本站的示例房門用 80。規格品是 90 × 210，老公寓的浴室門可能只有 60 到 70。',
    sources: [DOOR, BATH],
    check: '把門完全打開，量門片到對側門框的距離，那才是家具過得去的寬度。再看弧線裡有沒有櫃子或床。',
  },
  {
    id: 'double-door', name: '雙開門', category: 'door', aliases: ['對開門', '雙扇門', '子母門', '兩扇門', 'double door'],
    draw: wall(2, 70, 16, 10) + wall(102, 70, 16, 10) + path('M18 28A42 42 0 0 1 60 70M102 28A42 42 0 0 0 60 70', thin) + rect(18, 28, 4, 42) + rect(98, 28, 4, 42),
    tells: '兩條弧線在中間碰頭。兩扇一樣寬是對開門，一大一小是子母門。',
    check: '先量只開一扇時能過多寬，平常走的就是那個寬度。再請人把另一扇的插銷拉開，試一次兩扇全開。',
  },
  {
    id: 'sliding-door', name: '拉門', category: 'door', aliases: ['推拉門', '橫拉門', '滑門', '隱藏門', '穀倉門', 'sliding door'],
    draw: wall(4, 52, 50, 10) + wall(100, 52, 16, 10) + rect(30, 44, 50, 5) + line(36, 30, 76, 30) + arrowRight(76, 30) + arrowLeft(36, 30),
    tells: '門片畫在牆的旁邊，沒有弧線，表示門往旁邊滑。門片會收進牆裡的，畫在兩條牆線中間。',
    check: '門片滑過去的那段牆不能掛東西，也不能裝開關和插座。量一下那段牆有沒有比開口長。',
  },
  {
    id: 'folding-door', name: '折疊門', category: 'door', aliases: ['摺疊門', '折門', '鋸齒線', 'folding door'],
    draw: wall(4, 58, 16, 10) + wall(100, 58, 16, 10) + line(20, 63, 100, 63, { width: 1, dash: '4 3' }) + path('M20 62L31 32L42 62L53 32L64 62', { width: 2.6 }),
    tells: '鋸齒線是一片一片折起來的門片，虛線是它的軌道。',
    check: '門片收起來還是會占一段開口。把門推到底，量剩下的寬度。',
  },
  {
    id: 'main-entrance', name: '大門、入口', category: 'door', aliases: ['玄關門', '進戶門', '出入口', '三角形', '入口箭頭', 'entrance'],
    draw: wall(4, 56, 24, 14) + wall(80, 56, 36, 14) + path('M28 4A52 52 0 0 1 80 56', thin) + rect(28, 4, 4, 52) + path('M54 74L45 87H63Z', { fill: INK, width: 1 }),
    tells: '畫法和房門一樣，開在外牆上。實心三角形或箭頭指的是走進屋內的方向，讀圖時從這裡開始走。',
    sizes: [{ parts: [['寬', 90, 90]] }],
    sizeNote: '這是本站示例用的寬度。大門尺寸差很多，要現場量。',
    check: '搬沙發和冰箱之前，量大門打開後的淨寬，也量電梯門和樓梯轉角。',
  },
  {
    id: 'sliding-window', name: '橫拉窗', category: 'window', aliases: ['推拉窗', '拉窗', '鋁窗', '窗戶', 'W', 'window'],
    draw: windowWall + windowFrame + rect(22, 41, 43, 4) + rect(55, 47, 43, 4) + line(40, 26, 80, 26) + arrowRight(80, 26) + arrowLeft(40, 26),
    tells: '牆的缺口裡有兩片錯開的窗扇。兩片窗一次只能打開一邊，通風的寬度大約是窗寬的一半。',
    sizes: [{ parts: [['寬', 120, 200]] }],
    sources: [WINDOW],
    check: '看會動的是哪一片。書桌或床擋住那一側，窗就不好開。',
  },
  {
    id: 'casement-window', name: '推開窗', category: 'window', aliases: ['推射窗', '外推窗', '平開窗', '窗戶', 'casement'],
    draw: windowWall + windowFrame + path('M41 5A38 38 0 0 1 60 38M79 5A38 38 0 0 0 60 38', thin) + line(22, 38, 41, 5, { width: 2.6 }) + line(98, 38, 79, 5, { width: 2.6 }),
    tells: '斜線是打開的窗扇，弧線是它掃過的範圍。弧線在屋外，窗就往外推。',
    sizes: [{ parts: [['寬', 60, 120]] }],
    sources: [WINDOW],
    check: '看窗外有沒有鐵窗、冷氣室外機或鄰居的牆會擋到。也試一下手伸不伸得到把手。',
  },
  {
    id: 'fixed-window', name: '固定窗', category: 'window', aliases: ['景觀窗', '打不開的窗', '窗戶', 'FIX'],
    draw: windowWall + windowFrame + line(22, 46, 98, 46),
    tells: '牆的缺口裡只有平行的直線，沒有錯開的窗扇，表示這片玻璃打不開。',
    check: '房間如果只有固定窗，空氣要從別的門窗進出。也問一下外側的玻璃怎麼清。',
  },
  {
    id: 'bay-window', name: '凸窗', category: 'window', aliases: ['八角窗', '飄窗', '窗臺', '窗戶', 'bay window'],
    draw: wall(4, 60, 20, 14) + wall(96, 60, 20, 14) + path('M24 60L40 24H80L96 60') + path('M31 60L44 31H76L89 60') + path('M24 60H96M24 74H96', thin),
    tells: '窗往牆外突出一塊。斜邊的常叫八角窗，方形的就叫凸窗。中間那條細線是窗台的邊。',
    check: '量窗台的高度和深度，問清楚能不能坐、能不能放重物。突出的那塊有沒有算進坪數，要對權狀。',
  },
  {
    id: 'balcony-door', name: '落地窗', category: 'window', aliases: ['落地門', '陽臺門', '玻璃門', '陽臺', '窗戶'],
    draw: wall(4, 44, 12, 14) + wall(104, 44, 12, 14) + text(60, 26, 13, '陽台') + rect(16, 45, 48, 5) + rect(56, 52, 48, 5),
    tells: '畫法像橫拉窗，但外面接的是陽台，人可以走出去。沒有窗台那條線。',
    sizes: [{ parts: [['高', 210, 240]] }],
    sources: [WINDOW],
    check: '沙發和櫃子不要擋住常開的那一片。洗衣機要從這裡搬出去的話，先量開一片時的淨寬。',
  },
  {
    id: 'structural-wall', name: '外牆、鋼筋混凝土牆', category: 'wall', aliases: ['承重牆', '剪力牆', '結構牆', 'RC牆', 'RC', 'BW', 'SW', '粗黑線', '實心牆'],
    draw: path('M12 10H30V60H110V78H12Z', { fill: INK }),
    tells: '最粗的實心黑線，多半是外牆或鋼筋混凝土牆。能不能拆從這張圖看不出來，要看結構圖：標 BW 是承重牆，標 SW 是剪力牆。',
    sources: [CNS],
    check: '想打牆，先請建築師或結構技師看結構圖。線條粗細不能當成可以拆的證明。',
  },
  {
    id: 'partition-wall', name: '隔間牆', category: 'wall', aliases: ['輕隔間', '磚牆', '室內牆', '空心牆', '細線牆', '白磚'],
    draw: path('M14 10H26V64H110V76H14Z', { fill: PAPER }),
    tells: '比外牆細的雙線，中間留白或畫斜線，是分隔房間的牆。',
    sizes: [{ label: '磚類', parts: [['厚', 10, 15]] }],
    sizeNote: '白磚 10 到 15，多孔紅磚約 12。',
    sources: [WHITE_BRICK, BRICK],
    check: '要掛電視或吊櫃，先問牆裡是磚還是骨架，再決定用什麼螺絲、要不要補強。',
  },
  {
    id: 'column', name: '柱', category: 'wall', aliases: ['柱子', '結構柱', '黑色方塊', 'C', 'column'],
    draw: rect(4, 24, 112, 12) + wall(42, 24, 38, 38),
    tells: '牆上或牆角比牆還厚的實心方塊。柱子從地板頂到天花板，那塊地不能放東西。圖上可能標 C。',
    check: '量柱子凸出來的長和寬，再算兩根柱子中間放不放得下你的櫃子。',
  },
  {
    id: 'beam', name: '樑', category: 'wall', aliases: ['梁', '橫樑', '虛線', '兩條虛線', 'G', 'B', 'beam'],
    draw: wall(4, 32, 22, 26) + wall(94, 32, 22, 26) + path('M26 37H94M26 53H94', dashed),
    tells: '兩條平行的虛線，常從一根柱子連到另一根。虛線表示它在頭頂上，不在地上。',
    sources: [{ label: '樑下配置檢查', href: '/zh/beam-layout-fix-check/' }],
    check: '量樑底到地板的高度，再看床頭和書桌要放的那面牆，是不是正好在樑下。',
  },
  {
    id: 'stairs', name: '樓梯', category: 'wall', aliases: ['階梯', '踏階', '上下箭頭', 'UP', 'DN', 'stairs'],
    draw: rect(24, 22, 88, 44) + Array.from({ length: 7 }, (_, index) => line(35 + index * 11, 22, 35 + index * 11, 66, thin)).join('') + line(24, 44, 106, 44) + arrowRight(106, 44) + path('M66 72L72 50L78 40L84 16', { stroke: PAPER, width: 6 }) + path('M63 72L69 50L75 40L81 16M69 72L75 50L81 40L87 16', thin) + text(12, 49, 14, '上'),
    tells: '一格一格的平行線是踏階。箭頭旁的「上」或「下」，是從這一層走過去的方向。斜的折線表示圖在那裡截斷，樓梯其實還沒完。',
    sizes: [{ label: '一般住宅', parts: [['寬', 75, null], ['級高', null, 20], ['級深', 21, null]] }],
    sizeNote: '樓地板超過 200 平方公尺的，規定更寬。',
    sources: [STAIR_CODE],
    check: '上下走一次，看頭會不會碰到樑。樓中樓和透天要量轉角，大家具得從這裡上去。',
  },
  {
    id: 'elevator', name: '電梯', category: 'wall', aliases: ['昇降機', '升降機', '方框打叉', '叉', 'X', 'ELEV', 'elevator'],
    draw: rect(30, 10, 60, 60, { width: 3 }) + path('M31.5 11.5L88.5 68.5M88.5 11.5L31.5 68.5', thin) + rect(42, 67, 36, 6, { width: 1.6 }),
    tells: '公共區的方框裡畫一個大叉，有開口的那邊是電梯門。屋裡的方框大叉通常是高櫃，不是電梯。',
    sources: [CNS, HUNDRED],
    check: '看臥室有沒有貼著電梯那面牆，關上門聽一分鐘。搬大家具前，量電梯門寬和車廂深度。',
  },
  {
    id: 'sink', name: '水槽', category: 'kitchen', aliases: ['流理臺', '洗碗槽', '洗菜', 'sink'],
    draw: rect(8, 16, 104, 56) + rect(22, 30, 35, 34, { radius: 5 }) + rect(63, 30, 35, 34, { radius: 5 }) + circle(60, 22, 2.5) + line(60, 24.5, 60, 38, { width: 2.4 }),
    tells: '檯面裡的圓角方框，旁邊的小點是水龍頭。一個框是單槽，兩個框是雙槽。',
    sizes: [{ label: '水槽區', parts: [['寬', 60, 80]] }, { label: '檯面', parts: [['深', 60, 65]] }],
    sources: [KITCHEN],
    check: '打開水看水壓，再看排水順不順。水槽和爐台中間要留一段檯面放砧板。',
  },
  {
    id: 'hob', name: '瓦斯爐', category: 'kitchen', aliases: ['爐臺', '爐具', '爐子', 'IH爐', '電磁爐', '流理臺', 'stove'],
    draw: rect(8, 16, 104, 56) + rect(24, 24, 72, 40, { radius: 3 }) + circle(43, 43, 12) + circle(43, 43, 5) + circle(77, 43, 12) + circle(77, 43, 5),
    tells: '檯面上並排的圓圈，一圈代表一個爐口。',
    sizes: [{ parts: [['寬', 70, 80]] }],
    sources: [HOB],
    check: '看爐台旁邊有沒有門和窗簾。也問清楚用的是天然氣、桶裝瓦斯還是電。',
  },
  {
    id: 'fridge', name: '冰箱', category: 'kitchen', aliases: ['電冰箱', 'REF', 'R', 'refrigerator', 'fridge'],
    draw: rect(32, 8, 56, 64) + line(32, 65, 88, 65) + line(80, 68.5, 85, 68.5, { width: 2 }) + text(60, 43, 17, 'REF', { weight: 700 }),
    tells: '方框裡寫 REF，或直接寫「冰」。有的圖用虛線畫，意思是之後才搬進來，不含在屋裡。',
    sizes: [{ label: '單門', parts: [['寬', 50, 60], ['深', 55, 65]] }, { label: '雙門', parts: [['寬', 60, 85], ['深', 65, 80]] }],
    sources: [FRIDGE, HUNDRED],
    check: '量冰箱位的寬、深、高，上方、後方和兩側各留 5 公分以上散熱。再看冰箱門全開會不會頂到牆。',
  },
  {
    id: 'range-hood', name: '抽油煙機', category: 'kitchen', aliases: ['排油煙機', '油煙機', '虛線方框', 'hood'],
    draw: rect(8, 14, 104, 58, thin) + rect(30, 26, 60, 36, { ...thin, radius: 3 }) + circle(46, 44, 10, thin) + circle(74, 44, 10, thin) + rect(20, 18, 80, 38, { ...dashed, fill: 'none', width: 2 }),
    tells: '爐台上方的虛線方框。虛線表示它掛在高處，底下還是檯面。',
    sizes: [{ parts: [['寬', 60, 90]] }],
    sizeNote: '通常比爐台寬一點，80 的爐配 90 的油煙機。',
    sources: [HOB],
    check: '找排煙管從哪裡出去。管子短、轉彎少，油煙比較容易排掉。',
  },
  {
    id: 'toilet', name: '馬桶', category: 'bath', aliases: ['坐式馬桶', '便器', '廁所', 'WC', 'toilet'],
    draw: wall(24, 4, 72, 7) + rect(40, 11, 40, 15, { radius: 3 }) + ellipse(60, 52, 18, 26) + ellipse(60, 54, 12, 18, thin),
    tells: '長方形水箱接一個橢圓。水箱靠著的那面牆，就是接水管的位置。',
    sizes: [{ parts: [['寬', 40, 40], ['深', 70, 70]] }],
    sources: [BATH],
    check: '坐下來試。兩側各留 10 公分以上，膝蓋不要頂到門或玻璃。',
  },
  {
    id: 'basin', name: '洗手台', category: 'bath', aliases: ['洗臉盆', '面盆', '臉盆', '浴櫃', 'basin'],
    draw: wall(14, 8, 92, 7) + rect(24, 15, 72, 48) + ellipse(60, 42, 25, 15) + circle(60, 21, 2.5) + line(60, 23.5, 60, 34, { width: 2.4 }) + dot(60, 44, 2),
    tells: '檯面裡一個橢圓，旁邊的小點是水龍頭。外框是檯面或浴櫃，橢圓才是盆子。',
    sizes: [{ parts: [['寬', 60, 65], ['深', 45, 50]] }],
    sources: [BATH],
    check: '看浴室門打開會不會撞到檯面，洗手台前面還有沒有 60 公分可以站。',
  },
  {
    id: 'shower', name: '淋浴間', category: 'bath', aliases: ['蓮蓬頭', '花灑', '乾溼分離', '乾濕分離', '淋浴拉門', 'shower'],
    draw: wall(20, 6, 80, 7) + wall(20, 6, 7, 76) + rect(27, 13, 70, 66, { width: 1 }) + rect(27, 13, 66, 62) + circle(46, 26, 7) + path('M41 37L36 50M46 38V54M51 37L56 50', { width: 1.2, dash: '3 3' }) + circle(76, 60, 6) + path('M70.5 58H81.5M70.5 62H81.5M74 54.5V65.5M78 54.5V65.5', { width: 0.8 }),
    tells: '角落的方框，裡面畫蓮蓬頭和排水孔。沒有靠牆的那兩邊，細細的雙線是玻璃。',
    sizes: [{ parts: [['寬', 90, 90], ['深', 90, 90]] }],
    sizeNote: '這是站得舒服的最小值。',
    sources: [BATH],
    check: '看玻璃門往哪邊開，會不會碰到馬桶。放水沖地板，看水往不往排水孔流。',
  },
  {
    id: 'bathtub', name: '浴缸', category: 'bath', aliases: ['泡澡', '浴盆', 'bathtub'],
    draw: rect(10, 18, 100, 52) + rect(17, 25, 86, 38, { radius: 17 }) + circle(30, 44, 3.5) + line(10, 44, 20, 44, { width: 2.4 }),
    tells: '大長方形裡再畫一圈圓角。有小圓的那一端是水龍頭和排水。',
    sizes: [{ label: '一般', parts: [['長', 140, 140], ['寬', 70, 70]] }, { label: '日式', parts: [['長', 90, 90], ['寬', 75, 75]] }],
    sources: [BATH],
    check: '量浴缸外緣到對面牆的距離。再量浴室門寬，以後要換浴缸才知道搬不搬得出來。',
  },
  {
    id: 'washer', name: '洗衣機', category: 'bath', aliases: ['洗衣', '滾筒', '直立式', '烘衣機', 'WM', 'washer'],
    draw: rect(30, 12, 60, 62, { radius: 3 }) + line(30, 24, 90, 24) + circle(60, 49, 20) + circle(60, 49, 14, thin) + dot(38, 18, 2) + dot(45, 18, 2),
    tells: '正方形裡一個大圓。旁邊應該還有插座、水龍頭和落水頭，三樣一起找。',
    sizes: [{ label: '直立式', parts: [['寬', 60, 70], ['深', 65, 75]] }, { label: '滾筒', parts: [['寬', 60, 65], ['深', 55, 65]] }],
    sources: [WASHER],
    check: '兩側各留 2 到 3 公分，背後留 10 到 15 公分接管線。滾筒的前面還要留開門的空間。',
  },
  {
    id: 'floor-drain', name: '落水頭', category: 'bath', aliases: ['地排', '地板排水', '排水孔', '水孔', 'FD', 'floor drain'],
    draw: circle(44, 45, 18, { width: 2 }) + drainGrid + text(86, 51, 17, 'FD', { weight: 700 }),
    tells: '小圓圈裡畫格線，旁邊可能寫 FD。它是地板的排水孔，附近的地板應該往它斜。',
    sources: [CNS],
    check: '倒一杯水，看水往哪裡流。臥室裡如果有落水頭，問一下那塊地原本是什麼用途。',
  },
  {
    id: 'single-bed', name: '單人床', category: 'furniture', aliases: ['床', '單人加大', '3尺', '3.5尺', 'bed'],
    draw: rect(38, 6, 44, 78, { radius: 2 }) + rect(44, 11, 32, 14, { radius: 4 }) + line(38, 34, 82, 34) + path('M82 34L66 50V34', { width: 1.2 }),
    tells: '一個枕頭是單人床。枕頭在哪一邊，床頭就在哪一邊。',
    sizes: [{ label: '單人 3 尺', parts: [['寬', 91, 91], ['長', 188, 188]] }, { label: '單人加大 3.5 尺', parts: [['寬', 105, 105], ['長', 188, 188]] }],
    sources: [BED_GUIDE],
    check: '這是床墊的大小，床架每邊會再多 2 到 10 公分。',
  },
  {
    id: 'double-bed', name: '雙人床', category: 'furniture', aliases: ['床', '雙人加大', '特大', '5尺', '6尺', '7尺', 'queen', 'king', 'bed'],
    draw: rect(28, 6, 64, 78, { radius: 2 }) + rect(33, 11, 25, 14, { radius: 4 }) + rect(62, 11, 25, 14, { radius: 4 }) + line(28, 34, 92, 34) + path('M92 34L74 52V34', { width: 1.2 }),
    tells: '兩個枕頭是雙人床。圖上的床畫多大不準，要看房間的寬度自己算。',
    sizes: [{ label: '雙人 5 尺', parts: [['寬', 152, 152], ['長', 188, 188]] }, { label: '加大 6 尺', parts: [['寬', 182, 182], ['長', 188, 188]] }, { label: '特大 6 × 7 尺', parts: [['寬', 182, 182], ['長', 212, 212]] }],
    sources: [BED_GUIDE],
    check: '用圖上標的房間寬度減掉床寬，看剩下多少。兩邊都要下床，剩的還要再除以二。',
  },
  {
    id: 'sofa', name: '沙發', category: 'furniture', aliases: ['雙人沙發', '三人沙發', '客廳', 'sofa'],
    draw: rect(10, 20, 100, 50, { radius: 7 }) + path('M22 70V33H98V70') + path('M47.3 33V70M72.7 33V70', thin),
    tells: '圓角長方形，粗的那一邊是椅背。中間隔成幾格，就是幾人座。',
    sizes: [{ label: '雙人', parts: [['寬', 150, 200], ['深', 80, 95]] }, { label: '三人', parts: [['寬', 180, 240], ['深', 80, 95]] }],
    sources: [PING_GUIDE],
    check: '三人沙發最窄的一邊也有 80 公分左右。先量大門、電梯和轉角，再量客廳。',
  },
  {
    id: 'dining-set', name: '餐桌椅', category: 'furniture', aliases: ['餐桌', '餐椅', '椅子', '餐廳', 'table'],
    draw: rect(38, 13, 17, 14, { radius: 4 }) + rect(65, 13, 17, 14, { radius: 4 }) + rect(38, 62, 17, 14, { radius: 4 }) + rect(65, 62, 17, 14, { radius: 4 }) + rect(28, 25, 64, 39),
    tells: '長方形或圓形是桌子，周圍的小方塊是椅子。數椅子就知道是幾人桌。',
    sizes: [{ label: '四人桌', parts: [['長', 120, 150], ['寬', 75, 90]] }],
    sources: [PING_GUIDE],
    check: '圖上的椅子都是收進去的。椅子後面要再留 60 到 75 公分，人才坐得進去。',
  },
  {
    id: 'desk', name: '書桌', category: 'furniture', aliases: ['桌子', '電腦桌', '工作桌', 'desk'],
    draw: rect(16, 12, 88, 38) + rect(46, 17, 28, 5, { width: 1.2 }) + rect(47, 54, 26, 24, { radius: 8 }) + path('M45 70A16 16 0 0 0 75 70', { width: 2.4 }),
    tells: '靠牆的長方形配一張椅子。椅子畫在哪一邊，人就坐在那一邊。',
    sizes: [{ parts: [['寬', 100, 140], ['深', 50, 70]] }],
    sources: [PING_GUIDE],
    check: '看插座和網路孔在不在桌邊。再看螢幕會不會正對窗戶反光。',
  },
  {
    id: 'wardrobe', name: '衣櫃', category: 'furniture', aliases: ['衣櫥', '吊衣桿', '衣架', '更衣室', '一排斜線', 'wardrobe'],
    draw: rect(8, 24, 104, 42) + line(8, 45, 112, 45, thin) + slashes,
    tells: '長方形裡一排短斜線，是從上往下看的衣架。沒有畫門片的，要問是開門式還是拉門式。',
    sizes: [{ parts: [['寬', 80, 240], ['深', 55, 65]] }],
    sources: [PING_GUIDE],
    check: '開門式的櫃前要留一片門的寬度再加 60 公分。拉門式的留 40 公分能拿衣服，要走過去就留 60。',
  },
  {
    id: 'tall-cabinet', name: '高櫃、吊櫃', category: 'furniture', aliases: ['櫃子', '收納櫃', '系統櫃', '電器櫃', '長方形打叉', '叉', 'X', 'cabinet'],
    draw: rect(6, 24, 50, 40) + path('M6 24L56 64M56 24L6 64', thin) + rect(64, 24, 50, 40, dashed) + path('M64 24L114 64M114 24L64 64', { width: 1, dash: '6 4' }),
    tells: '長方形裡一個大叉是櫃子。實線的多半做到天花板，虛線的是掛在牆上、底下空的吊櫃。',
    sources: [HUNDRED],
    check: '看高櫃有沒有擋到插座、開關和冷氣。也問清楚這些櫃子交屋時留不留。',
  },
  {
    id: 'socket', name: '插座', category: 'power', aliases: ['電源', '插頭', '雙連插座', '110V', '圓圈兩條線', 'socket', 'outlet'],
    draw: wall(10, 70, 100, 8) + path('M55 34V70M65 34V70') + circle(60, 38, 15, { fill: 'none', width: 2 }),
    tells: '小圓圈接一兩條短線到牆上。一條線是單插座，兩條線是雙插座，旁邊寫 G 的有接地。',
    sizes: [{ label: '一般牆面', parts: [['離地', 30, 30]] }, { label: '書桌、流理台上', parts: [['離地', 100, 110]] }],
    sources: [CNS, PLAN_REVIEW],
    check: '帶著圖走一圈，數一數哪些會被床和櫃子擋住，剩下的才算數。',
  },
  {
    id: 'dedicated-socket', name: '專用插座', category: 'power', aliases: ['冷氣插座', '220V', '專用迴路', '專用電路', '圓圈三角形', '電源'],
    draw: wall(10, 70, 100, 8) + line(60, 55, 60, 70) + circle(60, 38, 17, { width: 2 }) + path('M60 25L71.5 45H48.5Z', { fill: INK, width: 1 }),
    tells: '圓圈裡有三角形，是留給單一電器用的插座，例如冷氣或烘衣機。',
    sources: [CNS],
    check: '先對電壓和插孔的形狀，再買電器。',
  },
  {
    id: 'switch', name: '開關', category: 'power', aliases: ['電燈開關', '雙切', '三路開關', '實心圓點', 'S', 'S3', 'switch'],
    draw: dot(34, 45, 7) + text(60, 50, 13, '或') + text(88, 57, 34, 'S'),
    tells: '有的圖畫實心圓點，有的寫 S。旁邊加 3 是三路開關，也就是有兩個地方能開同一盞燈。虛線會把開關連到它管的燈。',
    sources: [CNS, PLAN_REVIEW],
    check: '開關要在門把那一側，一進門就摸得到。門打開時不要把它蓋在後面。',
  },
  {
    id: 'lamp', name: '燈', category: 'power', aliases: ['燈具', '電燈', '吸頂燈', '崁燈', '嵌燈', '吊燈', '圓圈十字', 'lamp', 'light'],
    draw: circle(32, 45, 14, { width: 2 }) + text(60, 50, 13, '或') + circle(90, 45, 14, { width: 2 }) + path('M70 45H110M90 25V65'),
    tells: '天花板上的燈，常畫成空心圓，或圓圈加十字。圓圈裡寫 R 的是崁燈。圓圈裡打叉的，在國家標準裡是出口標示燈。',
    sources: [CNS],
    check: '餐桌和書桌換位置，燈不會跟著走。先看燈在哪裡，再決定桌子放哪裡。',
  },
  {
    id: 'air-conditioner', name: '冷氣室內機', category: 'power', aliases: ['冷氣', '空調', '分離式', '壁掛', 'AC', 'A/C', 'aircon'],
    draw: wall(6, 8, 108, 8) + rect(20, 16, 80, 25) + line(20, 41, 100, 16, thin) + text(38, 32, 13, 'A', { weight: 700 }) + text(82, 36, 13, 'C', { weight: 700 }) + path('M38 50V70M60 50V70M82 50V70', { width: 1.2, dash: '4 3' }) + path('M34 65L38 71L42 65M56 65L60 71L64 65M78 65L82 71L86 65', { width: 1.2 }),
    tells: '貼著牆的長方形，寫 AC 或畫一條斜線。它掛在高處，底下還能放家具。',
    sizes: [{ label: '其中一款', parts: [['寬', 90, 90], ['高', 29, 29], ['深', 20, 20]] }],
    sizeNote: '以 LG LS-0910VHP 為例，四捨五入。',
    sources: [AIRCON],
    check: '看風會不會直接吹到床頭。再找室外機放哪裡，排水管從哪裡出去。',
  },
];

export const categoryLabel = (id: SymbolCategory): string => SYMBOL_CATEGORIES.find((item) => item.id === id)?.label ?? id;
export const symbolSvg = (symbol: PlanSymbol): string => `<svg viewBox="0 0 120 90" role="img" aria-label="${symbol.name}的平面圖符號" xmlns="http://www.w3.org/2000/svg">${symbol.draw}</svg>`;

const measureText = ([name, min, max]: Measure): string => {
  if (max === null) return `${name} ${min} 以上`;
  if (min === null) return `${name} ${max} 以下`;
  return `${name} ${min === max ? min : `${min}–${max}`}`;
};
/** 每一種規格一行，例如「雙門：寬 60–85、深 65–80」。單位是公分。 */
export const sizeLines = (symbol: PlanSymbol): string[] =>
  (symbol.sizes ?? []).map(({ label, parts }) => `${label ? `${label}：` : ''}${parts.map(measureText).join('、')}`);
/** 搜尋用的字：名稱、俗名、分類的簡稱。 */
export const searchTerms = (symbol: PlanSymbol): string[] =>
  [symbol.name, ...symbol.aliases, ...(SYMBOL_CATEGORIES.find((item) => item.id === symbol.category)?.words ?? [])];
export const searchEntries = PLAN_SYMBOLS.map((symbol) => ({ id: symbol.id, category: symbol.category, terms: searchTerms(symbol) }));
