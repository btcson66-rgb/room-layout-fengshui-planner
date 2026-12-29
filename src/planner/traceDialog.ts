// The reference lives only in this page. Never put the source or cropped pixels
// in the design, draft history, exports, or sharing payload.
export function traceDialog(
  en: boolean,
  currentWidth: number,
  apply: (url: string, w: number, h: number) => void,
) {
  const t = (zh: string, us: string) => (en ? us : zh);
  const dialog = document.createElement('dialog');
  dialog.className = 'room-share trace-dialog';
  dialog.setAttribute('aria-labelledby', 'trace-title');
  dialog.innerHTML = `<form method="dialog"><h2 id="trace-title">${t('用平面圖描一間房', 'Trace one room')}</h2>
    <button aria-label="${t('關閉', 'Close')}">×</button></form>
    <p>${t('選一張正面、按比例繪製的平面圖。圖片只在本頁使用，不上傳，也不會存進草稿、分享連結或匯出檔。', 'Choose a to-scale floor plan. Images stay on this page and are excluded from uploads, drafts, shared links and exports.')}</p>
    <input type="file" accept="image/png,image/jpeg,image/webp" aria-label="${t('選擇平面圖', 'Floor plan image')}">
    <small>PNG / JPEG / WebP · 10 MB</small>
    <section hidden>
      <p>${t('依序點房內的左上角和右下角。整張圖就是一間房時，可直接填寬度。', 'Tap the top-left and bottom-right inside corners. Skip this if the image already fits one room.')}</p>
      <canvas role="img" aria-label="${t('底圖取景範圍', 'Reference image crop')}"></canvas>
      <button class="trace-reset" type="button">${t('使用整張圖', 'Use full image')}</button>
      <label>${t('選框的實際寬度（公分）', 'Actual width of selection (cm)')}<input type="number" min="100" max="2000" step=".01" required></label>
      <output></output>
      <small>${t('套用後會更新目前房間尺寸並自動儲存，保留家具原位。請自行擺放門窗與家具，尺寸以現場量測為準。', 'Applying updates and autosaves room dimensions. Existing items stay in place. Add doors, windows and furniture manually. Verify measurements on site.')}</small>
      <button type="button" class="trace-apply">${t('套用尺寸與底圖', 'Apply size and image')}</button>
    </section>
    <p role="alert"></p>`;
  document.body.append(dialog);
  dialog.showModal();
  const file = dialog.querySelector<HTMLInputElement>('input[type=file]')!;
  const section = dialog.querySelector('section')!;
  const canvas = dialog.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const width = dialog.querySelector<HTMLInputElement>('input[type=number]')!;
  width.value = String(Number(currentWidth.toFixed(2)));
  const output = dialog.querySelector('output')!;
  const error = dialog.querySelector<HTMLElement>('[role=alert]')!;
  const submit = dialog.querySelector<HTMLButtonElement>('.trace-apply')!;
  let photo: ImageBitmap | undefined;
  let start: { x: number; y: number } | undefined;
  let crop = { x: 0, y: 0, w: 1, h: 1 };
  let revision = 0;
  const length = () => Math.round((width.valueAsNumber * crop.h) / crop.w);
  function update() {
    const h = length();
    submit.disabled = !!start || !width.validity.valid || h < 100 || h > 2000 || !Number.isFinite(h);
    output.value = start
      ? t('再點右下角。', 'Select the opposite corner.')
      : submit.disabled
        ? t('每邊需介於 100 至 2000 公分。', 'Each side must be 100–2000 cm.')
        : t('推算進深約 ', 'Estimated depth ') + h + ' cm';
  }
  function draw() {
    if (!photo) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
    ctx.lineWidth = Math.max(3, canvas.width / 180);
    ctx.strokeStyle = '#b84a17';
    if (start) {
      ctx.beginPath();
      ctx.arc(start.x, start.y, ctx.lineWidth * 2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.rect(0, 0, canvas.width, canvas.height);
      ctx.rect(crop.x, crop.y, crop.w, crop.h);
      ctx.fillStyle = 'rgba(15,36,28,.48)';
      ctx.fill('evenodd');
      ctx.strokeRect(crop.x, crop.y, crop.w, crop.h);
    }
    update();
  }
  function reset() {
    start = undefined;
    crop = { x: 0, y: 0, w: canvas.width, h: canvas.height };
    error.textContent = '';
    draw();
  }
  dialog.onclose = () => {
    revision++;
    photo?.close();
    dialog.remove();
  };
  width.oninput = update;
  dialog.querySelector<HTMLButtonElement>('.trace-reset')!.onclick = reset;
  file.onchange = async () => {
    const id = ++revision;
    section.hidden = true;
    photo?.close();
    photo = undefined;
    const source = file.files?.[0];
    if (!source) return;
    try {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(source.type) || source.size > 10_000_000)
        throw Error();
      const bitmap = await createImageBitmap(source);
      if (id !== revision) {
        bitmap.close();
        return;
      }
      if (bitmap.width * bitmap.height > 32_000_000 || Math.min(bitmap.width, bitmap.height) < 16) {
        bitmap.close();
        throw Error();
      }
      photo = bitmap;
      const ratio = Math.min(1, 1800 / Math.max(photo.width, photo.height));
      canvas.width = Math.round(photo.width * ratio);
      canvas.height = Math.round(photo.height * ratio);
      reset();
      section.hidden = false;
    } catch {
      if (id === revision)
        error.textContent = t(
          '無法載入，請改用 10 MB、3200 萬像素以內的 PNG、JPEG 或 WebP。',
          'Choose a readable PNG, JPEG or WebP up to 10 MB and 32 megapixels.',
        );
    }
  };
  canvas.onclick = (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * canvas.width) / rect.width;
    const y = ((e.clientY - rect.top) * canvas.height) / rect.height;
    error.textContent = '';
    if (!start) start = { x, y };
    else if (x - start.x >= 8 && y - start.y >= 8) {
      crop = { x: start.x, y: start.y, w: x - start.x, h: y - start.y };
      start = undefined;
    } else {
      error.textContent = t(
        '請選取第一點右下方的另一角。',
        'Choose a corner below and to the right of the first.',
      );
    }
    draw();
  };
  submit.onclick = () => {
    if (!photo || submit.disabled) return;
    const id = revision,
      w = width.valueAsNumber,
      h = length();
    const clipped = document.createElement('canvas');
    clipped.width = Math.round(crop.w);
    clipped.height = Math.round(crop.h);
    const sx = photo.width / canvas.width,
      sy = photo.height / canvas.height;
    clipped
      .getContext('2d')!
      .drawImage(
        photo,
        crop.x * sx,
        crop.y * sy,
        crop.w * sx,
        crop.h * sy,
        0,
        0,
        clipped.width,
        clipped.height,
      );
    submit.disabled = true;
    clipped.toBlob((blob) => {
      if (id !== revision || !dialog.open) return;
      if (!blob) {
        error.textContent = t('底圖建立失敗。', 'Could not create reference.');
        update();
        return;
      }
      apply(URL.createObjectURL(blob), w, h);
      dialog.close();
    });
  };
}
