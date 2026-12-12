import type { Design } from './types';
import { closestGap } from './quickTools';

type Model = ReturnType<typeof import('./roomModel').createModel>;
export function modelView(
  svg: SVGSVGElement,
  state: { design: Design; selectedId: string | null },
  refresh: () => void,
  en: boolean,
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
      <p>${text('拖家具移位，滑動空白處轉視角。高度為示意，匯出以平面圖為準。', 'Drag an item to move it. Drag the floor to orbit. Heights are illustrative. Exports show the floor plan.')}</p>
    </div>`;
  svg.before(views);
  const canvas = views.querySelector('canvas')!,
    stage = views.querySelector<HTMLElement>('.studio-stage')!;
  const [flat, solid] = views.querySelectorAll('button');
  const note = views.querySelector('span')!;
  let model: Model | undefined;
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
        (gap ? 'Closest gap ' + imperial(gap.distance) : '')
      : gap
        ? '最窄間距 ' + gap.distance + ' cm'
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
