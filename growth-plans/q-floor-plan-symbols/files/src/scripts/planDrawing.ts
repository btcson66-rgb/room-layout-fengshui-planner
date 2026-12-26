/** 平面圖符號與示範平面圖共用的 SVG 線條。黑線是圖，陶土色是提醒。 */
export const INK = '#202d29';
export const PAPER = '#ffffff';
export const CLAY = '#98532c';
export const PLAN_FONT = "'Microsoft JhengHei','PingFang TC','Noto Sans TC',sans-serif";

export interface Pen {
  fill?: string;
  stroke?: string;
  width?: number;
  dash?: string;
  radius?: number;
  opacity?: number;
}

const pen = ({ fill = 'none', stroke = INK, width = 1.6, dash, opacity }: Pen): string =>
  `fill="${fill}" stroke="${stroke}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ''}${opacity ? ` opacity="${opacity}"` : ''}`;

export const rect = (x: number, y: number, w: number, h: number, options: Pen = {}): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}"${options.radius ? ` rx="${options.radius}"` : ''} ${pen({ fill: PAPER, ...options })}/>`;
export const wall = (x: number, y: number, w: number, h: number): string => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${INK}"/>`;
export const circle = (x: number, y: number, r: number, options: Pen = {}): string => `<circle cx="${x}" cy="${y}" r="${r}" ${pen({ fill: PAPER, ...options })}/>`;
export const ellipse = (x: number, y: number, rx: number, ry: number, options: Pen = {}): string =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${pen({ fill: PAPER, ...options })}/>`;
export const dot = (x: number, y: number, r: number, fill = INK): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
export const path = (d: string, options: Pen = {}): string => `<path d="${d}" ${pen(options)}/>`;
export const line = (x1: number, y1: number, x2: number, y2: number, options: Pen = {}): string => path(`M${x1} ${y1}L${x2} ${y2}`, options);

export interface TextOptions {
  fill?: string;
  weight?: number;
  anchor?: 'start' | 'middle' | 'end';
}
export const text = (x: number, y: number, size: number, value: string, { fill = INK, weight = 400, anchor = 'middle' }: TextOptions = {}): string =>
  `<text x="${x}" y="${y}" font-family="${PLAN_FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${value}</text>`;
