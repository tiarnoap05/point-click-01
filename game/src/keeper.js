// Wren, the lighthouse keeper: a small figure in a yellow oilskin coat, drawn
// as a readable silhouette with a swinging lantern. One file, one job.
import { GROUND_Y } from './config.js';

const COAT = '#e8b93b';
const COAT_DARK = '#b98a22';
const DARK = '#2e2a24';
const SKIN = '#e8b98a';
const LANTERN = '#ffc46b';

/** Draw Wren standing at `x`, facing `dir` (1 right, -1 left), mid-stride `phase`. */
export function drawKeeper(ctx, x, dir, phase, time) {
  const feet = GROUND_Y;
  const bob = Math.abs(Math.sin(phase)) * 3;
  const hipY = feet - 34 + bob * 0.4;
  const swing = Math.sin(phase) * 7;
  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(dir, 1);

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, feet + 2, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs: two dark boots stepping
  ctx.fillStyle = DARK;
  const legA = Math.sin(phase) * 6;
  ctx.fillRect(-7 + legA * 0.4, hipY + 12, 7, 22 - Math.abs(legA) * 0.5);
  ctx.fillRect(1 - legA * 0.4, hipY + 12, 7, 22 - Math.abs(legA) * 0.5);
  // boot feet
  ctx.fillRect(-8 + legA * 0.6, feet - 4, 10, 5);
  ctx.fillRect(0 - legA * 0.6, feet - 4, 10, 5);

  // oilskin coat: a bell shape, brighter at the hem
  ctx.fillStyle = COAT;
  ctx.beginPath();
  ctx.moveTo(-13, hipY + 14);
  ctx.quadraticCurveTo(-16, hipY - 8, -8, hipY - 16);
  ctx.lineTo(8, hipY - 16);
  ctx.quadraticCurveTo(16, hipY - 8, 13, hipY + 14);
  ctx.quadraticCurveTo(0, hipY + 18, -13, hipY + 14);
  ctx.fill();
  // coat shading + belt
  ctx.fillStyle = COAT_DARK;
  ctx.fillRect(-13, hipY + 2, 26, 3);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(-13, hipY + 8, 26, 6);

  // arm holding the lantern out in front
  ctx.strokeStyle = COAT;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, hipY - 10);
  ctx.lineTo(16 + swing * 0.3, hipY + 2);
  ctx.stroke();

  // lantern: brass cage with a warm glow
  const lx = 18 + swing * 0.3;
  const ly = hipY + 8;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26 + Math.sin(time * 3) * 3);
  glow.addColorStop(0, 'rgba(255,196,107,0.85)');
  glow.addColorStop(1, 'rgba(255,196,107,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, ly, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6a2e';
  ctx.fillRect(lx - 5, ly - 9, 10, 16);
  ctx.fillStyle = LANTERN;
  ctx.fillRect(lx - 3, ly - 6, 6, 10);

  // head: hood up, face in shadow, a pale cheek
  ctx.fillStyle = COAT;
  ctx.beginPath();
  ctx.arc(0, hipY - 24, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.arc(4, hipY - 23, 7, -Math.PI * 0.4, Math.PI * 0.5);
  ctx.fill();
  // hood brim
  ctx.fillStyle = COAT_DARK;
  ctx.beginPath();
  ctx.arc(0, hipY - 26, 11, Math.PI, Math.PI * 1.9);
  ctx.fill();

  ctx.restore();
}
