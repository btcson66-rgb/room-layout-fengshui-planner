import type { QuickHandoffItem } from '../planner/quick-handoff';
import { cellOf, CHAIR_DEPTH_CM, largestDesk, palaceOf, type Cell, type RoomPlan } from './flyingStar.ts';

const DOOR_WIDTH_CM = 90;
const round = (value: number) => Math.round(value);
const size = (cell: Cell) => `約 ${round(cell.widthCm)} × ${round(cell.depthCm)} 公分`;

function starPalace(plan: RoomPlan, number: number): Cell {
  const stars = Object.fromEntries(plan.cells.map((cell) => [cell.palace, cell.star]));
  return cellOf(plan, palaceOf(stars as Parameters<typeof palaceOf>[0], number));
}

const doorNote = (cell: Cell) => (cell.hasDoor ? `房門也在這一格，要先扣掉門片掃過的 ${DOOR_WIDTH_CM} 公分。` : '');

/** 把平面圖翻成幾句可以照著量的話。 */
export function summarizePlan(plan: RoomPlan): Array<{ title: string; text: string }> {
  const study = starPalace(plan, 4);
  const wealth = starPalace(plan, 8);
  const quiet = [5, 2].map((number) => starPalace(plan, number));
  const corners = plan.cells.filter((cell) => cell.isVisibleWealthCorner);
  const desk = largestDesk(study);
  const same = corners.some((cell) => cell.palace === wealth.palace);

  const lines = [
    {
      title: '流年文昌位（四綠）',
      text: `${study.palace}，在${study.label}，${size(study)}。${desk
        ? `放得下 ${desk[0]} × ${desk[1]} 公分書桌加 ${CHAIR_DEPTH_CM} 公分椅子後退。`
        : `放不下 80 × 50 公分的書桌加 ${CHAIR_DEPTH_CM} 公分椅子後退，書桌不必硬塞進來。`}${doorNote(study)}`,
    },
    {
      title: '流年財位（八白）',
      text: `${wealth.palace}，在${wealth.label}，${size(wealth)}。${doorNote(wealth)}`,
    },
    {
      title: '明財位（看門的位置）',
      text: `${corners.map((cell) => `${cell.label}（${cell.palace}）`).join('和')}。${same
        ? '和今年的流年財位是同一角。'
        : '和流年財位不是同一角，兩套算法本來就不同。'}`,
    },
    {
      title: '民俗上宜靜的方位',
      text: `${quiet.map((cell) => `${cell.palace}（${cell.star.name}，${cell.label}）`).join('、')}。常見說法是少敲打、少翻動，不是不能用。`,
    },
  ];
  if (plan.degreesToBoundary < 7.5) {
    lines.push({
      title: '度數靠近交界',
      text: `你的讀數離下一個方位只差 ${Math.round(plan.degreesToBoundary * 10) / 10} 度。離開鐵門和電器，換三個點各量一次再決定。`,
    });
  }
  return lines;
}

/** 帶進房間規劃工具的家具：門一定有，文昌那格放得下才加書桌。 */
export function plannerItems(plan: RoomPlan): QuickHandoffItem[] {
  const { widthCm, depthCm, door } = plan.input;
  const third = widthCm / 3;
  const doorWidth = Math.min(DOOR_WIDTH_CM, third * 0.8);
  const doorX = door === 'left' ? third * 0.1 : door === 'right' ? widthCm - third * 0.1 - doorWidth : (widthCm - doorWidth) / 2;
  const items: QuickHandoffItem[] = [
    { id: 'door', type: 'door', label: '門', widthCm: round(doorWidth), depthCm: 12, xCm: round(doorX), yCm: round(depthCm - 12) },
  ];
  const study = starPalace(plan, 4);
  const desk = largestDesk(study);
  if (desk && !study.hasDoor && study.palace !== '中') {
    const x = study.column * study.widthCm;
    const y = study.row * study.depthCm;
    // 靠牆放：上下兩排靠上下牆，左右中段靠側牆（側牆的桌子轉 90 度）。
    const alongSide = study.row === 1;
    const [w, d] = alongSide ? [desk[1], desk[0]] : desk;
    if (w <= study.widthCm && d <= study.depthCm) {
      items.push({
        id: 'study-desk',
        type: 'desk',
        label: '書桌',
        widthCm: w,
        depthCm: d,
        xCm: round(study.column === 2 ? x + study.widthCm - w : x),
        yCm: round(study.row === 2 ? y + study.depthCm - d : y),
      });
    }
  }
  return items;
}
