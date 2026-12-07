// The story of Marrow Bay: what each hotspot does, in order, and what the gull
// remembers. Puzzles come from the story, not from combining everything with
// everything. One file, one job: the plot.
import { say, line } from './dialogue.js';

/** Fresh story flags for a new game. */
export function freshFlags() {
  return {
    metGull: false,
    hasKey: false,
    doorOpen: false,
    hasOil: false,
    hasMatches: false,
    lampOiled: false,
    lampLit: false,
    bellHop: 0,
    won: false,
  };
}

/**
 * Run a hotspot's action once Wren has walked to it. `state.selected` holds the
 * item in hand, if any. Returns nothing; it talks through the dialogue box.
 */
export function doHotspot(state, id, time) {
  const f = state.flags;
  const held = state.selected;
  switch (id) {
    case 'gull': {
      if (f.lampLit) {
        say(state, [
          line('Gull', "Light's back! The Morrow's turning — you did it, keeper."),
        ]);
      } else if (f.metGull) {
        say(state, [
          line('Gull', 'Caw. The tide waits for no keeper, Wren.'),
        ]);
      } else {
        f.metGull = true;
        say(state, [
          line('Gull', "The lamp's gone dark, Wren. The Morrow rides the tide in — and the rocks don't forgive."),
          line('Gull', "Your key's still on the coat hook, if the storm hasn't taken it."),
        ]);
      }
      break;
    }
    case 'bell': {
      f.bellHop = time + 1.2;
      if (f.lampLit) {
        say(state, [line('Wren', 'The bell tolls low over the water. Somewhere out there, the Morrow hears it — and turns.')]);
      } else {
        say(state, [line('Wren', 'The bell tolls low over the water. The gull hops, unimpressed.')]);
      }
      break;
    }
    case 'coat': {
      if (f.hasKey) {
        say(state, [line('Wren', 'Just the empty hook, swaying.')]);
      } else {
        f.hasKey = true;
        state.inventory.push('key');
        say(state, [line('Wren', 'A brass key, still warm from the hook. The lighthouse door will know it.')]);
      }
      break;
    }
    case 'oil': {
      if (f.hasOil) {
        say(state, [line('Wren', 'The bench is bare now, save for the match tin.')]);
      } else {
        f.hasOil = true;
        state.inventory.push('oil');
        say(state, [line('Wren', 'The oil can — heavy, and still half full. The lamp will drink gladly.')]);
      }
      break;
    }
    case 'matches': {
      if (f.hasMatches) {
        say(state, [line('Wren', 'Nothing left but sawdust and sea air.')]);
      } else {
        f.hasMatches = true;
        state.inventory.push('matches');
        say(state, [line('Wren', 'Matches, dry in their tin. One spark is all the lamp needs.')]);
      }
      break;
    }
    case 'door': {
      if (f.doorOpen) {
        say(state, [line('Wren', 'The door stands open. The lamp room waits above.')]);
      } else if (held === 'key') {
        f.doorOpen = true;
        state.selected = null;
        say(state, [line('Wren', 'The brass key turns. The door groans open on its hinges.')]);
      } else if (f.hasKey) {
        say(state, [line('Wren', 'Locked. The brass key should fit — hold it in your pack first, then try the door.')]);
      } else {
        say(state, [line('Wren', 'Locked fast. The key must be somewhere in the cottage.')]);
      }
      break;
    }
    case 'lamp': {
      if (!f.doorOpen) {
        say(state, [line('Wren', 'Too high to reach from here — the door below is shut fast.')]);
      } else if (!f.lampOiled) {
        if (held === 'oil') {
          f.lampOiled = true;
          state.selected = null;
          say(state, [line('Wren', 'You fill the lamp. It drinks the oil down, dark and ready.')]);
        } else {
          say(state, [line('Wren', 'The lamp is dry as bone. It needs oil first — the can on the workbench.')]);
        }
      } else if (!f.lampLit) {
        if (held === 'matches') {
          f.lampLit = true;
          f.won = true;
          state.selected = null;
          say(state, [
            line('Wren', 'The match flares — and the lamp catches. Gold spills across the bay.'),
            line('Gull', 'The Morrow turns away. Marrow Bay is safe tonight.'),
          ]);
        } else if (held === 'oil') {
          say(state, [line('Wren', "It's already oiled. It needs a spark now, not more oil.")]);
        } else {
          say(state, [line('Wren', 'The lamp is oiled and waiting. A spark would wake it — the matches, perhaps.')]);
        }
      } else {
        say(state, [line('Wren', 'The lamp burns steady, and the beam walks the water. Let it burn.')]);
      }
      break;
    }
    default:
      break;
  }
}

/** The win banner's lines, shown once the lamp is lit and the dialogue clears. */
export function winLines() {
  return {
    title: 'THE LIGHT IS BACK',
    body: 'The Morrow turns away from the rocks. Marrow Bay is safe tonight — because one keeper walked out into the storm and did the work.',
    hint: 'Click anywhere to keep the light burning, or press R to play again.',
  };
}
