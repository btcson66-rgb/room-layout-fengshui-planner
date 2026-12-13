import type { Design } from './types';
import { formatLength } from './units';

export interface LayoutPair {
  design: Design;
  other?: Design;
  slot: 'A' | 'B';
  finish: number;
  otherFinish: number;
}

type SavedRoom = LayoutPair & { name: string; saved: number; id: string };
const key = 'roomfeng:rooms:v1';
const kinds = ['bed','desk','wardrobe','sofa','diningTable','door','window','mirror','custom'];

function validRoom(d: Design) {
  const dim = (value: number) => Number.isFinite(value) && value > 0 && value <= 100000;
  return d?.room && dim(d.room.w) && dim(d.room.h) && ['cm','m','ft'].includes(d.room.unit)
    && Array.isArray(d.items) && d.items.length <= 500
    && d.items.every(i => i && kinds.includes(i.type) && typeof i.id === 'string'
      && (i.label == null || typeof i.label === 'string') && dim(i.w) && dim(i.h)
      && [i.x,i.y,i.rotation].every(Number.isFinite));
}

function read(): SavedRoom[] {
  const data = JSON.parse(localStorage.getItem(key) ?? '[]');
  if (!Array.isArray(data) || !data.every(r => r && typeof r.name === 'string' && typeof r.id === 'string'
    && Number.isFinite(r.saved) && validRoom(r.design) && (!r.other || validRoom(r.other))
    && ['A','B'].includes(r.slot) && [r.finish,r.otherFinish].every(x => [0,1,2].includes(x)))) {
    throw Error('Invalid room library');
  }
  return data;
}

function preview({ room, items }: Design) {
  const canvas = document.createElement('canvas');
  canvas.width = 176;
  canvas.height = 152;
  canvas.setAttribute('aria-hidden','true');
  const c = canvas.getContext('2d');
  if (!c) return canvas;
  const scale = Math.min(166 / room.w,142 / room.h);
  c.translate((176-room.w*scale)/2,(152-room.h*scale)/2);
  c.scale(scale, scale);
  c.fillStyle = '#f2e6d2';
  c.fillRect(0,0,room.w,room.h);
  c.strokeStyle = '#345449';
  c.lineWidth = 3/scale;
  c.strokeRect(0,0,room.w,room.h);
  for (const i of items) {
    c.save();
    c.translate(i.x+i.w/2,i.y+i.h/2);
    c.rotate(i.rotation*Math.PI/180);
    c.fillStyle = i.type === 'bed' ? '#79968a' : i.type === 'window' ? '#81b4c5' : '#be8859';
    c.fillRect(-i.w/2,-i.h/2,i.w,i.h);
    if (i.type === 'bed') {
      c.fillStyle = '#fff7e8';
      c.fillRect(-i.w*.42,-i.h*.43,i.w*.84,i.h*.19);
    }
    c.restore();
  }
  return canvas;
}

export function savedRooms(view: HTMLElement, en: boolean, snapshot: () => LayoutPair, load: (pair: LayoutPair) => void) {
  const t = (zh:string,us:string) => en ? us : zh;
  const panel = document.createElement('details');
  panel.className = 'room-library';
  panel.innerHTML = `<summary></summary>
    <p>${t('存下目前配置、A/B 方案與配色。僅保存在此瀏覽器，清除網站資料也會刪除存檔。','Save both layouts and finishes in this browser. Clearing site data removes your saved rooms.')}</p>
    <div class="room-name"><input maxlength="48" aria-label="${t('房間名稱','Room name')}" placeholder="${t('例如：新家主臥','e.g. Main bedroom')}">
    <button type="button">${t('另存新檔','Save a copy')}</button></div>
    <p role="status"></p><ul></ul>`;
  view.querySelector('.studio-compare')!.after(panel);
  const title = panel.querySelector('summary')!;
  const list = panel.querySelector('ul')!;
  const input = panel.querySelector('input')!;
  const message = panel.querySelector<HTMLElement>('[role=status]')!;
  const error = () => {
    message.textContent = t('存取失敗，請確認瀏覽器允許儲存且有剩餘空間。可先匯出平面圖。','Storage unavailable. Check browser permissions and space, or export the floor plan.');
  };
  const label = t('我的房間 · 儲存與開啟','My rooms · Save and open');
  title.textContent = label;
  function render() {
    list.replaceChildren();
    try {
      const rooms = read();
      title.textContent = label + (rooms.length ? ' (' + rooms.length + ')' : '');
      if (!panel.open) return;
      for (const room of rooms) {
        const row = document.createElement('li');
        const open = document.createElement('button');
        const remove = document.createElement('button');
        open.type = remove.type = 'button';
        const name = document.createElement('strong');
        name.textContent = room.name;
        const caption = document.createElement('span');
        const { w,h,unit } = room.design.room;
        const date = new Date(room.saved).toLocaleDateString(en ? 'en-US' : 'zh-TW');
        caption.append(name, (room.other ? 'A/B · ' : '') + formatLength(w,unit) + ' × ' + formatLength(h,unit), document.createElement('br'), date);
        open.append(preview(room.design),caption);
        open.setAttribute('aria-label', t('開啟 ','Open ') + room.name);
        open.onclick = () => {
          if (!confirm(t('開啟這份存檔將取代目前編輯中的配置。要繼續嗎？','Replace the current working layouts with this saved copy?'))) return;
          load(structuredClone(room));
          panel.open = false;
          input.value = room.name;
          view.scrollIntoView({ block: 'start' });
          view.querySelector<HTMLButtonElement>('.studio-switch button[aria-pressed=true]')?.focus({preventScroll:true});
        };
        remove.textContent = t('刪除','Delete');
        remove.setAttribute('aria-label', remove.textContent + ' ' + room.name);
        remove.onclick = () => {
          if (!confirm(t('確定刪除這份存檔？ ','Delete this saved copy? ') + room.name)) return;
          try {
            localStorage.setItem(key,JSON.stringify(read().filter(item => item.id !== room.id)));
            render();
            input.focus();
            message.textContent = t('已刪除存檔','Saved copy deleted');
          } catch { error(); }
        };
        row.append(open, remove);
        list.append(row);
      }
    } catch { error(); }
  }
  panel.querySelector('button')!.onclick = () => {
    try {
      const rooms = read();
      const pair = snapshot();
      const name = input.value.trim() || t('房間 ','Room ') + (rooms.length+1);
      if (!validRoom(pair.design) || (pair.other && !validRoom(pair.other))) {
        message.textContent = t('請確認房間尺寸與家具數量。','Check room dimensions and item count.');
        return;
      }
      rooms.unshift({...pair,name,saved:Date.now(),id:crypto.randomUUID()});
      localStorage.setItem(key, JSON.stringify(rooms));
      input.value = '';
      render();
      message.textContent = t('已另存：','Saved ') + name;
    } catch { error(); }
  };
  input.onkeydown = e => {
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); panel.querySelector('button')!.click(); }
  };
  panel.ontoggle = () => { message.textContent = ''; render(); };
  window.addEventListener('storage', e => { if (!e.key || e.key === key) render(); });
  render();
}
