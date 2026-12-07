// The inventory strip: a wooden bar along the bottom with a slot for each thing
// Wren carries. Click an item to pick it up in hand, click again to put it down.
// One file, one job.
import { W, H, ITEMS, PALETTE } from './config.js';

const STRIP_Y = 640;
const STRIP_H = 72;
const SLOT = 56;
const GAP = 12;

/** The four slot rectangles, left to right, after the PACK label. */
export function slots() {
  const list = [];
  const startX = 92;
  for (let i = 0; i < 4; i += 1) {
    list.push({ x: startX + i * (SLOT + GAP), y: STRIP_Y + 8, w: SLOT, h: SLOT });
  }
  return list;
}

/** Which slot, if any, holds the point. */
export function slotAt(state, x, y) {
  const all = slots();
  for (let i = 0; i < all.length; i += 1) {
    const s = all[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return i;
  }
  return -1;
}

/** Draw the strip and every carried item. */
export function drawInventory(ctx, state) {
  ctx.save();
  // wooden bar
  ctx.fillStyle = PALETTE.stripBg;
  ctx.fillRect(0, STRIP_Y, W, STRIP_H);
  ctx.fillStyle = PALETTE.stripEdge;
  ctx.fillRect(0, STRIP_Y, W, 3);
  // pack label
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('PACK', 24, STRIP_Y + 42);
  const all = slots();
  for (let i = 0; i < all.length; i += 1) {
    const s = all[i];
    const id = state.inventory[i] || null;
    const selected = id !== null && state.selected === id;
    ctx.fillStyle = selected ? '#3a2c14' : '#171208';
    ctx.strokeStyle = selected ? '#ffc46b' : '#6b4a2f';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.beginPath();
    ctx.rect(s.x, s.y, s.w, s.h);
    ctx.fill();
    ctx.stroke();
    if (id) drawItemIcon(ctx, id, s.x + s.w / 2, s.y + s.h / 2);
  }
  // hint line on the right
  ctx.fillStyle = 'rgba(242,234,216,0.6)';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'right';
  const hint = state.selected
    ? `${ITEMS[state.selected].name} in hand — click something to use it`
    : 'Click a thing in the world to take it. Click it in your pack to hold it.';
  ctx.fillText(hint, W - 24, STRIP_Y + 42);
  ctx.restore();
}

/** Paint one item's icon, centred on (cx, cy). */
export function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'key') {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-6, -2, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, -2);
    ctx.lineTo(14, -2);
    ctx.moveTo(10, -2);
    ctx.lineTo(10, 4);
    ctx.moveTo(14, -2);
    ctx.lineTo(14, 4);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#7a8a99';
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.lineTo(-12, -4);
    ctx.quadraticCurveTo(-12, -10, -6, -10);
    ctx.lineTo(4, -10);
    ctx.quadraticCurveTo(10, -10, 10, -4);
    ctx.lineTo(10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a6a79';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(4, -10);
    ctx.lineTo(14, -16);
    ctx.stroke();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'matches') {
    ctx.fillStyle = '#a03d2e';
    ctx.fillRect(-13, -9, 26, 18);
    ctx.fillStyle = '#e8e0cc';
    ctx.fillRect(-13, -9, 26, 5);
    ctx.fillStyle = '#f4e3b2';
    ctx.fillRect(-9, 2, 4, 10);
    ctx.fillRect(-2, 2, 4, 10);
    ctx.fillRect(5, 2, 4, 10);
    ctx.fillStyle = '#2e2a24';
    ctx.beginPath();
    ctx.arc(-7, 0, 2, 0, Math.PI * 2);
    ctx.arc(0, 0, 2, 0, Math.PI * 2);
    ctx.arc(7, 0, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The name of the item in a slot, or null. */
export function itemInSlot(state, index) {
  return state.inventory[index] || null;
}
