// The Last Light of Marrow Bay — bootstrap, game loop and input. Wren walks to
// whatever you click, then the story answers. One file, one job: the running.
import { W, H, GROUND_Y } from './config.js';
import { drawScene } from './paint.js';
import { drawKeeper } from './keeper.js';
import { hotspotAt, drawHotspots } from './hotspots.js';
import { drawDialogue, advance } from './dialogue.js';
import { drawInventory, slotAt, itemInSlot } from './inventory.js';
import { freshFlags, doHotspot, winLines } from './story.js';
import { clickSound, pickupSound, bellSound, winSound } from './sound.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  time: 0,
  wren: { x: 250, targetX: 250, walking: false, dir: 1, phase: 0 },
  flags: freshFlags(),
  inventory: [],
  selected: null,
  dialogue: { queue: [], current: null, visible: false },
  hover: null,
  mouse: { x: 0, y: 0 },
  pending: null, // hotspot id Wren is walking to
  won: false,
  winAt: 0,
};

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, state);
  // staged frames settle, then tell the screenshot tool the frame is ready
  setTimeout(() => { window.__shotReady = true; }, 600);
} else {
  window.__shotReady = true;
}
// A handle for play-testing in the browser (read the story flags, the pack,
// the dialogue); the game never writes to it.
window.__game = state;

/** Start a fresh game, keeping the canvas where it is. */
function reset() {
  state.flags = freshFlags();
  state.inventory.length = 0;
  state.selected = null;
  state.dialogue.queue = [];
  state.dialogue.current = null;
  state.dialogue.visible = false;
  state.pending = null;
  state.won = false;
  state.wren.x = 250;
  state.wren.targetX = 250;
  state.wren.walking = false;
}

function toCanvas(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('mousemove', (ev) => {
  const p = toCanvas(ev);
  state.mouse = p;
  state.hover = hotspotAt(p.x, p.y)?.id ?? null;
  canvas.style.cursor = state.hover ? 'pointer' : 'default';
});

canvas.addEventListener('click', (ev) => {
  const p = toCanvas(ev);
  // a line of dialogue is showing: the click turns the page
  if (state.dialogue.visible) {
    advance(state);
    return;
  }
  // the win banner is up: any click keeps the light, R restarts
  if (state.flags.won && state.dialogue.queue.length === 0 && !state.dialogue.visible) {
    return;
  }
  // inventory strip: pick an item up or put it down
  if (p.y >= 640) {
    const slot = slotAt(state, p.x, p.y);
    if (slot >= 0) {
      const id = itemInSlot(state, slot);
      if (id) {
        state.selected = state.selected === id ? null : id;
        clickSound();
      }
    }
    return;
  }
  // a hotspot: walk there first, then the story answers
  const hot = hotspotAt(p.x, p.y);
  if (hot) {
    const before = state.inventory.length;
    state.pending = hot.id;
    state.wren.targetX = Math.max(60, Math.min(W - 60, hot.x - 70 * (hot.x > state.wren.x ? 1 : -1)));
    state.wren.walking = true;
    clickSound();
    if (state.inventory.length > before) pickupSound();
    return;
  }
  // bare ground: just walk there
  state.pending = null;
  state.wren.targetX = Math.max(60, Math.min(W - 60, p.x));
  state.wren.walking = true;
  clickSound();
});

window.addEventListener('keydown', (ev) => {
  if (ev.key === 'r' || ev.key === 'R') reset();
  if (ev.key === 'Escape') state.selected = null;
});

let last = performance.now();
let winSoundPlayed = false;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;

  // walk Wren toward the target, then answer the pending hotspot
  const w = state.wren;
  if (w.walking) {
    const dx = w.targetX - w.x;
    const step = 260 * dt;
    if (Math.abs(dx) <= step) {
      w.x = w.targetX;
      w.walking = false;
      if (state.pending) {
        const id = state.pending;
        state.pending = null;
        const before = state.inventory.length;
        doHotspot(state, id, state.time);
        if (state.inventory.length > before) pickupSound();
        if (id === 'bell') bellSound();
        if (state.flags.won && !winSoundPlayed) {
          winSoundPlayed = true;
          winSound();
        }
      }
    } else {
      w.dir = dx > 0 ? 1 : -1;
      w.x += Math.sign(dx) * step;
      w.phase += dt * 11;
    }
  }

  // draw: scene, hotspots, keeper, dialogue, inventory, win banner
  drawScene(ctx, state, state.time);
  drawHotspots(ctx, state, state.time);
  drawKeeper(ctx, w.x, w.dir, w.walking ? w.phase : 0, state.time);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  if (state.flags.won && !state.dialogue.visible) {
    drawWin(ctx);
  }
  requestAnimationFrame(frame);
}

function drawWin(ctx) {
  const win = winLines();
  ctx.save();
  ctx.fillStyle = 'rgba(10,14,24,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(win.title, W / 2, 300);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '22px Georgia, serif';
  const words = win.body.split(' ');
  let row = '';
  let y = 350;
  for (const word of words) {
    const test = row === '' ? word : `${row} ${word}`;
    if (ctx.measureText(test).width > 820 && row !== '') {
      ctx.fillText(row, W / 2, y);
      row = word;
      y += 30;
    } else {
      row = test;
    }
  }
  ctx.fillText(row, W / 2, y);
  ctx.fillStyle = 'rgba(242,234,216,0.65)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(win.hint, W / 2, y + 48);
  ctx.restore();
}

requestAnimationFrame(frame);
