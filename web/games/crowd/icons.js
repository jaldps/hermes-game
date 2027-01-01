// 24x24 icon paths shared by the DOM HUD (inline SVG) and the overlay canvas (Path2D).
export const ICON = {
  whistle: 'M1.5 8h11l2.2-3.2h3.1V8.4a6.3 6.3 0 1 1-9.9 5.9L1.5 12.6zM14 11.6a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  shoes: 'M2 6.5l4.6 1 2.6 3.6 4.4 2 5.6 1.3a3 3 0 0 1 2.3 2.6H2zM2 18.4h19.6v2H2z',
  horn: 'M3.6 9.3H8l9.6-5v15.4L8 14.7l1.6 5.1H6.4L5 14.7H3.6a1.6 1.6 0 0 1-1.6-1.6v-2.2a1.6 1.6 0 0 1 1.6-1.6zM19.2 8.6a3.6 3.6 0 0 1 0 6.8z',
  goal: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3.4a6.6 6.6 0 1 1 0 13.2 6.6 6.6 0 0 1 0-13.2zm0 3.4a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z',
  lock: 'M7 10V7.5a5 5 0 0 1 10 0V10h1.2A1.8 1.8 0 0 1 20 11.8v7.4a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 19.2v-7.4A1.8 1.8 0 0 1 5.8 10zm2.6 0h4.8V7.5a2.4 2.4 0 0 0-4.8 0z',
  check: 'M9.2 18.6 3 12.4l2.5-2.5 3.7 3.7 9.3-9.3L21 6.8z',
};
export const svg = (name, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}"><path fill-rule="evenodd" d="${ICON[name]}"/></svg>`;
