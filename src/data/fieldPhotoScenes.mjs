// 實拍量測的場景。拍照清單、匯入檢查與頁面顯示都讀這一份。
// range 是合理範圍（公分），用來擋下打錯的數字，不是建議尺寸。
const scene = (id, slug, title, shoot, ...readings) => Object.freeze({ id, slug, title, shoot, readings: readings.map(([key, min, max]) => ({ key, min, max })) });
const siteScene = (id, slug, title, alt, caption) => Object.freeze({ ...scene(id, slug, title, ''), alt, caption });

export const FIELD_PHOTO_SCENES = Object.freeze([
  scene('01', 'clock-placement-feng-shui', '臥室時鐘', '站在床邊，拍時鐘所在的整面牆，床要入鏡一角。捲尺從地面拉到鐘面中心。', ['鐘面中心離地', 80, 260], ['床邊到時鐘', 20, 600]),
  scene('02', 'living-room-wall-clock-feng-shui', '客廳掛鐘', '坐在沙發上拍掛鐘，旁邊的家具要入鏡。捲尺從地面拉到鐘面中心。', ['鐘面中心離地', 80, 300], ['沙發座位到時鐘', 80, 900]),
  scene('03', 'living-room-family-calendar-feng-shui', '牆上的月曆', '拍掛月曆的牆和旁邊的走道。姓名、電話、學校、看診時間先遮住。', ['月曆中心離地', 80, 220], ['月曆前方可站的深度', 30, 600]),
  scene('04', 'wardrobe-facing-bed-feng-shui', '衣櫃與床的走道', '把衣櫃門開到最大，拍門板和床邊。捲尺橫放在走道上。', ['床邊到衣櫃', 20, 400], ['衣櫃單片門板寬', 20, 140]),
  scene('05', 'entryway-doormat-feng-shui', '大門與地墊', '蹲低拍門縫，捲尺直立在旁邊；再站著拍一張玄關。門牌和門鎖不要入鏡。', ['門下緣離地', 0.1, 8], ['地墊厚度', 0.1, 6]),
  scene('06', 'bed-facing-door-feng-shui', '從房門看床', '站在門外、眼睛高度，拍門框和床。捲尺從門框拉到床最近的一角。', ['門框內寬', 55, 160], ['門框到床最近的一角', 10, 700]),
  scene('07', 'bedroom-mattress-height-feng-shui', '床面高度', '從側面拍床，捲尺從地面拉到床墊上緣；再拍一張床底。', ['床面離地', 8, 110], ['床底淨高', 0, 70]),
  scene('08', 'bedroom-bed-head-wall-power-outlet-feng-shui', '床頭插座', '拍床頭、插座與充電線平常的樣子。捲尺從地面拉到插座中心。', ['插座中心離地', 5, 160], ['床頭離牆', 0, 80]),
  scene('09', 'kitchen-fridge-feng-shui', '冰箱旁的空隙', '正面拍冰箱和左右兩側，捲尺橫放在空隙。冰箱上的紙條先拿掉。', ['冰箱側面空隙', 0, 200], ['冰箱到爐具', 0, 800]),
  scene('10', 'sofa-back-door-window-feng-shui', '沙發背後', '從側面拍沙發背和後面的牆或窗，捲尺橫放在中間。', ['沙發背到牆或窗', 0, 500], ['沙發背高', 40, 130]),
  scene('11', 'dining-table-facing-door-feng-shui', '餐椅拉開後', '把餐椅拉到平常站起來的位置，拍椅背後面的走道。捲尺橫放在走道上。', ['桌邊到拉開的椅背', 30, 160], ['椅背後面剩下的走道', 0, 400]),
  scene('12', 'ping-size-conversion-guide', '一間房的長和寬', '站在房間角落，拍到兩面牆。捲尺沿著牆腳拉開。', ['房間淨長', 120, 1200], ['房間淨寬', 100, 1200]),
  // 工地照片：沒有捲尺讀數，頁面標成「工地現場」。匯入前先看照片，圖說和畫面不符就改圖說。
  siteScene('21', 'beam-over-desk-bed-layout', '沒封天花板時看到的樑', { a: '拆除中的房間，一條水泥樑橫過窗戶前方的天花板', b: '毛胚屋室內，天花板下有縱橫交錯的樑和兩根柱子' }, '沒有天花板遮住，樑有多寬、壓在哪裡，一眼就看得到。封了天花板以後，要量的是完工面到地面的高度。'),
  siteScene('22', 'bedroom-bed-window-sill-clearance-feng-shui', '還沒安裝的鋁窗', '靠牆放著、還沒裝上的白框鋁門窗扇', '兩扇的推拉窗，窗扇一前一後，打開時最多一半通風。床靠著窗，先看手碰不碰得到常開的那一片。'),
  siteScene('23', 'moving-furniture-checklist', '磚牆開口裝門框', '磚牆開口裡正在安裝門框，框邊看得到固定片', '磚牆的開口比門框大，中間的縫要留給固定和填縫。搬家具要量門框內側，不是牆上的洞。'),
  siteScene('24', 'renovation-trade-order-guide', '拆到一半的房間', '拆除中的房間，地磚上堆著磚塊，旁邊有一段鋼筋和手推車', '磚塊清走、地面和牆面都看得到了，再檢查樑、柱和樓板。這一步做完，水電才進場。'),
  siteScene('25', 'ceiling-height-beam-aircon-guide', '還沒做天花板的房子', '毛胚屋的天花板，幾支樑在柱子上方交會，樑底比樓板低一截', '樑底比旁邊的樓板低一截。天花板還沒封，每一支樑都量得到，冷氣管要從哪裡過也看得出來。'),
  siteScene('26', 'door-size-measuring-guide', '鋁窗外框的一角', '立著的鋁窗外框，框料包著保護膜，看得到框有好幾公分寬', '這是窗框，門框也一樣：框料自己就有寬度。量外緣和量內側，兩個數字會差一截。'),
]);

/** 一間臥室就能拍完的場景。 */
export const BEDROOM_SCENE_IDS = Object.freeze(['01', '04', '06', '07', '08', '12']);

/** 送審前至少要有幾頁放了作者自己拍的照片。公司自己定的門檻，Google 沒有公布數字。 */
export const FIELD_PHOTO_TARGET_PAGES = 6;
