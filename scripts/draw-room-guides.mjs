import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const data = JSON.parse(readFileSync('src/data/roomGuides.json', 'utf8'));
data['studio-us'] = {
  heading: 'How much room does a queen bed leave?',
  left: '350 sq ft    /    14 × 25 ft',
  right: '450 sq ft    /    15 × 30 ft',
};
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const [slug, guide] of Object.entries(data)) {
    const result = await page.evaluate(
      ({ slug, guide }) => {
        const canvas = document.createElement('canvas');
        canvas.width = 2400;
        canvas.height = 1350;
        const c = canvas.getContext('2d');
        c.scale(2, 2);
        const paper = '#fbf8ef',
          ink = '#283f39',
          muted = '#595f54',
          timber = '#cea77b',
          white = '#fffcf6',
          green = '#15614e',
          clay = '#aa492b';
        const has = (s) => slug.startsWith(s),
          en = has('studio-us');
        const box = (x, y, w, h, fill, border = '', r = 0, l = 1.5) => {
          c.beginPath();
          c.roundRect(x, y, w, h, r);
          c.fillStyle = fill;
          c.fill();
          if (border) {
            c.strokeStyle = border;
            c.lineWidth = l;
            c.stroke();
          }
        };
        const line = (x, y, a, b, color = ink, l = 1, dash = []) => {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(a, b);
          c.lineWidth = l;
          c.strokeStyle = color;
          c.setLineDash(dash);
          c.stroke();
          c.setLineDash([]);
        };
        const dot = (x, y, r, fill, border = '') => box(x - r, y - r, 2 * r, 2 * r, fill, border, r);
        function text(
          x,
          y,
          label,
          size = 23,
          color = ink,
          weight = 600,
          align = 'center',
          face = 'Microsoft JhengHei',
        ) {
          c.font = weight + ' ' + size + 'px "' + face + '", Georgia, sans-serif';
          c.fillStyle = color;
          c.textBaseline = 'middle';
          c.textAlign = align;
          c.fillText(label, x, y);
        }
        function local(x, y, angle, fn) {
          c.save();
          c.translate(x, y);
          c.rotate(angle);
          fn();
          c.restore();
        }
        function shade(fn) {
          c.save();
          c.shadowBlur = 12;
          c.shadowOffsetX = 5;
          c.shadowOffsetY = 8;
          c.shadowColor = '#38261138';
          fn();
          c.restore();
        }
        function wood(x, y, w, h, base = timber) {
          box(x, y, w, h, base, '#775037', 2);
          for (let i = 4; i < h; i += 5) line(x + 2, y + i, x + w - 2, y + i - 0.8, '#83532c40', 0.85);
        }
        function plant(x, y, r = 22) {
          shade(() => dot(x, y, r * 0.66, '#af7350', ink));
          for (let k = 0; k < 11; k++)
            local(x, y, k * 2.4, () => {
              const a = r * (0.55 + (k % 3) * 0.19);
              c.beginPath();
              c.ellipse(a * 0.55, 0, a * 0.74, a * 0.26, 0, 0, 7);
              c.fillStyle = ['#38614b', '#6c8762', '#9aab79'][k % 3];
              c.fill();
              line(0, 0, a, 0, '#d5dbaa', 0.8);
            });
        }
        function dim(x, y, w, label, col = ink) {
          line(x, y, x + w, y, col, 1.4);
          for (const u of [x, x + w]) {
            line(u, y - 9, u, y + 9, col);
            line(u - 4, y + 4, u + 4, y - 4, col, 2);
          }
          const tw = label.length * 11 + 18;
          box(x + w / 2 - tw / 2, y - 32, tw, 27, paper, '', 4);
          text(x + w / 2, y - 18, label, 21, col, 700);
        }
        function arrow(x, y, a, b, col) {
          line(x, y, a, b, col, 3, [8, 5]);
          local(a, b, Math.atan2(b - y, a - x), () => {
            line(-12, -7, 0, 0, col, 3);
            line(-12, 7, 0, 0, col, 3);
          });
        }
        function floor(x, y, w, h) {
          box(x, y, w, h, '#efe1ca');
          c.save();
          c.clip();
          for (let j = 0; j < h; j += 14) {
            box(x, y + j, w, 14, ['#efe2ce', '#ecdbc1', '#f2e5d0'][j % 3]);
            line(x, y + j, x + w, y + j, '#bc956750', 0.9);
            for (let k = (j * 5) % 93; k < w; k += 95)
              line(x + k, y + j, x + k, y + j + 14, '#bc956760', 0.8);
          }
          const tone = c.createLinearGradient(x, y, x + 55, y + 55);
          tone.addColorStop(0, '#59442c4a');
          tone.addColorStop(1, '#ffffff00');
          box(x, y, w, h, tone);
          c.restore();
        }
        function room(x, y, w, h, doorX, door, winX, win) {
          floor(x, y, w, h);
          box(x - 4, y - 4, w + 8, h + 8, '#0000', ink, 1, 8);
          box(winX, y - 10, win, 12, '#dae7e6', ink);
          line(winX, y - 4, winX + win, y - 4, '#758e90', 2);
          line(winX + win / 2, y - 11, winX + win / 2, y + 3);
          box(doorX, y + h - 1, door, 12, paper);
          line(doorX, y + h, doorX, y + h - door, ink, 3);
          c.beginPath();
          c.arc(doorX, y + h, door, -Math.PI / 2, 0);
          c.lineWidth = 1.5;
          c.strokeStyle = muted;
          c.setLineDash([4, 3]);
          c.stroke();
          c.setLineDash([]);
        }
        function bed(x, y, w, h) {
          shade(() => box(x, y, w, h, white, '#766653', 5));
          wood(x, y, w, 6);
          box(x + 2, y + h * 0.29, w - 4, h * 0.69, '#e5dccb', '#bcae99', 4);
          for (const j of [0, 1])
            local(x + w * (0.26 + j * 0.48), y + h * 0.17, j ? 0.07 : -0.055, () => {
              shade(() => box(-0.21 * w, -0.075 * h, 0.42 * w, 0.15 * h, white, '#b1a693', 5));
            });
          box(x + 1, y + h * 0.28, w - 2, h * 0.085, '#f9f4e8', '#c3b499', 2);
          box(x - 1, y + h * 0.68, w + 2, h * 0.24, '#84937a', '#677a63', 3);
          for (let i = 3; i < w - 2; i += 4) line(x + i, y + h * 0.69, x + i, y + h * 0.91, '#b7c4a9', 0.65);
          box(x + w * 0.35, y + h * 0.21, w * 0.3, h * 0.105, '#ba7858', '#925038', 3);
        }
        function desk(x, y, w, d) {
          shade(() => wood(x, y, w, d));
          box(x + w * 0.27, y + d * 0.14, w * 0.4, d * 0.53, '#44534f', ink, 2);
          box(x + w * 0.3, y + d * 0.53, w * 0.34, d * 0.22, '#e3dbcf');
          dot(x + w * 0.81, y + d * 0.42, 4, white, muted);
          plant(x + 9, y + 9, 7);
          shade(() => box(x + w * 0.32, y + d - 3, w * 0.38, w * 0.3, '#d6b595', ink, 7));
          box(x + w * 0.31, y + d + w * 0.23, w * 0.4, 6, ink, '', 4);
        }
        function wardrobe(x, y, w, h) {
          shade(() => box(x, y, w, h, '#ba8a5b', ink));
          for (let i = 0; i < 3; i++) {
            wood(x + 1, y + 1 + (i * h) / 3, w - 2, h / 3 - 2);
            line(x + 5, y + ((i + 0.37) * h) / 3, x + 5, y + ((i + 0.63) * h) / 3, ink, 2);
          }
        }
        function clock(x, y, col) {
          shade(() => dot(x, y, 24, white, col));
          for (let i = 0; i < 12; i++) local(x, y, (i * Math.PI) / 6, () => line(17, 0, 21, 0, ink, 1.7));
          line(x, y, x - 10, y - 7, ink, 3);
          line(x, y, x + 8, y - 13, col, 2);
          dot(x, y, 2.5, ink);
        }
        function dining(x, y, rot) {
          local(x, y, rot, () => {
            for (const a of [-40, 40])
              for (const b of [-64, 64]) {
                shade(() => box(a - 16, b - 16, 32, 32, '#829079', ink, 9));
                line(a - 14, b + Math.sign(b) * 13, a + 14, b + Math.sign(b) * 13, ink, 3);
              }
            shade(() => wood(-81, -42, 162, 84));
            for (const a of [-40, 40])
              for (const b of [-22, 22]) {
                dot(a, b, 13, white, '#7a6550');
                dot(a, b, 9, '#f4eedf', '#b9a384');
              }
            plant(0, 0, 12);
          });
        }
        function section() {
          floor(30, 355, 486, 34);
          line(30, 355, 516, 355, ink, 4);
          line(53, 70, 53, 353, '#aea38c', 2);
          box(73, 85, 100, 110, white, timber, 0, 5);
          box(83, 94, 80, 90, '#e0d1b4');
          dot(112, 121, 16, '#b87551');
          box(83, 152, 80, 32, '#81917d');
          wood(64, 286, 80, 64);
          dot(101, 298, 3, ink);
          line(104, 286, 104, 239, ink, 3);
          box(81, 211, 46, 32, '#eee2c7', ink, 5);
        }
        box(0, 0, 1200, 675, paper);
        text(40, 51, guide.heading, 40, ink, 700, 'left', en ? 'Georgia' : 'PMingLiU');
        text(1160, 51, 'RoomFeng', 28, ink, 600, 'right', 'Georgia');
        line(40, 95, 1160, 95, ink, 2);
        line(600, 115, 600, 631, '#cec4b1', 1.5);
        for (const k of [0, 1]) {
          c.save();
          c.translate(38 + 580 * k, 108);
          const col = k ? green : clay;
          text(12, 28, k ? 'B' : 'A', 32, col, 600, 'left', 'Georgia');
          text(53, 28, k ? guide.right : guide.left, 27, ink, 600, 'left');
          let note = '';
          c.translate(0, 62);
          if (has('tiny') || en) {
            const w = en ? (k ? 15 : 14) * 11 : (k ? 405 : 330) * 0.78,
              h = en ? (k ? 30 : 25) * 11 : (k ? 405 : 500) * 0.78;
            const x = (544 - w) / 2,
              y = 226 - h / 2;
            const b = en ? 55 : 152 * 0.78,
              dep = en ? 22 : 60 * 0.78;
            room(x, y, w, h, x + w * 0.32, w * 0.225, x + 10, w * 0.47);
            desk(x + 6, y + 7, en ? 44 : 93, en ? 22 : 47);
            plant(x + w - 29, y + 31, en ? 15 : 21);
            bed(x, y + h * 0.39, b, en ? 73.3 : 188 * 0.78);
            wardrobe(x + w - dep, y + h * 0.47, dep, en ? 51 : 112);
            dim(
              x + b,
              y + h * 0.58,
              w - b - dep,
              en ? (k ? '96 in' : '84 in') : k ? '193 cm' : '118 cm',
              col,
            );
            local(x - 22, y + h, -Math.PI / 2, () =>
              dim(0, 0, h, en ? (k ? '30 ft' : '25 ft') : k ? '405 cm' : '500 cm'),
            );
            if (en) {
              box(x + w - 55, y + h - 64, 46, 57, '#e1c499', '#76583b', 4);
              plant(x + w - 31, y + h - 34, 10);
            }
            note = en ? 'Queen 60 in    +    closet 24 in' : '床寬 152 cm　／　櫃深 60 cm';
          } else if (has('ping')) {
            const groups = k
              ? [
                  [10, 137],
                  [20, 386],
                ]
              : [
                  [1, 56],
                  [3, 205],
                  [5, 410],
                ];
            for (const [n, x] of groups) {
              const len = Math.sqrt(n) * 53,
                y = 335 - len;
              floor(x - len / 2, y, len, len);
              box(x - len / 2, y, len, len, '#0000', ink, 0, 3);
              bed(x - len / 2 + 2, y + 2, 44, 55);
              text(x, 369, n + ' 坪', 25, col);
              text(x, 400, (n / 0.3025).toFixed(2) + ' m²', 19, ink);
            }
            note = '每格放入一張 152 × 188 cm 的床';
          } else if (has('bedroom') || has('floor')) {
            section();
            const low = has('floor'),
              frame = low ? (k ? 30 : 0) : 95,
              m = low ? 77 : k ? 114 : 57,
              y = 355 - frame - m;
            if (frame) {
              for (const x of [172, 412]) wood(x, 355 - frame, 16, frame);
              wood(159, 355 - frame, 282, 13);
            }
            shade(() => box(159, y, 282, m, white, '#988772', 10));
            for (let j = 0; j < 7; j++)
              line(179 + j * 38, y + 9, 179 + j * 38, y + m - 9, '#ddd2c1', 1, [3, 5]);
            box(169, y - 24, 92, 26, '#e4d7c0', '#a38b73', 12);
            box(267, y - 9, 177, 52, '#798c72', '#4e614c', 8);
            for (let i = 0; i < 17; i++) line(280 + i * 9, y, 280 + i * 9, y + 36, '#a9b5a0', 1.4);
            local(465, 355, -Math.PI / 2, () =>
              dim(0, 0, m + frame, low ? (k ? '28 cm' : '20 cm') : k ? '55 cm' : '40 cm', col),
            );
            if (low && k) arrow(218, 347, 392, 347, green);
            note = low
              ? '床墊厚 20 cm　／　' + (k ? '床架高 8 cm' : '直接貼地')
              : '量到承托面 25 cm，另加床墊厚度';
          } else if (has('entry')) {
            floor(48, 350, 450, 48);
            line(48, 350, 498, 350, ink, 4);
            wood(207, 33, 115, 237);
            box(214, 41, 101, 202, '#d7b38a', '#a5754f');
            line(52, 270, 505, 270, col, 2, [5, 5]);
            const h = k ? 56 : 96;
            box(63, 350 - h, 339, h, k ? '#8b997d' : '#ce8d67', ink, 6);
            for (let i = 73; i < 400; i += 7) line(i, 355 - h, i, 342, '#fff7e050', 2);
            local(453, 350, -Math.PI / 2, () => dim(0, 0, 80, '1 cm', ink));
            text(220, 350 - h / 2, k ? '0.7 cm' : '1.2 cm', 24, ink);
            note = k ? '門扇通過，尚餘 3 mm' : '地墊高出 2 mm';
          } else if (has('beam')) {
            floor(23, 381, 494, 20);
            box(23, 34, 494, 16, '#9a8c76', ink);
            box(100, 50, 133, 64, '#c5b59a', ink);
            for (const x of [100, 233]) line(x, 114, x, 380, col, 2, [6, 6]);
            const u = 175 + k * 90;
            wood(u + 43, 250, 143, 14);
            wood(u + 157, 264, 12, 115);
            box(u + 104, 169, 10, 75, ink);
            line(u + 109, 240, u + 109, 250, ink, 4);
            box(u - 37, 293, 73, 12, '#8f7055', ink, 5);
            line(u - 23, 305, u - 31, 378, ink, 7);
            line(u + 23, 305, u + 31, 378, ink, 7);
            dot(u, 164, 22, '#ae7654');
            box(u - 19, 186, 40, 103, '#385c50', '', 15);
            line(u, 282, u + 57, 282, ink, 22);
            line(u + 57, 274, u + 57, 375, ink, 19);
            line(u + 47, 375, u + 84, 375, ink, 10);
            line(u, 208, u + 45, 244, '#385c50', 13);
            line(u + 42, 244, u + 86, 244, '#ae7654', 8);
            if (k) dim(175, 143, 90, '30 cm', green);
            note = '虛線為樑邊投影，坐下看頭部位置';
          } else {
            const x = 75,
              y = 39,
              w = 392,
              h = 365;
            room(x, y, w, h, 108, 82, 316, 114);
            plant(431, 79, 25);
            if (has('living')) {
              box(154, 133, 242, 195, '#dbc6a6', '#b09c7e', 4);
              for (let i = 0; i < 18; i++) line(163, 143 + i * 10, 387, 143 + i * 10, '#f5ead570', 2);
              shade(() => box(209, 294, 203, 99, '#76886d', ink, 11));
              for (let i = 0; i < 3; i++) box(224 + i * 59, 301, 56, 67, '#a6b19a', '#697765', 6);
              box(236, 183, 126, 61, timber, ink, 28);
              plant(265, 213, 15);
              wood(127, 44, 174, 40);
              clock(k ? 465 : 311, k ? 168 : 405, col);
              arrow(311, 314, k ? 439 : 311, k ? 178 : 377, col);
              note = '鐘面中心試掛高度 160–180 cm';
            } else if (has('dining')) {
              dining(k ? 325 : 201, k ? 216 : 282, k ? Math.PI / 2 : 0);
              arrow(149, 397, 149, k ? 113 : 365, col);
              wood(79, 44, 151, 52);
              plant(116, 70, 16);
              note = '先在桌邊標出 75 cm 拉椅區';
            } else if (has('wardrobe')) {
              wardrobe(76, 77, 76, 209);
              bed(152 + (k ? 78 : 58.5), 60, 197.6, 244.4);
              dim(152, 198, k ? 78 : 58.5, k ? '60 cm' : '45 cm', col);
              arrow(157, 377, 181, 267, col);
              note = '櫃深 60 cm　／　床寬 152 cm';
            } else if (has('toilet')) {
              bed(k ? 244 : 92, 55, 175, 213);
              box(108, 42, 82, 359, '#ba693329');
              for (const a of [108, 190]) line(a, 48, a, 403, clay, 1.6, [4, 4]);
              arrow(151, 376, 151, 289, col);
              if (k) arrow(151, 289, 311, 289, col);
              note = '下方為浴室門，色帶是門口視線';
            } else {
              bed(183, 53, 166, 206);
              wood(125, 57, 49, 49);
              dot(150, 81, 14, white, ink);
              wardrobe(78, 137, 53, 156);
              clock(k ? 465 : 264, k ? 162 : 402, col);
              arrow(264, 113, k ? 436 : 264, k ? 157 : 372, col);
              note = '臥室示意　／　床頭在上方';
            }
          }
          text(272, 462, note, 21, muted, 500);
          c.restore();
        }
        return canvas.toDataURL('image/png').split(',')[1];
      },
      { slug, guide },
    );
    await sharp(Buffer.from(result, 'base64'))
      .resize(1200, 675)
      .webp({ quality: 91 })
      .toFile('public/room-guides/' + slug + '.webp');
  }
} finally {
  await browser.close();
}
