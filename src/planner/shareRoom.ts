import { encodeRoom, type SharedRoom } from './shareCodec';

export function shareRoom(views: HTMLElement, en: boolean, current: () => SharedRoom) {
  const t = (zh: string, english: string) => (en ? english : zh);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'room-send';
  button.textContent = t('分享房間', 'Share room');
  button.setAttribute('aria-haspopup', 'dialog');
  views.querySelector('.studio-switch')!.append(button);
  const dialog = document.createElement('dialog');
  dialog.className = 'room-share';
  dialog.setAttribute('aria-labelledby', 'room-share-title');
  dialog.innerHTML = `<form method="dialog"><h2 id="room-share-title">${t('分享房間', 'Share room')}</h2>
    <button aria-label="${t('關閉', 'Close')}" autofocus>×</button></form>
    <p class="share-intro"></p>
    <button type="button" class="share-code" hidden aria-expanded="false"></button>
    <p class="share-note">${t('任何拿到連結的人都能看這份配置。包含尺寸、家具配置與配色，不含底圖或自訂名稱。連結無法撤回，之後的修改不會同步。', 'Anyone with this link can view the current dimensions, furniture, placement and finish. No reference image, custom names or future edits. Links cannot be revoked.')}</p>
    <div class="share-actions">
      <input readonly aria-label="${t('房間連結', 'Room link')}"/>
      <button type="button" class="share-copy">${t('複製連結', 'Copy link')}</button>
      <button type="button" class="share-native" hidden>${t('傳給朋友', 'Send')}</button>
    </div>
    <p role="status"></p>`;
  document.body.append(dialog);
  const input = dialog.querySelector('input')!;
  const intro = dialog.querySelector<HTMLElement>('.share-intro')!;
  const code = dialog.querySelector<HTMLElement>('.share-code')!;
  const status = dialog.querySelector<HTMLElement>('[role=status]')!;
  const native = dialog.querySelector<HTMLButtonElement>('.share-native')!;
  native.hidden = typeof navigator.share !== 'function';
  const select = () => {
    input.focus();
    input.select();
  };
  input.onclick = select;
  dialog.querySelector<HTMLButtonElement>('.share-copy')!.onclick = async () => {
    try {
      await navigator.clipboard.writeText(input.value);
      status.textContent = t('已複製房間連結。', 'Room link copied.');
    } catch {
      select();
      status.textContent = t('連結已選取，請手動複製。', 'Link selected. Copy it manually.');
    }
  };
  native.onclick = async () => {
    try {
      await navigator.share({ title: 'RoomFeng', url: input.value });
    } catch (e) {
      if (!(e instanceof Error && e.name === 'AbortError')) {
        status.textContent = t('無法開啟分享選單，請複製連結。', 'Use Copy link instead.');
      }
    }
  };
  let modules = 0;
  function sizeCode() {
    const canvas = code.querySelector('canvas');
    if (!canvas || !modules) return;
    const large = code.getAttribute('aria-expanded') === 'true';
    const available = Math.min(code.clientWidth, large ? Math.max(160, innerHeight * .9 - 116) : innerHeight * .46, large ? 720 : 340);
    const ratio = window.devicePixelRatio || 1;
    const step = Math.floor(available * ratio / modules);
    canvas.style.width = (step >= 2 ? step * modules / ratio : available) + 'px';
  }
  const observer = new ResizeObserver(sizeCode);
  function zoom(large: boolean) {
    code.setAttribute('aria-expanded', String(large));
    const caption = code.querySelector('span');
    if (caption) caption.textContent = large ? t('縮小 QR Code','Shrink QR code') : t('放大 QR Code','Enlarge QR code');
    dialog.classList.toggle('expanded-code', large);
    sizeCode();
  }
  code.onclick = () => zoom(code.getAttribute('aria-expanded') !== 'true');
  dialog.onclose = () => {
    observer.disconnect();
    code.hidden = true;
    zoom(false);
    code.replaceChildren();
    input.value = '';
  };
  button.onclick = async () => {
    const room = current();
    const data = encodeRoom(room);
    status.textContent = '';
    code.replaceChildren();
    dialog.querySelectorAll<HTMLElement>('.share-actions,.share-note').forEach((el) => (el.hidden = !data));
    const compact = window.matchMedia('(max-width: 600px), (max-height: 620px)').matches;
    if (compact) dialog.append(code);
    else intro.after(code);
    dialog.showModal();
    dialog.scrollTop = 0;
    if (!data) {
      intro.textContent = t(
        '此配置超出分享限制。請確認房間和家具尺寸，或減少家具數量後再試。',
        'Check the dimensions or reduce the number of items before sharing.',
      );
      return;
    }
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    intro.textContent = local
      ? t('本機預覽連結只適用於這台電腦。', 'This preview only works on this computer.')
      : compact
        ? t('把連結傳給朋友，對方就能環視房間。','Send the link for a 360° tour.')
        : t('用手機相機掃描，打開後就能環視。', 'Scan the code to look around in 360°.');
    if (room.view) intro.textContent += t(' 會從你現在的視角開始。',' Opens at your current viewpoint.');
    const url = location.origin + location.pathname + '#rf1=' + data;
    input.value = url;
    try {
      const { default: qr } = await import('qrcode-generator');
      if (!dialog.open || input.value !== url) return;
      const matrix = qr(0, 'M');
      matrix.addData(url, 'Byte');
      matrix.make();
      const count = matrix.getModuleCount();
      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-label', t('房間分享 QR Code', 'Room QR code'));
      canvas.setAttribute('role', 'img');
      canvas.width = canvas.height = (count + 8) * 6;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#132e26';
      for (let y = 0; y < count; y++)
        for (let x = 0; x < count; x++) {
          if (matrix.isDark(y, x)) ctx.fillRect((x + 4) * 6, (y + 4) * 6, 6, 6);
        }
      modules = count + 8;
      code.replaceChildren(canvas, document.createElement('span'));
      code.hidden = false;
      zoom(false);
      observer.observe(code);
    } catch {
      intro.textContent = t(
        '無法產生 QR Code，仍可複製連結。',
        'QR code unavailable. Copy the link instead.',
      );
    }
  };
}
