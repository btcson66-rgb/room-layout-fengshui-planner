// Preserve raw request failures. Only a superseded responsive image can be
// classified separately, with positive evidence for both files.
export async function verifyStudioImage(page, failures) {
  if (!['/', '/en/'].includes(new URL(page.url()).pathname)) return [];
  const origin = new URL(page.url()).origin;
  const candidates = failures.filter(item => item.failure === 'net::ERR_ABORTED'
    && item.resourceType === 'image' && item.url === origin + '/studio-480.webp');
  if (candidates.length !== 1) return [];
  const [aborted] = candidates;
  const proof = await page.evaluate(async url => {
    const img = document.querySelector('.atelier img[src="/studio-1440.webp"]');
    if (!(img instanceof HTMLImageElement)) return null;
    const sources = img.srcset.split(',').map(entry => new URL(entry.trim().split(' ')[0], location.href).href);
    if (!sources.includes(url)) return null;
    const selected = img.currentSrc;
    if (selected === url || !sources.includes(selected) || new URL(selected).origin !== location.origin) return null;
    await img.decode();
    const response = await fetch(url, {cache:'no-store', redirect:'error', signal:AbortSignal.timeout(6000)});
    if (response.status !== 200 || !response.headers.get('content-type')?.startsWith('image/webp')) return null;
    const bitmap = await createImageBitmap(await response.blob());
    const width = bitmap.width;
    bitmap.close();
    if (width !== 480 || img.currentSrc !== selected || !img.complete || !img.naturalWidth
      || !img.getBoundingClientRect().width || !img.getBoundingClientRect().height) return null;
    return {selected, selectedWidth:img.naturalWidth, checked:url, status:response.status, width};
  }, aborted.url).catch(() => null);
  return proof ? [{aborted, proof}] : [];
}
