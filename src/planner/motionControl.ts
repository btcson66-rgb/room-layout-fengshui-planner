/** User-initiated only. Track the direction normal to the phone screen.
 * Sensor samples stay in memory and are discarded when the viewer closes. */
export function motionControl(button: HTMLButtonElement, look: (x:number,y:number)=>void, fallback:()=>void) {
  let generation = 0, timer = 0, frame = 0;
  let last: [number, number] | undefined;
  function stop() {
    generation++;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    frame = 0;
    last = undefined;
    window.removeEventListener('deviceorientation', sample);
    button.setAttribute('aria-pressed','false');
  }
  function sample(event: DeviceOrientationEvent) {
    const {alpha, beta, gamma} = event;
    if (alpha == null || beta == null || gamma == null || frame) return;
    clearTimeout(timer);
    const rad = Math.PI / 180, b = beta * rad, g = gamma * rad;
    const horizontal = alpha * rad + Math.atan2(Math.sin(g), Math.sin(b) * Math.cos(g));
    const vertical = -Math.asin(Math.cos(b) * Math.cos(g));
    if (last) {
      const delta = horizontal - last[0], tilt = vertical - last[1];
      const turn = Math.atan2(Math.sin(delta), Math.cos(delta));
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (Math.abs(turn) < 1 && Math.abs(tilt) < 1) look(turn, tilt);
      });
    }
    last = [horizontal, vertical];
  }
  button.onclick = async () => {
    if (button.getAttribute('aria-pressed') === 'true') return stop();
    const id = ++generation;
    button.setAttribute('aria-pressed','true');
    try {
      const api = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & { requestPermission?:()=>Promise<string> };
      if (!api || (api.requestPermission && await api.requestPermission() !== 'granted')) throw Error();
      if (generation !== id) return;
      window.addEventListener('deviceorientation', sample);
      timer = window.setTimeout(() => { stop(); fallback(); }, 3000);
    } catch {
      if (generation === id) { stop(); fallback(); }
    }
  };
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  return stop;
}
