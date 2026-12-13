import sharp from 'sharp';
import type { APIRoute } from 'astro';

// Static responsive derivative. Keep the original file for large and high-DPI displays.
export function getStaticPaths() {
  return [480, 1152].map(width => ({ params: { width: String(width) } }));
}

export const GET: APIRoute = async ({ params }) => {
  const image = await sharp('public/studio-1440.webp')
    .resize({ width: Number(params.width) })
    .webp({ quality: 82, effort: 5 })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/webp' } });
};
