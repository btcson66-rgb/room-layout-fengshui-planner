import { savedRooms } from './savedRooms';
import type { Design, PlannerStrings } from './types';
import { closestGap } from './quickTools';

type Model = ReturnType<typeof import('./roomModel').createModel>;
export function modelView(
  svg: SVGSVGElement,
  state: { design: Design; selectedId: string | null },
  refresh: () => void,
  en: boolean,
  names: PlannerStrings['furniture'],
  restore: (design: Design) => void,
) {
  const text = (zh: string, us: string) => (en ? us : zh);
  const views = document.createElement('div');
  views.className = 'studio-view';
  views.innerHTML = `<div class="studio-switch">
    <button type="button" aria-pressed="true">2D ${text('平面圖', 'Floor plan')}</button>
    <button type="button" aria-pressed="false">3D ${text('立體試擺', 'Room view')}</button>
    <span role="status"></span></div>
    <div class="studio-stage" hidden>
      <canvas aria-label="${text('立體房間，切回平面圖可使用鍵盤選取家具', '3D room. Use the floor plan for keyboard furniture selection.')}"></canvas>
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
  const [flat, solid] = views.querySelectorAll('button');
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
    svg.after(units);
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
  function switchTo(on: boolean) {
    flat.setAttribute('aria-pressed', String(!on));
    solid.setAttribute('aria-pressed', String(on));
    svg.style.display = on ? 'none' : '';
    stage.hidden = !on;
    if (on) model?.resize();
    info();
  }
  let wantsModel=false;
  flat.onclick = () => {wantsModel=false;switchTo(false)};
  solid.onclick = async () => {
    wantsModel=true;
    if (model) {
      switchTo(true);
      return;
    }
    solid.disabled = true;
    note.textContent = text('準備模型中…', 'Loading room…');
    try {
      const { createModel } = await import('./roomModel');
      if (!wantsModel) return;
      model = createModel(canvas, state, refresh);
      model.setFinish(finish);
      switchTo(true);
    } catch {
      switchTo(false);
      note.textContent = text('3D 無法載入，仍可使用平面圖。', '3D unavailable. Floor plan is ready.');
    } finally {
      solid.disabled = false;
    }
  };
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    switchTo(false);
    solid.disabled = true;
    note.textContent = text('已切回平面圖', 'Switched to floor plan');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    solid.disabled = false;
  });
  if (new URLSearchParams(location.search).get('view') === '3d') solid.click();
  return () => {
    if (!solid.disabled) info();
    if (!stage.hidden) model?.update();
  };
}
