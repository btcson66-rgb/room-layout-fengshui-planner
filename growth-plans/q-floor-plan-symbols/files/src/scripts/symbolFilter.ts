/** 符號表的搜尋與分類。頁面只載這一支，不載圖。 */
export interface SearchEntry {
  category: string;
  /** 名稱、俗名、圖上的縮寫。 */
  terms: string[];
}

// 大家搜尋時會打的字，拿掉之後才是真正要找的東西。
const NOISE = /平面圖|室內設計|設計圖|格局圖|符號|圖例|圖示|標示|代號|畫法|怎麼看|怎麼畫|表示什麼|意思|是什麼|的/g;

export const normalizeTerm = (value: string): string => value.normalize('NFKC').toLowerCase().replaceAll('台', '臺').replace(NOISE, '').replace(/[\s、，。？?／/「」『』]+/g, ' ').trim();

export function matchesSymbol(entry: SearchEntry, query: string, category = 'all'): boolean {
  if (category !== 'all' && entry.category !== category) return false;
  const terms = entry.terms.map(normalizeTerm);
  return normalizeTerm(query).split(' ').filter(Boolean).every((word) =>
    // 「S」「W」這種一兩個字母的縮寫要整個相同，不然 S 會找到 sink。
    /^[a-z0-9]{1,2}$/.test(word) ? terms.includes(word) : terms.some((term) => term.includes(word)));
}

export const filterSymbols = <T extends SearchEntry>(entries: readonly T[], query: string, category = 'all'): T[] =>
  entries.filter((entry) => matchesSymbol(entry, query, category));
