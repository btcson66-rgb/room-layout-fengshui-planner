import type { Design, PlannerStrings } from './types';
import { walkPath, type WalkPoint } from './walkPath';

export function walkPanel(
  svg: SVGSVGElement,
  state: { design: Design },
  en: boolean,
  names: PlannerStrings['furniture'],
  move: (point: WalkPoint, target: WalkPoint) => void,
) {
  const text = (zh: string, us: string) => (en ? us : zh);
  const panel = document.createElement('details');
  panel.className = 'room-walk';
  panel.innerHTML = `<summary>${text('從門口試走動線', 'Try a route from the door')}</summary>
    <div><label>${text('走到', 'Walk to')} <select></select></label>
    <label>${text('通道寬', 'Clearance')} <select>
      ${[45, 60, 75, 90].map((n) => '<option value="' + n + '" ' + (n === 60 ? 'selected' : '') + '>' + (en ? (n / 2.54).toFixed(1) + '″' : n + ' cm') + '</option>').join('')}
    </select></label></div>
    <input type="range" min="0" value="0" aria-label="${text('沿路移動視點', 'Move along the route')}" hidden />
    <output aria-live="polite"></output>
    <small>${text('從第一扇門內側試走，以 5 公分網格和家具外框估算。未計門片轉動與人體轉身，請現場實測。', 'Starts inside the first door. Uses a 5 cm grid and furniture outlines. Check door swings and turning space in person.')}</small>`;
  const [dest, width] = panel.querySelectorAll('select');
  const range = panel.querySelector('input')!;
  const status = panel.querySelector('output')!;
  const map = svg.parentElement!.querySelector<SVGSVGElement>('.room-compass')!;
  const stage = svg.parentElement!.querySelector<HTMLElement>('.studio-stage')!;
  const ns = 'http://www.w3.org/2000/svg';
  const layer = document.createElementNS(ns, 'g');
  layer.setAttribute('class', 'walk-layer');
  layer.setAttribute('pointer-events', 'none');
  layer.setAttribute('aria-hidden', 'true');
  const dot = document.createElementNS(ns, 'circle');
  dot.setAttribute('fill', '#ab411f');
  dot.setAttribute('stroke', 'white');
  dot.setAttribute('stroke-width', '3');
  dot.setAttribute('r', '10');
  const line = document.createElementNS(ns, 'polyline');
  line.setAttribute('stroke', '#126655');
  line.setAttribute('stroke-width', '5');
  line.setAttribute('stroke-linejoin', 'round');
  line.setAttribute('fill', 'none');
  const band = line.cloneNode() as SVGPolylineElement;
  band.setAttribute('stroke-opacity', '.16');
  band.setAttribute('stroke-linecap', 'round');
  const mini = line.cloneNode() as SVGPolylineElement;
  mini.setAttribute('stroke-width', '9');
  mini.setAttribute('pointer-events', 'none');
  layer.append(band, line, dot);
  let path: WalkPoint[] = [];
  let target = { x: 0, z: 0 };
  let inside = false;
  function seek() {
    const p = path[range.valueAsNumber];
    if (!p) return;
    dot.setAttribute('cx', String(p.x));
    dot.setAttribute('cy', String(p.z));
    if (inside) move(p, target);
  }
  function render() {
    layer.remove();
    mini.remove();
    if (panel.hidden || !panel.open) return;
    const { design } = state;
    const items = design.items.filter((i) => !['window', 'door', 'mirror'].includes(i.type));
    const prior = dest.value;
    dest.replaceChildren(
      ...items.map((i, idx) => new Option(idx + 1 + ' · ' + (i.label || names[i.type]), i.id)),
    );
    if (items.some((i) => i.id === prior)) dest.value = prior;
    else dest.value = (items.find((i) => i.type === 'bed') ?? items[0])?.id ?? '';
    dest.disabled = !items.length;
    const item = items.find((i) => i.id === dest.value);
    const result = walkPath(design, item, Number(width.value));
    if (typeof result === 'string' || !item) {
      path = [];
      range.hidden = true;
      const reasons = {
        door: text('先在平面圖加一扇門。', 'Add a door to the plan first.'),
        target: text('先加入床、桌子或其他家具。', 'Add a bed, desk or other item first.'),
        width: text('門比選定的通道窄。', 'The door is narrower than this clearance.'),
        entry: text(
          '門內沒有足夠的起步空間。請檢查門向和附近的家具。',
          'No starting space. Check the door direction and nearby items.',
        ),
        blocked: text(
          '找不到這個寬度的連續路線。試著移開家具或調整寬度。',
          'No connected route at this width. Move furniture or change the width.',
        ),
        size: text('房間尺寸超出試走範圍。', 'Room dimensions outside the supported range.'),
      };
      status.textContent = reasons[typeof result === 'string' ? result : 'target'];
      return;
    }
    path = result;
    target = { x: item.x + item.w / 2, z: item.y + item.h / 2 };
    const points = path.map((p) => p.x + ',' + p.z).join(' ');
    for (const el of [band, line, mini]) el.setAttribute('points', points);
    band.setAttribute('stroke-width', width.value);
    svg.querySelector('g')?.append(layer);
    map.insertBefore(mini, map.querySelector('g'));
    range.max = String(path.length - 1);
    range.hidden = path.length < 2;
    const cm = (path.length - 1) * 5;
    status.textContent = !cm
      ? text('進門就到家具旁。', 'Already beside this item.')
      : text(
          '路線約 ' + cm + ' 公分。拖動滑桿試走。',
          'Route ≈ ' + (cm / 30.48).toFixed(1) + ' ft. Drag the slider to move.',
        );
    seek();
  }
  panel.ontoggle = render;
  dest.onchange = width.onchange = () => {
    range.value = '0';
    render();
  };
  range.oninput = seek;
  svg.after(panel);
  return {
    display(solid: boolean, walk: boolean) {
      inside = walk;
      panel.hidden = solid && !walk;
      if (walk) stage.querySelector('canvas')!.after(panel);
      else svg.after(panel);
      render();
    },
    start() {
      panel.open = true;
    },
    close() {
      panel.open = false;
      mini.remove();
      layer.remove();
    },
    render,
  };
}
