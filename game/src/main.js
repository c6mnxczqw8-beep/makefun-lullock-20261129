// Boot and the one loop: the session advances in fixed 1/60 s steps and the renderer paints
// what is there. The first touch starts the ambient pad (browsers ask for a touch before
// sound); from then on the pad follows the light down as the moons settle, and a tile coming
// home answers with one low chime.
//
// ?seed=N fixes the scramble. ?shot=start|play|end (with &seed=N) stages that scene instead
// of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_SESSION, SCREEN_TITLE } from './render.js';
import { chime, ensureAudio, setCalm } from './sound.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runSession() {
  const input = createInput(canvas, world);
  let accumulator = 0;
  let last = performance.now();

  canvas.addEventListener('pointerdown', ensureAudio, { once: false });
  window.addEventListener('keydown', ensureAudio);

  function announce(message) {
    status.textContent = message;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      world.step(STEP, input.takeIntent());
      if (world.state.justSettled >= 0) {
        chime();
        announce(`${world.state.settledCount} of 12 moons are home.`);
      }
      accumulator -= STEP;
    }
    setCalm(world.brightness());
    renderer.draw(world, world.state.phase === 'title' ? SCREEN_TITLE : SCREEN_SESSION);
  }

  announce('Lullock. Click anywhere to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runSession();
