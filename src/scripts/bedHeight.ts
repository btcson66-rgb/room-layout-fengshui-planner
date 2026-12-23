/**
 * 床架高度計算：床架＋床墊＋寢具＝床面，再和膝窩高度、床底要放的東西、床頭櫃比。
 *
 * 純計算，無 DOM。單位都是公分。數字規則和〈床架高度風水怎麼量〉同一套：
 * 床面目標＝膝窩高度加 2 到 5 公分；床頭櫃和床面相差 5 公分以內；床頭板高過枕頭 30 公分。
 */

export interface BedHeightInput {
  /** 床架承托床墊的那一面離地高度。 */
  frame: number;
  mattress: number;
  /** 薄墊、保潔墊、床包加起來的厚度。 */
  bedding: number;
  /** 床底淨高：地板到床架最低的橫桿。 */
  clearance: number;
  /** 穿拖鞋坐著，地面到膝窩。 */
  knee: number;
  under: { label: string; height: number } | null;
}

export interface BedHeightResult {
  input: BedHeightInput;
  surface: number;
  target: [number, number];
  state: 'low' | 'ok' | 'high';
  /** 同一張床墊，承托面要落在哪個範圍；null 代表光床墊就太高。 */
  frameFor: [number, number] | null;
  /** 同一個床架，床墊可以多厚；null 代表床架本身就太高。 */
  mattressFor: [number, number] | null;
  nightstand: [number, number];
  headboard: number;
  /** 床底高度減去要放的東西再減 1 公分餘裕；負數代表差幾公分。 */
  underSpare: number | null;
}

const LOW_ALLOWANCE = 2;
const HIGH_ALLOWANCE = 5;
const UNDER_MARGIN = 1;
/** 枕頭 10 公分，床頭板再高過枕頭 30 公分。 */
const HEADBOARD_ABOVE = 40;
/** 比這個薄的床墊很少單獨使用。 */
const THIN_MATTRESS = 8;

export const UNDER_OPTIONS = [
  { label: '不放東西', height: 0 },
  { label: '掃地機器人', height: 10 },
  { label: '扁收納箱', height: 18 },
  { label: '28 吋行李箱平放', height: 32 },
] as const;

export const BED_DEFAULT: BedHeightInput = {
  frame: 30, mattress: 25, bedding: 3, clearance: 20, knee: 45, under: { label: '掃地機器人', height: 10 },
};

export function validateBedHeight({ frame, mattress, bedding, clearance, knee, under }: BedHeightInput): string {
  if (![frame, mattress, bedding, clearance, knee, under?.height ?? 0].every(Number.isFinite)) return '每一格都要填數字，沒有就填 0。';
  if (frame < 0 || frame > 120) return '床架承托面請填 0 到 120 公分。床墊直接放地上就填 0。';
  if (mattress < 3 || mattress > 60) return '床墊厚度請填 3 到 60 公分。';
  if (bedding < 0 || bedding > 15) return '寢具厚度請填 0 到 15 公分。';
  if (clearance < 0 || clearance > frame) return '床底淨高不會比床架承托面還高，請再量一次。';
  if (knee < 25 || knee > 65) return '膝窩高度請填 25 到 65 公分。';
  if (under && (under.height < 1 || under.height > 100)) return '床底物品的高度請填 1 到 100 公分。';
  return '';
}

const tidy = (value: number) => Math.round(value * 10) / 10;

export function analyzeBedHeight(input: BedHeightInput): BedHeightResult {
  const { frame, mattress, bedding, clearance, knee, under } = input;
  const surface = tidy(frame + mattress + bedding);
  const target: [number, number] = [tidy(knee + LOW_ALLOWANCE), tidy(knee + HIGH_ALLOWANCE)];
  const range = (used: number, least: number): [number, number] | null => {
    const high = tidy(target[1] - used);
    return high < least ? null : [Math.max(least, tidy(target[0] - used)), high];
  };
  return {
    input,
    surface,
    target,
    state: surface < target[0] ? 'low' : surface > target[1] ? 'high' : 'ok',
    frameFor: range(mattress + bedding, 0),
    mattressFor: range(frame + bedding, THIN_MATTRESS),
    nightstand: [Math.max(0, tidy(surface - 5)), tidy(surface + 5)],
    headboard: tidy(surface + HEADBOARD_ABOVE),
    underSpare: under ? tidy(clearance - under.height - UNDER_MARGIN) : null,
  };
}

const span = ([from, to]: [number, number]) => (from === to ? `${from}` : `${from} 到 ${to}`);

export function describeBedHeight(result: BedHeightResult): Array<{ title: string; text: string }> {
  const { input, surface, target, state, frameFor, mattressFor, underSpare } = result;
  const off = tidy(state === 'high' ? surface - target[1] : target[0] - surface);
  const lines = [{
    title: '床面高度',
    text: `${input.frame} ＋ ${input.mattress} ＋ ${input.bedding} ＝ ${surface} 公分。${state === 'ok'
      ? `在你的目標 ${span(target)} 公分內，坐床緣時腳踩得到地。`
      : state === 'high'
        ? `比目標 ${span(target)} 公分高 ${off} 公分，坐床緣時腳可能踩不穩。`
        : `比目標 ${span(target)} 公分低 ${off} 公分，起身會比較費力。`}`,
  }];
  if (state !== 'ok') {
    lines.push({
      title: '留著床墊，換床架',
      text: frameFor ? `承托面要離地 ${span(frameFor)} 公分。` : '光是床墊和寢具就超過目標，換床架沒有用，要換薄一點的床墊。',
    });
    lines.push({
      title: '留著床架，換床墊',
      text: mattressFor ? `床墊厚度要 ${span(mattressFor)} 公分。` : `床架留給床墊的空間不到 ${THIN_MATTRESS} 公分，要先換低一點的床架。`,
    });
  }
  if (input.under && underSpare !== null) {
    const { label, height } = input.under;
    lines.push(underSpare >= 0
      ? { title: '床底', text: `淨高 ${input.clearance} 公分，放得下 ${height} 公分高的${label}，上方還有 ${tidy(input.clearance - height)} 公分。` }
      : {
        title: '床底',
        text: `${label}高 ${height} 公分，加 1 公分餘裕要 ${tidy(height + UNDER_MARGIN)} 公分，現在差 ${-underSpare} 公分。${surface - underSpare > target[1]
          ? `把床墊高 ${-underSpare} 公分，床面會變成 ${tidy(surface - underSpare)} 公分，超過目標，不如換矮一點的物品。`
          : `把床墊高 ${-underSpare} 公分，床面是 ${tidy(surface - underSpare)} 公分，還在目標內。`}`,
      });
  }
  lines.push({ title: '床頭櫃', text: `櫃面離地 ${span(result.nightstand)} 公分，躺著伸手比較順。` });
  lines.push({ title: '床頭板', text: `要靠著坐，頂端大約離地 ${result.headboard} 公分（枕頭以 10 公分計，再高過 30 公分）。` });
  return lines;
}

/** 從床尾看過去的立面圖。文字只有固定字串，數字都經過驗證，輸出可直接放進 innerHTML。 */
export function renderBedHeightSvg(result: BedHeightResult): string {
  const { input, surface, target, headboard, nightstand, underSpare, state } = result;
  const n = (value: number) => Math.round(value * 10) / 10;
  const WIDTH = 330;
  const top = Math.max(headboard + 22, surface + 100);
  const y = (cm: number) => n(top - cm);
  const [bedLeft, bedRight] = [74, 224];
  const box = (x: number, from: number, to: number, w: number, fill: string, extra = '') =>
    `<rect x="${n(x)}" y="${y(to)}" width="${n(w)}" height="${n(to - from)}" fill="${fill}" stroke="#24463b" stroke-width="1.2"${extra}/>`;
  const text = (x: number, cm: number, body: string, extra = '') => `<text x="${n(x)}" y="${y(cm)}"${extra}>${body}</text>`;
  const { frame, clearance, knee, under } = input;

  // 坐在床右緣的人：大腿從床面到膝，小腿垂直；床面太高時腳懸空，太低時膝蓋高過臀部。
  const hip = [bedRight - 12, surface + 8] as const;
  const kneeX = bedRight + 26;
  const kneeY = Math.max(surface, knee) + 5;
  const foot = Math.max(0, surface - knee);
  const person = `<g fill="none" stroke="#5b6f8a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">`
    + `<path d="M${hip[0] - 4} ${y(surface + 64)}L${hip[0]} ${y(hip[1])}L${kneeX} ${y(kneeY)}V${y(foot + 5)}h12"/></g>`
    + `<circle cx="${hip[0] - 4}" cy="${y(surface + 74)}" r="12" fill="#5b6f8a"/>`;
  const band = `<rect x="${bedRight + 4}" y="${y(target[1])}" width="${WIDTH - bedRight - 8}" height="${n(target[1] - target[0])}" fill="#58a07e" opacity=".55"/>`;
  const underBox = under
    ? box(bedLeft + 38, 0, under.height, 74, (underSpare ?? 0) < 0 ? '#f0b7a4' : '#f1e3d3', ' stroke-dasharray="3 2"')
      + (under.height >= 14 ? text(bedLeft + 75, under.height / 2 - 3.2, under.label, ' font-size="9"') : clearance - under.height >= 9.5 ? text(bedLeft + 75, under.height + 1.6, under.label, ' font-size="8"') : '')
    : '';
  const color = state === 'ok' ? '#1f6b4f' : '#a3431f';
  return `<svg viewBox="0 0 ${WIDTH} ${n(top + 26)}" role="img" aria-label="從床尾看的立面圖：床面離地 ${surface} 公分，目標 ${span(target)} 公分" font-family="'Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif" font-size="11" font-weight="600" text-anchor="middle" fill="#16483f">`
    + `<rect width="${WIDTH}" height="${n(top + 26)}" fill="#fbf8ef"/>`
    + box(bedLeft - 4, 0, headboard, 158, '#ecebe3')
    + (nightstand[0] > 0 ? box(22, 0, tidy((nightstand[0] + nightstand[1]) / 2), 42, '#e3e9d6') + text(43, 8, '床頭櫃', ' font-size="10"') : '')
    + `<rect x="${bedLeft}" y="${y(frame)}" width="150" height="${n(frame)}" fill="#fbf8ef"/>`
    + (frame > 0 ? box(bedLeft, clearance, frame, 150, '#c9a983') + box(bedLeft + 3, 0, clearance, 7, '#c9a983') + box(bedRight - 10, 0, clearance, 7, '#c9a983') : '')
    + underBox
    + box(bedLeft, frame, surface, 150, '#cfe3d8', ' rx="4"')
    + (surface - frame >= 14 ? text(bedLeft + 62, (surface + frame) / 2 - 4, `床墊＋寢具 ${tidy(surface - frame)}`) : '')
    + band + person
    + `<path d="M0 ${y(0)}H${WIDTH}" stroke="#24463b" stroke-width="2"/>`
    + `<path d="M12 ${y(0)}V${y(surface)}m-5 0h10M7 ${y(0)}h10" stroke="${color}" stroke-width="1.6"/>`
    + `<path d="M12 ${y(surface)}H${bedLeft}" stroke="${color}" stroke-dasharray="3 3"/>`
    + text(4, surface + 5, `床面 ${surface}`, ` text-anchor="start" fill="${color}" font-size="13"`)
    + text(WIDTH - 5, target[1] + 4, `目標 ${span(target).replace(' 到 ', '–')}`, ' text-anchor="end" fill="#1f6b4f"')
    + `<text x="${bedLeft + 75}" y="${n(top + 17)}">床底淨高 ${clearance} 公分</text>`
    + '</svg>';
}
