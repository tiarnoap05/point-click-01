// Hotspots: what the mouse can touch. Each one glows softly so it looks usable,
// shows its name on hover, and answers a click by walking Wren over first.
// One file, one job.
import { HOTSPOTS, PALETTE } from './config.js';

/** The hotspot whose circle holds (x, y), or null. */
export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

/** Draw the shimmer markers and the hover ring for every hotspot. */
export function drawHotspots(ctx, state, time) {
  for (const h of HOTSPOTS) {
    if (!isUsable(state, h.id)) continue;
    const hovered = state.hover === h.id;
    const pulse = 0.5 + 0.5 * Math.sin(time * 2.4 + h.x);
    // a small golden sparkle that says "touch me"
    ctx.save();
    ctx.globalAlpha = 0.55 + pulse * 0.4;
    ctx.fillStyle = '#ffd98a';
    const s = hovered ? 7 : 5;
    ctx.beginPath();
    ctx.moveTo(h.x, h.y - s - 14);
    ctx.lineTo(h.x + 2, h.y - 2 - 14);
    ctx.lineTo(h.x + s, h.y - 14);
    ctx.lineTo(h.x + 2, h.y + 2 - 14);
    ctx.lineTo(h.x, h.y + s - 14);
    ctx.lineTo(h.x - 2, h.y + 2 - 14);
    ctx.lineTo(h.x - s, h.y - 14);
    ctx.lineTo(h.x - 2, h.y - 2 - 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (hovered) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,217,138,0.9)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -time * 24;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // name tag above the cursor, clear of the dialogue box below
      const label = h.label;
      ctx.font = 'bold 15px Georgia, serif';
      const tw = ctx.measureText(label).width;
      const lx = Math.max(8, Math.min(state.mouse.x + 14, 1280 - tw - 28));
      const ly = state.mouse.y - 44;
      ctx.fillStyle = 'rgba(12,16,28,0.9)';
      ctx.fillRect(lx, ly, tw + 16, 26);
      ctx.strokeStyle = PALETTE.dialogueEdge;
      ctx.lineWidth = 1;
      ctx.strokeRect(lx, ly, tw + 16, 26);
      ctx.fillStyle = '#f2ead8';
      ctx.textAlign = 'left';
      ctx.fillText(label, lx + 8, ly + 18);
    }
  }
}

/** Whether a hotspot can be used in the current story state. */
function isUsable(state, id) {
  const f = state.flags;
  if (id === 'coat' && f.hasKey) return false;
  if (id === 'oil' && f.hasOil) return false;
  if (id === 'matches' && f.hasMatches) return false;
  return true;
}
