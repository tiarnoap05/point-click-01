// The four screenshot scenes behind ?shot=cover|key|lamp|light. Each one sets the
// story to a real state a player can reach — inventory, dialogue and Wren's
// place included — so every screenshot is a frame of the true game, staged
// without playing. One file, one job.
import { say, line } from './dialogue.js';

/**
 * Put `state` into the named scene. Returns the dialogue line the scene shows.
 * Any other name is the opening scene.
 */
export function stageShot(name, state) {
  const f = state.flags;
  const set = (patch) => Object.assign(f, patch);
  state.inventory.length = 0;
  state.selected = null;
  state.wren.x = 250;
  state.wren.targetX = 250;
  state.wren.walking = false;
  state.hover = null;

  if (name === 'key') {
    set({ hasKey: true });
    state.inventory.push('key');
    state.wren.x = 170;
    state.wren.targetX = 170;
    say(state, [line('Wren', 'A brass key, still warm from the hook. The lighthouse door will know it.')]);
    return;
  }
  if (name === 'lamp') {
    set({ metGull: true, hasKey: true, doorOpen: true, hasOil: true, hasMatches: true, lampOiled: true });
    state.inventory.push('oil', 'matches');
    state.selected = 'matches';
    state.wren.x = 170;
    state.wren.targetX = 170;
    say(state, [line('Wren', 'The lamp is oiled and waiting. A spark would wake it — the matches, perhaps.')]);
    return;
  }
  if (name === 'light') {
    set({ metGull: true, hasKey: true, doorOpen: true, hasOil: true, hasMatches: true, lampOiled: true, lampLit: true, won: true });
    state.inventory.push('key', 'oil', 'matches');
    state.wren.x = 170;
    state.wren.targetX = 170;
    say(state, [
      line('Wren', 'The match flares — and the lamp catches. Gold spills across the bay.'),
      line('Gull', 'The Morrow turns away. Marrow Bay is safe tonight.'),
    ]);
    return;
  }
  // cover: mid-game, two things in the pack, the gull's warning on screen, and
  // the lighthouse door glowing under the mouse.
  set({ metGull: true, hasKey: true, hasOil: true });
  state.inventory.push('key', 'oil');
  state.selected = 'key';
  state.wren.x = 170;
  state.wren.targetX = 170;
  state.hover = 'door';
  state.mouse = { x: 640, y: 472 };
  say(state, [line('Gull', "The lamp's gone dark, Wren. The Morrow rides the tide in — and the rocks don't forgive.")]);
}
