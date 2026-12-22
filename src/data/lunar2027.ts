import rows from './lunar2027.json';
import type { LunarDay } from '../scripts/lunarDays';

export const LUNAR_DAYS = rows as LunarDay[];

/** 我們的資料列為宜入宅，但另一份公開黃曆（yourchineseastrology.com，2027 年）沒有列的日子。 */
export const SECOND_ALMANAC_MISSING: readonly string[] = ['2027-02-21', '2027-03-06', '2027-05-25', '2027-06-18'];
