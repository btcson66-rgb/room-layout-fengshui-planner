/** 示範平面圖：一房一廳，單位公分，原點在室內左上角。圖和文字的數字都從這裡算。 */
import { CLAY, INK, PAPER, circle, dot, ellipse, line, path, rect, text, wall } from './planDrawing.ts';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface PlanDoor {
  /** 鉸鏈的位置。 */
  hinge: { x: number; y: number };
  width: number;
}
export interface PlanNote {
  title: string;
  text: string;
  /** 圖上編號的位置。 */
  at: [x: number, y: number];
}

const box = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h });
export const FLAT = { w: 630, h: 500 };
export const ROOMS = { living: box(0, 0, 340, 500), bedroom: box(350, 0, 280, 320), bathroom: box(350, 330, 280, 170) };
export const COLUMN = box(580, 0, 50, 50);
/** 樑在頭頂上，寬 30，沿著上方的外牆。 */
export const BEAM = box(0, 0, 580, 30);
export const ITEMS = {
  tv: box(0, 20, 40, 110), wing: box(0, 140, 65, 10), counter: box(0, 150, 60, 210), fridge: box(0, 360, 72, 70),
  sofa: box(255, 20, 85, 160), table: box(140, 260, 120, 75),
  chairA: box(150, 215, 45, 45), chairB: box(205, 215, 45, 45), chairC: box(150, 335, 45, 45), chairD: box(205, 335, 45, 45),
  bed: box(410, 0, 152, 193), wardrobe: box(450, 260, 180, 60),
  washer: box(350, 330, 60, 60), basin: box(415, 330, 65, 50), toilet: box(490, 330, 40, 70), shower: box(540, 330, 90, 170),
} satisfies Record<string, Box>;
export const HOB = box(0, 180, 60, 70);
export const HOOD = box(0, 170, 50, 90);
export const SINK = box(0, 295, 60, 60);
export const BALCONY_WINDOW = { from: 80, to: 260 };
export const MAIN_DOOR: PlanDoor = { hinge: { x: 15, y: 500 }, width: 90 };
export const BEDROOM_DOOR: PlanDoor = { hinge: { x: 350, y: 305 }, width: 80 };
/** 浴室拉門：開口在牆上的位置，門片往上滑。 */
export const BATH_DOOR = { from: 400, to: 475, panel: 80 };

/** 兩扇門都是往右上方掃的四分之一圓：門片打開這個角度時，會碰到東西的下緣。90 度是全開。 */
export function maxOpenAngle(door: PlanDoor, item: Box): number {
  const reach = door.hinge.y - (item.y + item.h);
  const inside = item.x < door.hinge.x + door.width && item.x + item.w > door.hinge.x;
  if (!inside || reach >= door.width) return 90;
  return (Math.asin(reach / door.width) * 180) / Math.PI;
}
const bottom = (item: Box): number => item.y + item.h;
const right = (item: Box): number => item.x + item.w;
const { bed, fridge, counter, wardrobe, sofa, table } = ITEMS;
export const NUMBERS = {
  doorAngle: Math.floor(maxOpenAngle(MAIN_DOOR, fridge)),
  doorGap: MAIN_DOOR.hinge.y - bottom(fridge),
  moveFridge: MAIN_DOOR.width - (MAIN_DOOR.hinge.y - bottom(fridge)),
  bedRight: right(ROOMS.bedroom) - right(bed),
  besideColumn: COLUMN.x - right(bed),
  bedToWardrobe: wardrobe.y - bottom(bed),
  windowOpen: (BALCONY_WINDOW.to - BALCONY_WINDOW.from) / 2,
  kitchenAisle: table.x - right(counter),
  washerToWall: bottom(ROOMS.bathroom) - bottom(ITEMS.washer),
};
const n = NUMBERS;

export const PLAN_NOTES: PlanNote[] = [
  { at: [58, 468], title: '大門撞冰箱', text: `弧線壓到寫 REF 的方框。這扇 ${MAIN_DOOR.width} 公分的門只能開到大約 ${n.doorAngle} 度，門口剩 ${n.doorGap} 公分能過。冰箱往裡移 ${n.moveFridge} 公分，門才開得到底，流理台要跟著縮短 ${n.moveFridge} 公分。` },
  { at: [92, 215], title: '虛線方框是抽油煙機', text: `爐台寬 ${HOB.h}，上面的油煙機寬 ${HOOD.h}。虛線的意思是掛在頭頂上，不占走道。爐台前到餐桌有 ${n.kitchenAisle} 公分。` },
  { at: [170, 40], title: '落地窗只開得了一半', text: `窗寬 ${BALCONY_WINDOW.to - BALCONY_WINDOW.from}，兩片錯開，一次最多開 ${n.windowOpen} 公分。洗衣機或沙發要從陽台進出，用 ${n.windowOpen} 去算，不要用 ${BALCONY_WINDOW.to - BALCONY_WINDOW.from}。` },
  { at: [380, 62], title: '床頭上方的虛線是樑', text: `樑寬 ${BEAM.h}，枕頭正好在它下面。床往外移 ${BEAM.h} 公分可以避開，但床尾到衣櫃就從 ${n.bedToWardrobe} 剩 ${n.bedToWardrobe - BEAM.h}，走不過去。這間房要在樑和走道之間選一個。` },
  { at: [605, 82], title: '柱子占掉床頭櫃的位置', text: `柱子 ${COLUMN.w} × ${COLUMN.h} 公分。床右邊的走道有 ${n.bedRight}，到了柱子旁只剩 ${n.besideColumn}，床頭櫃放不下。` },
  { at: [486, 82], title: '插座在床頭板後面', text: `床一靠牆，這個插座就插不到了。左邊的插座還露在外面，所以只有左側能充電。看屋時數插座，要扣掉被床擋住的。` },
  { at: [388, 270], title: '房門和開關都沒問題', text: `弧線裡是空的，門可以全開。開關在門把那一側，一進門就摸得到。衣櫃是拉門式，床尾留 ${n.bedToWardrobe} 公分夠用。` },
  { at: [300, 437], title: '浴室用拉門', text: `門片往旁邊滑，不會撞到裡面的洗衣機。代價是牆上有 ${BATH_DOOR.panel} 公分要留給門片，那段不能裝開關，也不能掛東西。` },
  { at: [432, 478], title: '洗衣機和落水頭', text: `方框裡一個大圓是洗衣機，小圓格子是落水頭。洗衣機前面有 ${n.washerToWall} 公分，夠開滾筒的門。圖上沒有標它的插座，要問在哪裡。` },
];

const outline = (item: Box, radius = 0): string => rect(item.x, item.y, item.w, item.h, { width: 2.5, radius });
const tick = (x: number, y: number): string => line(x - 7, y + 7, x + 7, y - 7, { width: 3 });
const socket = (x: number): string => path(`M${x - 5} 0V24M${x + 5} 0V24`, { width: 2.5 }) + circle(x, 16, 10, { fill: 'none', width: 2.5 });

export function samplePlanSvg(): string {
  const thin = { width: 2 };
  const { living, bedroom, bathroom } = ROOMS;
  const outer = 15;
  const walls = [
    wall(-outer, -outer, BALCONY_WINDOW.from + outer, outer), wall(BALCONY_WINDOW.to, -outer, FLAT.w + outer - BALCONY_WINDOW.to, outer),
    wall(-outer, -outer, outer, FLAT.h + outer * 2), wall(FLAT.w, -outer, outer, 115), wall(FLAT.w, 220, outer, FLAT.h + outer - 220),
    wall(-outer, FLAT.h, outer + 15, outer), wall(105, FLAT.h, FLAT.w + outer - 105, outer),
    rect(living.w, 0, 10, 225, thin), rect(living.w, 305, 10, 95, thin), rect(living.w, 475, 10, 25, thin), rect(bedroom.x, bedroom.h, bedroom.w, 10, thin),
    outline(ITEMS.wing), wall(COLUMN.x, COLUMN.y, COLUMN.w, COLUMN.h),
  ].join('');
  const windows = [
    rect(60, -95, 220, 80, { fill: 'none', width: 2 }),
    line(BALCONY_WINDOW.from, -outer, BALCONY_WINDOW.to, -outer, thin), rect(BALCONY_WINDOW.from, -13, 95, 5, thin), rect(BALCONY_WINDOW.to - 95, -6, 95, 5, thin),
    line(FLAT.w, 100, FLAT.w, 220, thin), line(FLAT.w + outer, 100, FLAT.w + outer, 220, thin), rect(FLAT.w + 2, 100, 5, 64, thin), rect(FLAT.w + 8, 156, 5, 64, thin),
  ].join('');
  const furniture = [
    outline(ITEMS.tv), outline(counter), outline(fridge), text(36, 404, 26, 'REF', { weight: 700 }),
    rect(HOB.x + 8, HOB.y, HOB.w - 16, HOB.h, { width: 2, radius: 4 }), circle(30, 198, 12, thin), circle(30, 232, 12, thin), rect(SINK.x + 12, SINK.y + 6, SINK.w - 20, SINK.h - 12, { width: 2, radius: 8 }),
    outline(sofa, 12), path(`M${sofa.x + 58} ${sofa.y + 22}V${bottom(sofa) - 22}M${sofa.x} ${sofa.y + 22}H${right(sofa)}M${sofa.x} ${bottom(sofa) - 22}H${right(sofa)}M${sofa.x} ${sofa.y + 80}H${sofa.x + 58}`, thin),
    ...[ITEMS.chairA, ITEMS.chairB, ITEMS.chairC, ITEMS.chairD].map((chair) => outline(chair, 10)), outline(table),
    outline(bed, 4), line(bed.x, 5, right(bed), 5, thin), rect(bed.x + 10, 11, 62, 32, { width: 2, radius: 8 }), rect(bed.x + 80, 11, 62, 32, { width: 2, radius: 8 }), line(bed.x, 56, right(bed), 56, thin),
    outline(wardrobe), line(wardrobe.x, 290, right(wardrobe), 290, thin), ...Array.from({ length: 11 }, (_, index) => line(wardrobe.x + 12 + index * 15, 272, wardrobe.x + 18 + index * 15, 308, thin)),
    outline(ITEMS.washer, 4), circle(380, 362, 20, thin), circle(380, 362, 13, thin),
    outline(ITEMS.basin), ellipse(447, 358, 22, 14, thin), dot(447, 337, 3),
    rect(ITEMS.toilet.x, ITEMS.toilet.y, 40, 17, { width: 2.5, radius: 3 }), ellipse(510, 373, 17, 26, { width: 2.5 }),
    outline(ITEMS.shower), line(546, 330, 546, 500, thin), circle(585, 358, 11, thin), path('M577 374L570 392M585 376V394M593 374L600 392', { width: 2, dash: '5 4' }),
  ].join('');
  const drain = (x: number, y: number): string => circle(x, y, 11, { width: 2.5 }) + path(`M${x - 10} ${y - 4}H${x + 10}M${x - 10} ${y + 4}H${x + 10}M${x - 4} ${y - 10}V${y + 10}M${x + 4} ${y - 10}V${y + 10}`, { width: 1.6 });
  const services = [
    path(`M${BEAM.x} ${BEAM.h}H${BEAM.w}`, { width: 3, dash: '14 9' }), rect(HOOD.x, HOOD.y, HOOD.w, HOOD.h, { fill: 'none', width: 3, dash: '10 7' }),
    socket(480), socket(366), dot(361, 214, 7), dot(118, 492, 7), drain(380, 470), drain(585, 455),
  ].join('');
  const doors = [
    // 冰箱被門片掃到的那一塊
    path(`M15 ${bottom(fridge)}V410A90 90 0 0 1 71.6 ${bottom(fridge)}Z`, { fill: CLAY, stroke: CLAY, width: 2, opacity: 0.55 }),
    path('M15 410A90 90 0 0 1 105 500', { width: 2.5, stroke: CLAY }), rect(15, 410, 5, 90, thin),
    path('M350 225A80 80 0 0 1 430 305', { width: 2.5 }), rect(350, 300, 80, 5, thin),
    rect(332, 360, 6, BATH_DOOR.panel, thin), path('M318 402V352M312 360L318 351L324 360', thin),
    path('M60 522L46 546H74Z', { fill: INK, width: 1 }),
  ].join('');
  const label = (x: number, y: number, value: string): string => text(x, y, 27, value, { weight: 700 });
  const labels = label(150, 128, '客餐廳') + label(107, 312, '廚房') + label(486, 152, '臥室') + label(478, 440, '浴室') + label(170, -45, '陽台') + label(118, 546, '入口');
  const dimension = 580;
  const across = line(0, dimension, FLAT.w, dimension, thin) + [0, living.w, bedroom.x, FLAT.w].map((x) => tick(x, dimension)).join('')
    + text(living.w / 2, dimension + 32, 28, String(living.w)) + text(living.w + 5, dimension + 32, 24, '10') + text(bedroom.x + bedroom.w / 2, dimension + 32, 28, String(bedroom.w));
  const side = 672;
  const down = line(side, 0, side, FLAT.h, thin) + [0, bedroom.h, bathroom.y, FLAT.h].map((y) => tick(side, y)).join('')
    + text(side + 12, bedroom.h / 2 + 10, 28, String(bedroom.h), { anchor: 'start' }) + text(side + 12, 334, 24, '10', { anchor: 'start' }) + text(side + 12, bathroom.y + bathroom.h / 2 + 10, 28, String(bathroom.h), { anchor: 'start' });
  const scale = line(0, 650, 200, 650, { width: 3 }) + [0, 100, 200].map((x) => line(x, 640, x, 660, { width: 3 })).join('') + text(212, 660, 26, '200 公分', { anchor: 'start' });
  const marks = PLAN_NOTES.map(({ at: [x, y] }, index) => dot(x, y, 20, CLAY) + text(x, y + 10, 28, String(index + 1), { fill: PAPER, weight: 700 })).join('');
  const leader = line(484, 64, 480, 28, { width: 2, stroke: CLAY });
  return `<svg viewBox="-24 -108 760 782" role="img" aria-labelledby="sample-plan-title" xmlns="http://www.w3.org/2000/svg"><title id="sample-plan-title">示範平面圖：室內寬 ${FLAT.w}、深 ${FLAT.h} 公分的一房一廳，標出九個要注意的地方</title><rect x="0" y="0" width="${FLAT.w}" height="${FLAT.h}" fill="#fcfaf6"/>${windows}${furniture}${services}${doors}${walls}${labels}${across}${down}${scale}${leader}${marks}</svg>`;
}
