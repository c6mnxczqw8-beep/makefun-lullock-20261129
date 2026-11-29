// Lullock: Moon Dial — the session world: twelve moon tiles on a ring, each holding a
// crescent turned by quarter turns. The player turns one tile at a time; a tile whose
// crescent faces the moon at the ring's centre is settled. The light is a pure function of
// how many tiles have settled, so it falls smoothly and never jumps, and when the last tile
// settles the session drifts into its breathing cue and then to rest. There is no way to
// lose, nothing counts down, and nothing is scored.
import { BREATH, LIGHT_END, LIGHT_START, RING, TILE_COUNT, TURN_SECONDS } from './config.js';

/** Phases the session can be in. */
export const PHASE_TITLE = 'title';
export const PHASE_PUZZLE = 'puzzle';
export const PHASE_BREATHING = 'breathing';
export const PHASE_REST = 'rest';

/** One tile: its quarter turns from settled (0-3), and any turn still animating. */
function makeTile(turns) {
  return { turns, animFrom: turns, animTo: turns, animT: 1 };
}

/** The angle a tile is drawn at just now, eased through any turn in flight. */
export function tileAngle(tile) {
  if (tile.animT >= 1) return tile.animTo * (Math.PI / 2);
  const t = tile.animT;
  const eased = t * t * (3 - 2 * t);
  return (tile.animFrom + (tile.animTo - tile.animFrom) * eased) * (Math.PI / 2);
}

export function createWorld(random) {
  const state = {
    tiles: [],
    selected: 0,
    phase: PHASE_TITLE,
    phaseT: 0,
    breathT: 0,
    settledCount: 0,
    justSettled: -1, // tile index that settled on the last step, for the soft chime
  };

  function scramble() {
    state.tiles = [];
    for (let i = 0; i < TILE_COUNT; i += 1) {
      // Every tile starts turned away from settled, by one to three quarter turns.
      state.tiles.push(makeTile(1 + Math.floor(random() * 3)));
    }
    state.selected = 0;
    state.settledCount = 0;
  }

  /** Brightness 0..1: falls as tiles settle, and a little further through the cue. */
  function brightness() {
    const done = state.settledCount / TILE_COUNT;
    let light = LIGHT_START + (LIGHT_END - LIGHT_START) * done;
    if (state.phase === PHASE_BREATHING || state.phase === PHASE_REST) light *= 0.82;
    return light;
  }

  /** Which part of the breath the cue is in, and how far through it, for the renderer. */
  function breath() {
    const cycle = BREATH.inhale + BREATH.hold + BREATH.exhale;
    const t = state.breathT % cycle;
    if (t < BREATH.inhale) return { label: 'breathe in', t: t / BREATH.inhale, size: t / BREATH.inhale };
    if (t < BREATH.inhale + BREATH.hold) return { label: 'and hold', t: 1, size: 1 };
    const out = (t - BREATH.inhale - BREATH.hold) / BREATH.exhale;
    return { label: 'breathe out', t: out, size: 1 - out };
  }

  function step(dt, intent) {
    state.justSettled = -1;
    state.phaseT += dt;
    if (state.phase === PHASE_TITLE) {
      if (intent.begin) {
        state.phase = PHASE_PUZZLE;
        state.phaseT = 0;
      }
      return;
    }
    if (state.phase === PHASE_BREATHING) {
      state.breathT += dt;
      const total = (BREATH.inhale + BREATH.hold + BREATH.exhale) * BREATH.count;
      if (state.breathT >= total) {
        state.phase = PHASE_REST;
        state.phaseT = 0;
      }
      return;
    }
    if (state.phase === PHASE_REST) {
      if (intent.begin) {
        scramble();
        state.phase = PHASE_PUZZLE;
        state.phaseT = 0;
      }
      return;
    }
    // The puzzle itself.
    if (intent.select !== null && intent.select !== undefined) state.selected = intent.select;
    if (intent.moveSelection) {
      state.selected = (state.selected + intent.moveSelection + TILE_COUNT) % TILE_COUNT;
    }
    const tile = state.tiles[state.selected];
    if (intent.rotate && tile.animT >= 1) {
      tile.animFrom = tile.turns;
      tile.turns = (tile.turns + intent.rotate + 4) % 4;
      tile.animTo = tile.animFrom + intent.rotate;
      tile.animT = 0;
    }
    for (let i = 0; i < TILE_COUNT; i += 1) {
      const t = state.tiles[i];
      if (t.animT < 1) {
        t.animT = Math.min(1, t.animT + dt / TURN_SECONDS);
        if (t.animT >= 1) {
          t.animFrom = t.turns;
          t.animTo = t.turns;
          if (t.turns === 0 && i === state.selected) state.justSettled = i;
        }
      }
    }
    state.settledCount = state.tiles.filter((t) => t.turns === 0 && t.animT >= 1).length;
    if (state.settledCount === TILE_COUNT) {
      state.phase = PHASE_BREATHING;
      state.phaseT = 0;
      state.breathT = 0;
    }
  }

  scramble();
  return {
    state,
    random,
    brightness,
    breath,
    step,
    /** Tile centres on the ring, in index order; where input hit-tests and render draws. */
    tileCentre(i) {
      const a = (i / TILE_COUNT) * Math.PI * 2 - Math.PI / 2;
      return { x: RING.cx + Math.cos(a) * RING.radius, y: RING.cy + Math.sin(a) * RING.radius };
    },
    /** Stage helper for the screenshot scenes: settle the first n tiles. */
    settleFirst(n) {
      for (let i = 0; i < n && i < TILE_COUNT; i += 1) {
        state.tiles[i] = makeTile(0);
      }
      state.settledCount = state.tiles.filter((t) => t.turns === 0).length;
    },
  };
}
