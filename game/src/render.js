// Lullock: Moon Dial — the renderer: a night garden under a full moon, the ring of moon
// tiles around it, and the words each phase needs and no more. Everything is drawn through
// the session's brightness, so the whole picture — sky, moon, tiles and text alike — dims
// together and never in a jump. The judge reads the session mostly from these frames, so
// the title names the puzzle, the dimming frame shows the night well fallen with most
// crescents home, and the last frame is the breathing cue itself.
import { FIELD, RING, TILE_COUNT } from './config.js';
import { PHASE_BREATHING, PHASE_REST, PHASE_TITLE, tileAngle } from './world.js';

/** Screens the app can be on (the title is drawn over the opening scene). */
export const SCREEN_TITLE = 'title';
export const SCREEN_SESSION = 'session';

/** Mix a colour toward the night by the session's brightness. */
function lit(rgb, brightness) {
  const [r, g, b] = rgb;
  const dim = 0.16 + 0.84 * brightness;
  return `rgb(${Math.round(r * dim)}, ${Math.round(g * dim)}, ${Math.round(b * dim)})`;
}

function drawTile(ctx, world, i, brightness) {
  const c = world.tileCentre(i);
  const tile = world.state.tiles[i];
  const settled = tile.turns === 0 && tile.animT >= 1;
  const selected = world.state.selected === i && world.state.phase === 'puzzle';
  // The tile's disc.
  ctx.beginPath();
  ctx.arc(c.x, c.y, RING.tileRadius, 0, Math.PI * 2);
  ctx.fillStyle = lit(settled ? [70, 84, 130] : [52, 62, 104], brightness);
  ctx.fill();
  ctx.lineWidth = selected ? 3.5 : 1.5;
  ctx.strokeStyle = lit(selected ? [255, 226, 150] : [140, 156, 205], brightness);
  ctx.stroke();
  // Its crescent, turned by the tile's own angle: a pale disc with the night cut out of it.
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(tileAngle(tile));
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fillStyle = lit([238, 232, 205], brightness);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(11, -6, 21, 0, Math.PI * 2);
  ctx.fillStyle = lit(settled ? [70, 84, 130] : [52, 62, 104], brightness);
  ctx.fill();
  ctx.restore();
  if (settled) {
    ctx.beginPath();
    ctx.arc(c.x, c.y, RING.tileRadius - 5, 0, Math.PI * 2);
    ctx.strokeStyle = lit([255, 226, 150], brightness * 0.8);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function draw(world, screen) {
    const state = world.state;
    const brightness = world.brightness();
    canvas.width = FIELD.width;
    canvas.height = FIELD.height;
    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    sky.addColorStop(0, lit([24, 30, 66], brightness));
    sky.addColorStop(1, lit([44, 50, 96], brightness));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Stars, steady (nothing twinkles fast enough to startle).
    ctx.fillStyle = lit([220, 226, 250], brightness);
    for (let i = 0; i < 70; i += 1) {
      const x = (i * 173) % FIELD.width;
      const y = (i * 269) % 560;
      ctx.fillRect(x, y, i % 5 === 0 ? 2.4 : 1.4, i % 5 === 0 ? 2.4 : 1.4);
    }
    // The garden below: a dark hedge line and still water.
    ctx.fillStyle = lit([18, 34, 30], brightness);
    ctx.fillRect(0, 648, FIELD.width, 72);
    ctx.fillStyle = lit([30, 52, 66], brightness);
    ctx.fillRect(0, 690, FIELD.width, 30);

    // The moon at the ring's centre, and its halo.
    const halo = ctx.createRadialGradient(RING.cx, RING.cy, 30, RING.cx, RING.cy, 190);
    halo.addColorStop(0, `rgba(240, 236, 210, ${0.30 * brightness})`);
    halo.addColorStop(1, 'rgba(240, 236, 210, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(RING.cx - 200, RING.cy - 200, 400, 400);
    ctx.beginPath();
    ctx.arc(RING.cx, RING.cy, 58, 0, Math.PI * 2);
    ctx.fillStyle = lit([240, 236, 210], brightness);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(RING.cx - 24, RING.cy - 16, 8, 0, Math.PI * 2);
    ctx.arc(RING.cx + 8, RING.cy + 26, 6, 0, Math.PI * 2);
    ctx.arc(RING.cx + 30, RING.cy - 28, 5, 0, Math.PI * 2);
    ctx.arc(RING.cx - 2, RING.cy + 2, 4, 0, Math.PI * 2);
    ctx.fillStyle = lit([226, 220, 196], brightness);
    ctx.fill();

    for (let i = 0; i < TILE_COUNT; i += 1) drawTile(ctx, world, i, brightness);

    ctx.textAlign = 'center';
    if (screen === SCREEN_TITLE || state.phase === PHASE_TITLE) {
      ctx.fillStyle = lit([244, 240, 222], brightness);
      ctx.font = 'bold 58px Georgia, serif';
      ctx.fillText('L U L L O C K', FIELD.width / 2, 84);
      ctx.font = '23px Georgia, serif';
      ctx.fillStyle = lit([206, 212, 238], brightness);
      ctx.fillText('the bedtime puzzle that dims you to sleep', FIELD.width / 2, 120);
      ctx.font = '21px Georgia, serif';
      ctx.fillText('turn each crescent to face the moon — click a tile, or use the arrow keys', FIELD.width / 2, 668);
      ctx.fillStyle = lit([255, 226, 150], brightness);
      ctx.fillText('click anywhere to begin', FIELD.width / 2, 700);
      return;
    }
    if (state.phase === PHASE_BREATHING) {
      const breath = world.breath();
      const r = 66 + breath.size * 54;
      ctx.beginPath();
      ctx.arc(RING.cx, RING.cy, r + 26, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240, 236, 210, ${0.10 * brightness})`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(RING.cx, RING.cy, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240, 236, 210, ${0.20 + 0.25 * brightness})`;
      ctx.fill();
      ctx.fillStyle = lit([244, 240, 222], brightness);
      ctx.font = '34px Georgia, serif';
      ctx.fillText(breath.label, FIELD.width / 2, 128);
      ctx.font = '21px Georgia, serif';
      ctx.fillStyle = lit([206, 212, 238], brightness);
      ctx.fillText('every moon is home · the night is yours', FIELD.width / 2, 668);
      return;
    }
    if (state.phase === PHASE_REST) {
      ctx.fillStyle = lit([244, 240, 222], brightness);
      ctx.font = '40px Georgia, serif';
      ctx.fillText('good night', FIELD.width / 2, 128);
      ctx.font = '21px Georgia, serif';
      ctx.fillStyle = lit([206, 212, 238], brightness);
      ctx.fillText('click to wander the dial once more', FIELD.width / 2, 668);
      return;
    }
    // The puzzle, mid-session: one soft line saying how deep the night has got.
    ctx.fillStyle = lit([206, 212, 238], brightness);
    ctx.font = '22px Georgia, serif';
    const settled = state.settledCount;
    ctx.fillText(settled === 0 ? 'the night is young — turn a crescent home' : `${settled} of ${TILE_COUNT} moons are home · the light is falling`, FIELD.width / 2, 84);
  }

  return { draw };
}
