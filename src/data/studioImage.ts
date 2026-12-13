export const studioImage = {
  src: '/studio-1440.webp',
  srcset: '/studio-480.webp 480w, /studio-768.webp 768w, /studio-1152.webp 1152w, /studio-1440.webp 1440w',
  // Keep the desktop candidate stable while an initial 800px viewport expands.
  // 495px matches 55vw at 900px. Phones retain the smaller 480w option.
  sizes: '(max-width:760px) calc(100vw - 32px), (max-width:900px) 495px, (max-width:1200px) 55vw, 710px',
};
