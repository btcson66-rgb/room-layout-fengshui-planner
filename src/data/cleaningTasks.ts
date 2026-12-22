import type { CleaningTask } from '../scripts/lunarDays';

export const SEND_OFF_DAY = '2027-01-31';
export const NEW_YEAR_EVE = '2027-02-05';

export interface CleaningRoom extends CleaningTask {
  /** 有數量的空間（臥室、浴室）以每間計時。 */
  countable?: boolean;
  defaultCount: number;
}

/** 分鐘數是可修改的起始值，不是統計數字。順序：先丟東西、由高到低、用水的空間放後面、玄關最後。 */
export const CLEANING_ROOMS: readonly CleaningRoom[] = [
  { id: 'declutter', name: '丟東西、大件清運', minutes: 90, defaultCount: 1, text: '先清掉不要的，後面每一間都會變快。大件要先向清潔隊預約。' },
  { id: 'windows', name: '紗窗、窗簾、窗溝', minutes: 90, defaultCount: 1, text: '選不下雨的日子。窗簾先拆下來洗，灰塵才不會落在剛擦好的地板上。' },
  { id: 'bedroom', name: '臥室', minutes: 60, countable: true, defaultCount: 2, text: '衣櫃頂、床底、床頭後方，最後才吸地。' },
  { id: 'living', name: '客廳', minutes: 90, defaultCount: 1, text: '冷氣濾網與燈罩先做，再移沙發和電視櫃清後面。' },
  { id: 'kitchen', name: '廚房', minutes: 150, defaultCount: 1, text: '冰箱先清空過期品再採買年菜；抽油煙機先泡濾網，等待時擦櫃門。' },
  { id: 'bathroom', name: '浴室', minutes: 60, countable: true, defaultCount: 1, text: '一次只用一種清潔劑，打開抽風扇。漂白水不要碰到酸性清潔劑。' },
  { id: 'balcony', name: '陽台、洗衣區', minutes: 60, defaultCount: 1, text: '先掃落葉再沖水，確認排水孔沒有堵住。' },
  { id: 'altar', name: '神桌', minutes: 60, defaultCount: 0, notBefore: SEND_OFF_DAY, text: '送神後再清。先拍下神像、香爐與祖先牌位的位置，清完照原位放回。' },
  { id: 'entry', name: '玄關、門片', minutes: 60, defaultCount: 1, after: 'altar', text: '最後做，前面掃出來的灰塵才不會又踩進來。地墊拿起來，擦門片與門檻，舊春聯撕乾淨。' },
];

export function buildTasks(counts: Readonly<Record<string, number>>, minutes: Readonly<Record<string, number>> = {}): CleaningTask[] {
  return CLEANING_ROOMS.flatMap((room) => {
    const count = counts[room.id] ?? room.defaultCount;
    const each = minutes[room.id] ?? room.minutes;
    if (count <= 0) return [];
    return [{ id: room.id, name: room.countable && count > 1 ? `${room.name} ${count} 間` : room.name, minutes: count * each, text: room.text, notBefore: room.notBefore, after: room.after }];
  });
}
