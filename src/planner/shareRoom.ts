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
  dialog.innerHTML = `<form method="dialog"><h2 id="room-share-title">${t('用手機看這間房', 'Open on a phone')}</h2>
    <button aria-label="${t('關閉', 'Close')}" autofocus>×</button></form>
    <p class="share-intro"></p>
    <div class="share-code"></div>
    <p class="share-note">${t('任何拿到連結的人都能看這份配置。只包含目前的尺寸、家具類型、位置、方向與配色，不含自訂名稱。連結無法撤回，之後的修改不會同步。', 'Anyone with this link can view the current dimensions, furniture, placement and finish. No custom names or future edits. Links cannot be revoked.')}</p>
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
  dialog.onclose = () => {
    code.replaceChildren();
    input.value = '';
  };
  button.onclick = async () => {
    const data = encodeRoom(current());
    status.textContent = '';
    code.replaceChildren();
    dialog.querySelectorAll<HTMLElement>('.share-actions,.share-note').forEach((el) => (el.hidden = !data));
    dialog.showModal();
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
      : t('用手機相機掃描，打開後就能環視。', 'Scan the code to look around in 360°.');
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
      code.replaceChildren(canvas);
    } catch {
      intro.textContent = t(
        '無法產生 QR Code，仍可複製連結。',
        'QR code unavailable. Copy the link instead.',
      );
    }
  };
}
