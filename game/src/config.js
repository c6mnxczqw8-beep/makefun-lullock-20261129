// Lullock: Moon Dial — shared constants: the stage, the ring of moon tiles, and the slow
// numbers the whole session is paced by. Nothing here is fast: a quarter turn takes most of
// a second, a breath takes ten, and the light falls across the whole puzzle, not in steps.
export const FIELD = { width: 1280, height: 720 };
/** Fixed step, seconds: the world only ever advances by this much at a time. */
export const STEP = 1 / 60;
/** The moon tiles on the ring. */
export const TILE_COUNT = 12;
/** Where the ring sits and how wide it is. */
export const RING = { cx: 640, cy: 372, radius: 218, tileRadius: 47 };
/** Seconds one quarter turn of a tile takes, eased at both ends. */
export const TURN_SECONDS = 0.7;
/** Brightness at the start of the session and at its dimmest, before the breathing cue. */
export const LIGHT_START = 1.0;
export const LIGHT_END = 0.34;
/** The breathing cue: seconds to breathe in, to hold, and to breathe out, and how many breaths. */
export const BREATH = { inhale: 4.5, hold: 1.5, exhale: 4.5, count: 3 };
