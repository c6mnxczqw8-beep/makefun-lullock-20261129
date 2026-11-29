// The screenshot scenes behind ?shot=start|play|end. Each stages the session at one of its
// own moments with the world's real state, so the frames are what the session truly looks
// like as it goes: the bright opening under the title, the night well fallen with eight of
// twelve moons home and one caught mid-turn, and the closing breathing cue at its dimmest.
import { BREATH } from './config.js';
import { PHASE_BREATHING, PHASE_PUZZLE } from './world.js';
import { SCREEN_SESSION, SCREEN_TITLE } from './render.js';

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it.
 */
export function stageShot(name, world) {
  const state = world.state;
  if (name === 'play') {
    state.phase = PHASE_PUZZLE;
    world.settleFirst(8);
    // The ninth moon, caught halfway through one of its slow quarter turns.
    state.selected = 9;
    const tile = state.tiles[9];
    tile.animFrom = tile.turns;
    tile.animTo = tile.turns + 1;
    tile.animT = 0.5;
    return { screen: SCREEN_SESSION };
  }
  if (name === 'end') {
    world.settleFirst(12);
    state.phase = PHASE_BREATHING;
    state.breathT = BREATH.inhale * 0.55; // mid-breath, the circle still swelling
    return { screen: SCREEN_SESSION };
  }
  return { screen: SCREEN_TITLE };
}
