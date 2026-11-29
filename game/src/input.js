// Lullock: Moon Dial — input: unhurried by design. A click on a tile selects it and turns it
// one slow quarter turn clockwise; the arrow keys (or A and D) turn the selected tile, and
// Tab or the up/down arrows move the selection around the ring. Enter, Space or a click
// begins the session on the title and rest screens. Intents are one step's worth: takeIntent
// returns what happened since the last step and clears it.
import { RING } from './config.js';

/** Field coordinates of a pointer event (the renderer scales the stage to the window). */
function toField(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

export function createInput(canvas, world) {
  let pending = { begin: false, rotate: 0, select: null, moveSelection: 0 };

  canvas.addEventListener('pointerdown', (event) => {
    const p = toField(canvas, event);
    pending.begin = true;
    for (let i = 0; i < 12; i += 1) {
      const c = world.tileCentre(i);
      if (Math.hypot(p.x - c.x, p.y - c.y) <= RING.tileRadius + 8) {
        pending.select = i;
        pending.rotate = 1;
        break;
      }
    }
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Enter' || event.code === 'Space') {
      pending.begin = true;
      event.preventDefault();
    }
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') pending.rotate = -1;
    if (event.code === 'ArrowRight' || event.code === 'KeyD') pending.rotate = 1;
    if (event.code === 'ArrowUp' || event.code === 'ArrowDown') {
      pending.moveSelection = event.code === 'ArrowDown' ? 1 : -1;
      event.preventDefault();
    }
  });

  return {
    takeIntent() {
      const taken = pending;
      pending = { begin: false, rotate: 0, select: null, moveSelection: 0 };
      return taken;
    },
  };
}
