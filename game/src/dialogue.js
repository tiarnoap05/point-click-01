// The dialogue box: a dark panel with a speaker name in brass and one line at a
// time. Clicking advances the queue. One file, one job.
import { W, PALETTE } from './config.js';

const BOX_X = 300;
const BOX_Y = 500;
const BOX_W = 840;
const BOX_H = 112;

/** A line of dialogue: who says it, and what they say. */
export function line(speaker, text) {
  return { speaker, text };
}

/** Show a queue of lines, replacing whatever is showing. */
export function say(state, lines) {
  state.dialogue.queue = lines.slice();
  state.dialogue.current = state.dialogue.queue.shift() || null;
  state.dialogue.visible = state.dialogue.current !== null;
}

/** Advance one line; returns true while a line is still showing. */
export function advance(state) {
  if (!state.dialogue.visible) return false;
  state.dialogue.current = state.dialogue.queue.shift() || null;
  state.dialogue.visible = state.dialogue.current !== null;
  return state.dialogue.visible;
}

/** Draw the dialogue box, if a line is showing. */
export function drawDialogue(ctx, state) {
  if (!state.dialogue.visible || !state.dialogue.current) return;
  const { speaker, text } = state.dialogue.current;
  ctx.save();
  // panel
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.strokeStyle = PALETTE.dialogueEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, BOX_X, BOX_Y, BOX_W, BOX_H, 10);
  ctx.fill();
  ctx.stroke();
  // speaker name
  ctx.fillStyle = PALETTE.dialogueEdge;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(speaker.toUpperCase(), BOX_X + 22, BOX_Y + 30);
  // the line, wrapped to the box
  ctx.fillStyle = '#f2ead8';
  ctx.font = '19px Georgia, serif';
  const words = text.split(' ');
  let row = '';
  let y = BOX_Y + 60;
  for (const word of words) {
    const test = row === '' ? word : `${row} ${word}`;
    if (ctx.measureText(test).width > BOX_W - 44 && row !== '') {
      ctx.fillText(row, BOX_X + 22, y);
      row = word;
      y += 26;
    } else {
      row = test;
    }
  }
  ctx.fillText(row, BOX_X + 22, y);
  // click-to-continue hint
  ctx.fillStyle = 'rgba(242,234,216,0.55)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', BOX_X + BOX_W - 16, BOX_Y + BOX_H - 12);
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
