// The painted scene of Marrow Bay at dusk: storm sky, moon, sea, rocks, cliff,
// lighthouse, cottage, fence and workbench — every brush stroke drawn in code,
// no images, no network. One file, one job: the picture.
import { W, H, SEA_Y, CLIFF_Y, PALETTE } from './config.js';

// A tiny seeded random so the painting is the same every load.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261206);
const STARS = [];
for (let i = 0; i < 90; i += 1) {
  STARS.push({ x: rand() * W, y: rand() * 240, r: rand() * 1.4 + 0.4, tw: rand() * 6 });
}
const SPECKS = [];
for (let i = 0; i < 260; i += 1) {
  SPECKS.push({ x: rand() * W, y: CLIFF_Y + rand() * (H - CLIFF_Y), r: rand() * 2 + 0.5 });
}
const GRASS = [];
for (let i = 0; i < 46; i += 1) {
  GRASS.push({ x: rand() * W, y: CLIFF_Y + 8 + rand() * 90, h: 6 + rand() * 12, lean: (rand() - 0.5) * 8 });
}

/** Draw the whole scene. `time` seconds drive the sea, smoke and lamp beam. */
export function drawScene(ctx, state, time) {
  drawSky(ctx, time);
  drawSea(ctx, time);
  drawRocks(ctx);
  drawCliff(ctx);
  drawCottage(ctx, time);
  drawFenceAndGull(ctx, state, time);
  drawWorkbench(ctx);
  drawBell(ctx);
  drawLighthouse(ctx, state, time);
  drawForeground(ctx);
  drawVignette(ctx);
}

function drawSky(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, SEA_Y + 40);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizonGlow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SEA_Y + 40);

  // stars, twinkling slowly
  for (const s of STARS) {
    const a = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.7 + s.tw));
    ctx.fillStyle = `rgba(240,236,220,${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // low moon with a halo
  const mx = 1050;
  const my = 120;
  const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 120);
  halo.addColorStop(0, 'rgba(244,227,178,0.5)');
  halo.addColorStop(1, 'rgba(244,227,178,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(mx, my, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(mx, my, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,170,130,0.7)';
  ctx.beginPath();
  ctx.arc(mx - 12, my - 8, 8, 0, Math.PI * 2);
  ctx.arc(mx + 10, my + 12, 6, 0, Math.PI * 2);
  ctx.fill();

  // storm clouds: soft dark masses drifting
  ctx.fillStyle = 'rgba(16,20,36,0.85)';
  cloud(ctx, 180 + Math.sin(time * 0.05) * 12, 90, 260, 46);
  cloud(ctx, 520 + Math.sin(time * 0.04 + 2) * 14, 60, 300, 54);
  cloud(ctx, 860, 170, 240, 40);
  cloud(ctx, 60, 200, 220, 38);
}

function cloud(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.ellipse(x - w * 0.28, y + 8, w / 3, h / 2.4, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.3, y + 6, w / 3.2, h / 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, time) {
  const g = ctx.createLinearGradient(0, SEA_Y, 0, CLIFF_Y + 30);
  g.addColorStop(0, PALETTE.seaMid);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, SEA_Y, W, CLIFF_Y + 30 - SEA_Y);
  // moon path on the water
  const mg = ctx.createLinearGradient(0, SEA_Y, 0, CLIFF_Y);
  mg.addColorStop(0, 'rgba(244,227,178,0.28)');
  mg.addColorStop(1, 'rgba(244,227,178,0)');
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.moveTo(990, SEA_Y);
  ctx.lineTo(1110, SEA_Y);
  ctx.lineTo(1160, CLIFF_Y);
  ctx.lineTo(940, CLIFF_Y);
  ctx.closePath();
  ctx.fill();
  // wave strokes, drifting with time
  ctx.strokeStyle = 'rgba(191,227,216,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row += 1) {
    const y = SEA_Y + 22 + row * 26;
    const drift = Math.sin(time * 0.8 + row * 1.7) * 14;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const yy = y + Math.sin((x + drift) * 0.02 + row) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // whitecaps near the rocks
  ctx.fillStyle = 'rgba(191,227,216,0.5)';
  for (let i = 0; i < 8; i += 1) {
    const x = 60 + i * 46 + Math.sin(time + i) * 6;
    ctx.beginPath();
    ctx.ellipse(x, CLIFF_Y - 14 + (i % 3) * 8, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRocks(ctx) {
  ctx.fillStyle = '#1a1f2c';
  ctx.beginPath();
  ctx.moveTo(0, CLIFF_Y);
  ctx.lineTo(70, CLIFF_Y - 42);
  ctx.lineTo(130, CLIFF_Y - 18);
  ctx.lineTo(190, CLIFF_Y - 52);
  ctx.lineTo(250, CLIFF_Y - 10);
  ctx.lineTo(320, CLIFF_Y);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1080, CLIFF_Y);
  ctx.lineTo(1130, CLIFF_Y - 34);
  ctx.lineTo(1190, CLIFF_Y - 12);
  ctx.lineTo(1280, CLIFF_Y - 30);
  ctx.lineTo(1280, CLIFF_Y);
  ctx.closePath();
  ctx.fill();
}

function drawCliff(ctx) {
  // the foreground cliff the keeper walks on
  const g = ctx.createLinearGradient(0, CLIFF_Y, 0, H);
  g.addColorStop(0, PALETTE.cliffTop);
  g.addColorStop(1, PALETTE.cliff);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, CLIFF_Y + 18);
  ctx.quadraticCurveTo(320, CLIFF_Y - 6, 640, CLIFF_Y + 8);
  ctx.quadraticCurveTo(960, CLIFF_Y + 20, 1280, CLIFF_Y + 4);
  ctx.lineTo(1280, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  // grass tufts
  ctx.strokeStyle = PALETTE.grass;
  ctx.lineWidth = 2;
  for (const tuft of GRASS) {
    ctx.beginPath();
    ctx.moveTo(tuft.x, tuft.y);
    ctx.lineTo(tuft.x + tuft.lean, tuft.y - tuft.h);
    ctx.moveTo(tuft.x + 4, tuft.y);
    ctx.lineTo(tuft.x + 4 + tuft.lean * 0.6, tuft.y - tuft.h * 0.8);
    ctx.stroke();
  }
  // path stones to the lighthouse door
  ctx.fillStyle = 'rgba(200,190,170,0.35)';
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.ellipse(560 + i * 34, 640 + (i % 2) * 8, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // painted grain
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (const s of SPECKS) {
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCottage(ctx, time) {
  const x = 70;
  const y = 400;
  // walls
  ctx.fillStyle = PALETTE.cottageWall;
  ctx.fillRect(x, y, 190, 140);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(x, y + 120, 190, 20);
  // roof
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 4);
  ctx.lineTo(x + 95, y - 62);
  ctx.lineTo(x + 204, y + 4);
  ctx.closePath();
  ctx.fill();
  // chimney + drifting smoke
  ctx.fillStyle = '#4a4038';
  ctx.fillRect(x + 150, y - 52, 22, 56);
  ctx.fillStyle = 'rgba(220,220,220,0.35)';
  for (let i = 0; i < 3; i += 1) {
    const t = ((time * 0.25 + i / 3) % 1);
    ctx.beginPath();
    ctx.arc(x + 161 + Math.sin(t * 5) * 10, y - 60 - t * 46, 6 + t * 10, 0, Math.PI * 2);
    ctx.fill();
  }
  // warm window
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(x + 24, y + 44, 44, 48);
  ctx.fillStyle = PALETTE.windowWarm;
  ctx.fillRect(x + 28, y + 48, 36, 40);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(x + 44, y + 48, 4, 40);
  ctx.fillRect(x + 28, y + 66, 36, 4);
  // door
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(x + 118, y + 56, 48, 84);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(x + 158, y + 98, 4, 0, Math.PI * 2);
  ctx.fill();
  // coat hook on the porch wall, with the keeper's spare coat
  ctx.fillStyle = '#2e2a24';
  ctx.fillRect(300, 408, 6, 16);
  ctx.fillStyle = '#5a4a6a';
  ctx.beginPath();
  ctx.moveTo(296, 424);
  ctx.lineTo(316, 424);
  ctx.lineTo(312, 470);
  ctx.lineTo(300, 470);
  ctx.closePath();
  ctx.fill();
}

function drawFenceAndGull(ctx, state, time) {
  // fence posts and rails along the right cliff
  ctx.fillStyle = PALETTE.woodDark;
  for (const px of [930, 1000, 1070, 1140, 1210]) {
    ctx.fillRect(px - 4, 470, 8, 76);
  }
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(920, 486, 300, 7);
  ctx.fillRect(920, 516, 300, 7);
  // the gull on the middle post, hopping when the bell rings
  const hop = state.flags.bellHop > time ? Math.abs(Math.sin(time * 10)) * 8 : 0;
  const gx = 1000;
  const gy = 466 - hop;
  ctx.fillStyle = PALETTE.gullWhite;
  ctx.beginPath();
  ctx.ellipse(gx, gy, 16, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(gx + 13, gy - 9, 7, 0, Math.PI * 2);
  ctx.fill();
  // beak + eye
  ctx.fillStyle = '#e08a4c';
  ctx.beginPath();
  ctx.moveTo(gx + 19, gy - 10);
  ctx.lineTo(gx + 27, gy - 7);
  ctx.lineTo(gx + 19, gy - 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(gx + 15, gy - 11, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // wing
  ctx.fillStyle = '#c9ccd2';
  ctx.beginPath();
  ctx.ellipse(gx - 2, gy + 2, 11, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // tail
  ctx.fillStyle = '#c9ccd2';
  ctx.beginPath();
  ctx.moveTo(gx - 14, gy + 2);
  ctx.lineTo(gx - 26, gy + 8);
  ctx.lineTo(gx - 13, gy + 8);
  ctx.closePath();
  ctx.fill();
}

function drawWorkbench(ctx) {
  // a workbench beside the cottage, holding the oil can and the match tin
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(348, 500, 8, 46);
  ctx.fillRect(448, 500, 8, 46);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(338, 492, 130, 10);
  // oil can
  ctx.fillStyle = '#7a8a99';
  ctx.beginPath();
  ctx.moveTo(366, 492);
  ctx.lineTo(366, 470);
  ctx.quadraticCurveTo(366, 462, 374, 462);
  ctx.lineTo(390, 462);
  ctx.quadraticCurveTo(398, 462, 398, 470);
  ctx.lineTo(398, 492);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a6a79';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(390, 462);
  ctx.lineTo(402, 454);
  ctx.stroke();
  // match tin
  ctx.fillStyle = '#a03d2e';
  ctx.fillRect(420, 476, 26, 16);
  ctx.fillStyle = '#e8e0cc';
  ctx.fillRect(420, 476, 26, 5);
}

function drawBell(ctx) {
  // the warning bell on its post by the cottage
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(126, 330, 10, 130);
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath();
  ctx.moveTo(108, 330);
  ctx.lineTo(154, 330);
  ctx.lineTo(146, 312);
  ctx.lineTo(116, 312);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(118, 348);
  ctx.quadraticCurveTo(131, 322, 144, 348);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a2e';
  ctx.beginPath();
  ctx.arc(131, 350, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawLighthouse(ctx, state, time) {
  const cx = 640;
  const baseY = 560;
  const topY = 118;
  const towerW = 92;
  // tower: alternating bands, dusk-muted
  const bands = 5;
  const bandH = (baseY - topY) / bands;
  for (let i = 0; i < bands; i += 1) {
    const y = topY + i * bandH;
    const wTop = towerW - (i * 6);
    const wBot = towerW - ((i + 1) * 6);
    ctx.fillStyle = i % 2 === 0 ? PALETTE.towerWhite : PALETTE.towerRed;
    ctx.beginPath();
    ctx.moveTo(cx - wTop / 2, y);
    ctx.lineTo(cx + wTop / 2, y);
    ctx.lineTo(cx + wBot / 2, y + bandH);
    ctx.lineTo(cx - wBot / 2, y + bandH);
    ctx.closePath();
    ctx.fill();
  }
  // shadow side
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.moveTo(cx + 8, topY);
  ctx.lineTo(cx + towerW / 2, topY);
  ctx.lineTo(cx + (towerW - bands * 6) / 2, baseY);
  ctx.lineTo(cx + 8, baseY);
  ctx.closePath();
  ctx.fill();
  // gallery + lamp room
  ctx.fillStyle = PALETTE.towerDark;
  ctx.fillRect(cx - 56, topY - 26, 112, 12);
  ctx.fillRect(cx - 44, topY - 78, 88, 52);
  ctx.fillStyle = state.flags.lampLit ? '#ffe9a8' : '#2a3438';
  ctx.fillRect(cx - 38, topY - 72, 76, 40);
  ctx.fillStyle = PALETTE.towerDark;
  ctx.fillRect(cx - 38, topY - 72, 76, 6);
  ctx.fillRect(cx - 38, topY - 38, 76, 6);
  // lamp room roof
  ctx.fillStyle = '#a03d2e';
  ctx.beginPath();
  ctx.moveTo(cx - 50, topY - 78);
  ctx.lineTo(cx, topY - 104);
  ctx.lineTo(cx + 50, topY - 78);
  ctx.closePath();
  ctx.fill();
  // the beam, once the lamp is lit: a slow sweeping cone of gold
  if (state.flags.lampLit) {
    const ang = Math.sin(time * 0.5) * 0.5 - 0.15;
    const bx = cx + Math.cos(ang) * 0;
    const by = topY - 52;
    const beam = ctx.createLinearGradient(bx, by, bx + Math.cos(ang) * 700, by + Math.sin(ang) * 260);
    beam.addColorStop(0, 'rgba(255,220,130,0.55)');
    beam.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(ang - 0.09) * 700, by + Math.sin(ang - 0.09) * 700);
    ctx.lineTo(bx + Math.cos(ang + 0.09) * 700, by + Math.sin(ang + 0.09) * 700);
    ctx.closePath();
    ctx.fill();
    // halo around the lamp
    const halo = ctx.createRadialGradient(cx, by, 4, cx, by, 110);
    halo.addColorStop(0, 'rgba(255,220,130,0.8)');
    halo.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, by, 110, 0, Math.PI * 2);
    ctx.fill();
  }
  // the door, shut or open
  if (state.flags.doorOpen) {
    ctx.fillStyle = '#120e08';
    ctx.fillRect(cx - 24, baseY - 74, 48, 74);
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(cx - 24, baseY - 74, 8, 74);
    ctx.fillStyle = 'rgba(255,196,107,0.25)';
    ctx.fillRect(cx - 16, baseY - 74, 32, 74);
  } else {
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(cx - 24, baseY - 74, 48, 74);
    ctx.strokeStyle = '#2e2114';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 24, baseY - 74, 48, 74);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(cx + 14, baseY - 38, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // stone base
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(cx - 58, baseY - 6, 116, 10);
}

function drawForeground(ctx) {
  // a few dark grasses in front, for depth
  ctx.strokeStyle = '#1a2030';
  ctx.lineWidth = 3;
  for (const x of [40, 90, 1210, 1180, 700, 730]) {
    ctx.beginPath();
    ctx.moveTo(x, 720);
    ctx.lineTo(x - 6, 688);
    ctx.moveTo(x + 8, 720);
    ctx.lineTo(x + 12, 694);
    ctx.stroke();
  }
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}
