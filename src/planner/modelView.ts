import { walkPanel } from './walkPanel';
import type { Viewpoint } from './shareCodec';
import { shareRoom } from './shareRoom';
import type { Station } from './standingPoint';
import { motionControl } from './motionControl';
import { savedRooms } from './savedRooms';
import type { Design, PlannerStrings } from './types';
import { closestGap } from './checks';

type Model = ReturnType<typeof import('./roomModel').createModel>;
export function modelView(
  svg: SVGSVGElement,
  state: { design: Design; selectedId: string | null },
  refresh: () => void,
  en: boolean,
  names: PlannerStrings['furniture'],
  restore: (design: Design) => void,
  sharedFinish?: number,
  sharedView?: Viewpoint,
) {
  const text = (zh: string, us: string) => (en ? us : zh);
  const views = document.createElement('div');
  views.className = 'studio-view';
  views.innerHTML = `<div class="studio-switch">
    <button type="button" aria-pressed="true">2D ${text('平面圖', 'Floor plan')}</button>
    <button type="button" aria-pressed="false">3D ${text('立體試擺', 'Room view')}</button>
    <button type="button" aria-pressed="false">360° ${text('環視','Inside')}</button>
    <span role="status"></span></div>
    <div class="studio-stage" hidden>
      <canvas aria-label="${text('立體房間，切回平面圖可使用鍵盤選取家具', '3D room. Use the floor plan for keyboard furniture selection.')}"></canvas>
      <button type="button" class="studio-map" aria-label="${text('展開平面圖選位置','Expand plan to choose a spot')}" aria-expanded="false" hidden>
        <svg class="room-compass" aria-hidden="true"></svg>
      </button>
      <div class="studio-tour" hidden>
        <button type="button">${text('換個位置','Next spot')}</button>
        <button type="button" aria-pressed="false">${text('跟著手機轉','Motion')}</button>
      </div>
      <details class="cabinet-test" hidden>
        <summary>${text('衣櫃門打得開嗎？','Test wardrobe doors')}</summary>
        <label>${text('開門角度','Opening angle')} <input type="range" min="0" max="90" value="90"></label>
        <output aria-live="polite"></output>
        <small>${text('預設第一座衣櫃，點其他衣櫃可切換。依櫃寬等分門片，估算正前方空間。把手、房門與轉身空間請另量。','Select another wardrobe to switch. Assumes equal leaves and uses the closest facing edge. Check handles, entry door and turning space separately.')}</small>
      </details>
      <div class="studio-camera"></div>
      <div class="studio-finish" role="group" aria-label="${text('配色','Finishes')}">
        <button type="button" aria-pressed="true">${text('橡木綠','Oak & sage')}</button>
        <button type="button" aria-pressed="false">${text('白樺藍','Birch & blue')}</button>
        <button type="button" aria-pressed="false">${text('胡桃陶紅','Walnut & clay')}</button>
      </div>
      <p>${text('拖家具移位，滑動空白處轉視角。高度為示意，匯出以平面圖為準。', 'Drag an item to move it. Drag the floor to orbit. Heights are illustrative. Exports show the floor plan.')}</p>
    </div>`;
  svg.before(views);
  const canvas = views.querySelector('canvas')!,
    stage = views.querySelector<HTMLElement>('.studio-stage')!;
  const [flat, solid, inside] = views.querySelectorAll<HTMLButtonElement>('.studio-switch button');
  const note = views.querySelector('span')!;
  let model: Model | undefined;
  const finishes = views.querySelectorAll<HTMLButtonElement>('.studio-finish button');
  let finish = 0, otherFinish = 0;
  function applyFinish(index: number) {
    finish = index;
    model?.setFinish(index);
    finishes.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }
  finishes.forEach((button, index) => { button.onclick = () => applyFinish(index); });
  if (sharedFinish !== undefined) applyFinish(sharedFinish);
  shareRoom(views, en, () => {
    stopMotion();
    return { design: state.design, finish, view: model?.viewpoint() };
  });
  const compare = document.createElement('div');
  compare.className = 'studio-compare';
  compare.innerHTML = `<button type="button">${text('複製配置，試排 B','Copy layout to try B')}</button>
    <button type="button" hidden>A</button><button type="button" hidden>B</button>
    <small role="status">${text('在本頁切換兩種擺法。離開前請存下想保留的配置。','Compare two layouts on this page. Save your favorite before leaving.')}</small>`;
  views.querySelector('.studio-switch')!.after(compare);
  const [copy, a, b] = compare.querySelectorAll('button');
  let other: Design | undefined;
  const hint = compare.querySelector('small')!.textContent;
  savedRooms(views, en, () => ({
    design: state.design, other, finish, otherFinish,
    slot: other && b.getAttribute('aria-pressed') === 'true' ? 'B' : 'A',
  }), pair => {
    other = pair.other;
    otherFinish = pair.otherFinish;
    applyFinish(pair.finish);
    copy.hidden = !!other;
    if (other) activate(pair.slot === 'A' ? a : b);
    else {
      a.hidden = b.hidden = true;
      a.removeAttribute('aria-pressed');
      b.removeAttribute('aria-pressed');
      compare.querySelector('small')!.textContent = hint;
    }
    restore(pair.design);
  });
  const gapLabel = (design: Design, gap = closestGap(design)) => {
    if (!gap) return text('無相對邊', 'No facing pair');
    const distance = en ? Math.floor(gap.distance / 2.54 + 1e-8) + '″' : Math.floor(gap.distance) + ' cm';
    return names[gap.a.type] + ' ↔ ' + names[gap.b.type] + ' ' + distance;
  };
  function activate(active: HTMLButtonElement) {
    if (!other) return;
    for (const btn of [a,b]) {
      btn.hidden = false;
      btn.setAttribute('aria-pressed', String(btn === active));
    }
    compare.querySelector('small')!.textContent = (active === a ? 'B · ' : 'A · ') + gapLabel(other) + text('（未選取）', ' (inactive)');
  }
  copy.onclick = () => {
    otherFinish = finish;
    other = structuredClone(state.design);
    copy.hidden = true;
    activate(b);
  };
  for (const button of [a,b]) {
    button.onclick = () => {
      if (!other || button.getAttribute('aria-pressed') === 'true') return;
      const next = other;
      other = state.design;
      const nextFinish = otherFinish;
      otherFinish = finish;
      applyFinish(nextFinish);
      activate(button);
      restore(next);
    };
  }
  for (const [key, symbol, label] of [
    ['left', '↶', text('向左轉', 'Orbit left')],
    ['right', '↷', text('向右轉', 'Orbit right')],
    ['out', '−', text('縮小', 'Zoom out')],
    ['in', '+', text('放大', 'Zoom in')],
    ['reset', text('復位', 'Reset'), text('重設視角', 'Reset view')],
  ]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = symbol;
    b.setAttribute('aria-label', label);
    b.title = label;
    b.onclick = () => model?.command(key);
    views.querySelector('.studio-camera')!.append(b);
  }
  let showUnits: (() => void) | undefined;
  if (en) {
    const units = document.createElement('div');
    units.className = 'studio-us-size';
    units.innerHTML =
      '<label>Width (in)<input type="number" min="4" max="800" step="any" inputmode="decimal"></label><label>Depth (in)<input type="number" min="4" max="800" step="any" inputmode="decimal"></label><button type="button">Apply size</button><button type="button">Rotate 90°</button>';
    views.append(units);
    const [width, depth] = units.querySelectorAll('input');
    const [apply, rotate] = units.querySelectorAll('button');
    const current = () => state.design.items.find((i) => i.id === state.selectedId);
    apply.onclick = () => {
      const item = current();
      if (!item) return;
      if (![width, depth].every((input) => input.value && input.reportValidity())) {
        note.textContent = 'Enter both dimensions, 4–800 inches.';
        return;
      }
      item.w = width.valueAsNumber * 2.54;
      item.h = depth.valueAsNumber * 2.54;
      refresh();
    };
    rotate.onclick = () => {
      const item = current();
      if (item) {
        item.rotation = (item.rotation + 90) % 360;
        refresh();
      }
    };
    showUnits = () => {
      const item = current();
      units.hidden = !item;
      if (item) {
        width.value = String(+(item.w / 2.54).toFixed(2));
        depth.value = String(+(item.h / 2.54).toFixed(2));
      }
    };
  }
  function info() {
    showUnits?.();
    const gap = closestGap(state.design);
    const sel = state.design.items.find((i) => i.id === state.selectedId);
    const imperial = (cm: number) => Math.round(cm / 2.54) + '″';
    note.textContent = en
      ? (sel ? imperial(sel.w) + ' × ' + imperial(sel.h) + ' · ' : '') +
        (gap ? 'Closest gap · ' + gapLabel(state.design, gap) : '')
      : gap
        ? '最窄間距 · ' + gapLabel(state.design, gap)
        : '';
  }
  // Keep the scene directly below its view selector.
  views.querySelector('.studio-switch')!.after(stage, svg);
  const map = stage.querySelector<HTMLButtonElement>('.studio-map')!;
  if (sharedFinish !== undefined) {
    const label = document.createElement('small');
    label.className = 'shared-notice';
    label.textContent = text('這是分享副本，原草稿已保留。要留在這台裝置，請用下方「我的房間」另存。','Shared copy. Your draft is safe. Save a copy in My rooms below to keep it.');
    views.querySelector('.studio-switch')!.before(label);
  }
  const tour = views.querySelector<HTMLElement>('.studio-tour')!;
  const [next, motion] = tour.querySelectorAll('button');
  const help = stage.querySelector('p')!;
  const editHint = help.textContent;
  const cabinet = stage.querySelector<HTMLDetailsElement>('.cabinet-test')!;
  const angle = cabinet.querySelector('input')!;
  const readout = cabinet.querySelector('output')!;
  function showCabinet() {
    const visible = !stage.hidden && tour.hidden && state.design.items.some(i=>i.type==='wardrobe');
    cabinet.hidden = !visible;
    if (!visible || !cabinet.open) {
      if (cabinet.dataset.active) model?.cabinet(0);
      delete cabinet.dataset.active;
      return;
    }
    cabinet.dataset.active='1';
    const space = model?.cabinet(angle.valueAsNumber);
    if (!space) {
      readout.value = text('先把衣櫃轉到與牆平行。','Align the wardrobe with a wall first.');
      return;
    }
    const cm = (n:number) => en ? (n/2.54).toFixed(1)+'″' : n.toFixed(1)+' cm';
    const remaining = Math.max(0,space.free-space.leaf*Math.sin(space.angle));
    const degrees = Math.floor(space.angle*180/Math.PI+1e-6);
    readout.value = degrees+'° · '+ text('門片約 ','Leaf ')+cm(space.leaf)+text('，櫃前剩 ',' · Clear ')+cm(remaining)
      + (space.remaining<0 ? text('。全開還差 ',' · Short of full opening by ')+cm(-space.remaining) : '');
  }
  cabinet.ontoggle = showCabinet;
  angle.oninput = showCabinet;
  const stopMotion = motionControl(motion, (x,y) => model?.look(x,y), () => {
    help.textContent = text('無法取得手機方向，請用手指滑動畫面環視。','Motion unavailable. Swipe to look around.');
  });
  const route = walkPanel(svg, state, en, names, (point, target) => model?.walkTo(point,target));
  let station = 0;
  function position(index: Station) {
    station = typeof index === 'number' ? index : -1;
    map.setAttribute('aria-expanded','false');
    map.setAttribute('aria-label', text('展開平面圖選位置','Expand plan to choose a spot'));
    const ok = model?.interior(index);
    help.textContent = text(
      (station < 0 ? '自選位置' : '視點 ' + (station + 1) + '/3') + '　滑動環視，點小圖換位置。視線高約 155 公分，家具高度為示意。',
      (station < 0 ? 'Custom spot' : 'Spot ' + (station + 1) + '/3') + ' · Swipe to look around. Tap the map to move. Eye level 61″. Furniture heights are approximate.'
    );
    return !!ok;
  }
  map.onclick = event => {
    route.close();
    if (map.getAttribute('aria-expanded') === 'false') {
      map.setAttribute('aria-expanded','true');
      map.setAttribute('aria-label', text('點圖移到附近空位，按 Enter 換位置','Tap to move to nearby free space or press Enter for the next spot'));
      return;
    }
    if (!event.detail) return void position((station + 1) % 3);
    const rect = map.querySelector('svg')!.getBoundingClientRect();
    position({
      left: (event.clientX - rect.left) / rect.width,
      top: (event.clientY - rect.top) / rect.height,
    });
  };
  map.onkeydown = event => {
    if (event.key === 'Escape') {
      map.setAttribute('aria-expanded','false');
      map.setAttribute('aria-label',text('展開平面圖選位置','Expand plan to choose a spot'));
    }
  };
  canvas.tabIndex = 0;
  canvas.onkeydown = event => {
    if (tour.hidden) return;
    const x = Number(event.key === 'ArrowLeft') - Number(event.key === 'ArrowRight');
    const y = Number(event.key === 'ArrowUp') - Number(event.key === 'ArrowDown');
    if (x || y) {
      event.preventDefault();
      model?.look(x * Math.PI / 12, y * Math.PI / 18);
    }
  };
  next.onclick = () => { route.close(); position((station + 1) % 3); };
  motion.hidden = !('DeviceOrientationEvent' in window) || !window.isSecureContext || navigator.maxTouchPoints === 0;
  function switchTo(on: boolean, walk = false) {
    stopMotion();
    stage.hidden = !on;
    svg.style.display = on ? 'none' : '';
    const blocked = walk && !position(0);
    walk = walk && !blocked;
    if (!walk) {
      model?.interior(-1);
      help.textContent = blocked ? text('找不到空位，請先挪開家具。','Clear some floor space to look around.') : editHint;
    }
    map.hidden = tour.hidden = !walk;
    stage.classList.toggle('inside', walk);
    flat.setAttribute('aria-pressed', String(!on));
    solid.setAttribute('aria-pressed', String(on && !walk));
    inside.setAttribute('aria-pressed', String(walk));
    canvas.setAttribute('aria-label', walk ? text('室內環視，滑動或用方向鍵轉向','Interior view. Drag or use arrow keys to look around.') : text('立體房間','3D room'));
    if (on) model?.resize();
    route.display(on, walk);
    showCabinet();
    info();
  }
  let wantsModel = false;
  flat.onclick = () => { wantsModel = false; switchTo(false); };
  async function open(walk: boolean) {
    wantsModel = true;
    solid.disabled = inside.disabled = true;
    note.textContent = text('準備模型中…', 'Loading room…');
    try {
      if (!model) {
        const { createModel } = await import('./roomModel');
        if (!wantsModel) return;
        model = createModel(canvas, state, refresh, stage.querySelector<SVGSVGElement>('.room-compass')!);
        model.setFinish(finish);
      }
      switchTo(true, walk);
      requestAnimationFrame(() => {
        if (!stage.hidden) window.scrollBy({ top: views.getBoundingClientRect().top - 88, behavior: 'instant' });
      });
    } catch {
      switchTo(false);
      note.textContent = text('3D 無法載入，仍可使用平面圖。', '3D unavailable. Floor plan is ready.');
    } finally {
      solid.disabled = inside.disabled = false;
    }
  }
  solid.onclick = () => open(false);
  inside.onclick = () => open(true);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    switchTo(false);
    solid.disabled = inside.disabled = true;
    note.textContent = text('已切回平面圖', 'Switched to floor plan');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    solid.disabled = inside.disabled = false;
  });
  const initial = sharedFinish !== undefined ? 'inside' : new URLSearchParams(location.search).get('view');
  if (initial === '3d' || initial === 'inside') {
    let interacted = false;
    views.addEventListener('click', () => { interacted = true; }, { once: true });
    const start = () => requestAnimationFrame(() => {
      if (!interacted && !model && !solid.disabled) {
        void open(initial === 'inside').then(() => {
          if (stage.hidden || interacted) return;
          if (sharedFinish !== undefined) {
            if (sharedView && model?.restoreView(sharedView)) {
              station = -1;
              help.textContent = text('分享者的視角。滑動環視，點小圖換位置。','Shared viewpoint. Swipe to look around or tap the map to move.');
            }
            return;
          }
          const tool = new URLSearchParams(location.search).get('tool');
          if (tool === 'cabinet' && !cabinet.hidden) cabinet.open = true;
          if (tool === 'walk' && !tour.hidden) route.start();
        });
      }
    });
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
  }
  return () => {
    if (!solid.disabled) info();
    if (!tour.hidden && !model?.validatePosition()) switchTo(true, true);
    if (!stage.hidden) model?.update();
    route.render();
    showCabinet();
  };
}
