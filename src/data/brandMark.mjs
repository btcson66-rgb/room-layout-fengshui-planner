/**
 * RoomFeng mark: a room from above with a bed and a door swinging inwards.
 *
 * One drawing for the site header, favicons and share image, on a 64-unit grid.
 * Edges sit on even numbers so the 32 px favicon stays sharp.
 */
export const BRAND = { green: '#285347', cream: '#f8f5ec', clay: '#d08a4e' };

export const brandMarkShapes = [
  `<path d="M46 52V34A18 18 0 0 0 28 52Z" fill="${BRAND.clay}"/>`,
  `<path d="M28 52V46H18V18H46V52H52V14A2 2 0 0 0 50 12H14A2 2 0 0 0 12 14V50A2 2 0 0 0 14 52Z" fill="${BRAND.cream}"/>`,
  `<rect x="22" y="22" width="10" height="14" rx="1.5" fill="${BRAND.cream}"/>`,
].join('');

/** Tile and drawing. Radius 0 is for icons that the phone rounds by itself. */
export const brandMark = (radius = 14) => `<rect width="64" height="64" rx="${radius}" fill="${BRAND.green}"/>${brandMarkShapes}`;
