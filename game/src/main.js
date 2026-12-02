// main.js — Bloomhaven Isle boot: build the state (or a demo scene),
// wire the input, and run the render loop. The isle heals as you farm.

import { createIslandState } from './island-state.js';
import { refreshOrders } from './farming-actions.js';
import { drawBeds, drawIslandGround, drawSea, drawWeather } from './render-island.js';
import { drawGardener } from './render-gardener.js';
import { drawBanner, drawBottomBar, drawFloaters, drawMessagePill, drawOrdersAndUpgrades, drawSeedBag, drawTopBar } from './render-hud.js';
import { attachInput } from './input-controls.js';
import { DEMO_TIME, runAutotest, sceneByName } from './demo-scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const sceneName = params.get('scene');
const demoState = sceneName ? sceneByName(sceneName) : null;
const state = demoState || createIslandState();
if (!demoState) refreshOrders(state);
state.clock = demoState ? DEMO_TIME : 0;

const statusEl = document.getElementById('status');
function announce() {
  if (statusEl) statusEl.textContent = state.message;
}
announce();

function render(t) {
  state.clock = t;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawSea(ctx, t, state.seasonIndex === 3);
  drawIslandGround(ctx, state, t);
  drawBeds(ctx, state, t);
  drawGardener(ctx, state, t);
  drawWeather(ctx, state, t);
  drawTopBar(ctx, state);
  drawSeedBag(ctx, state);
  drawOrdersAndUpgrades(ctx, state);
  drawBottomBar(ctx, state);
  drawBanner(ctx, state);
  drawFloaters(ctx, state, t);
  drawMessagePill(ctx, state);
}

if (params.has('autotest')) {
  runAutotest();
  render(DEMO_TIME);
} else if (demoState) {
  // Screenshot mode: one frozen, deterministic frame.
  render(DEMO_TIME);
  window.__bloomhavenReady = true;
} else {
  attachInput(canvas, state, announce);
  const started = performance.now();
  const loop = (now) => {
    render((now - started) / 1000);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
