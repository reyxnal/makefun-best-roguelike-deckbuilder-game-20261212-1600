// input.js — mouse and keyboard. Clicks land on the regions the renderer
// registered while drawing, so the visible button is always the real one.
import { regions } from './hud.js';

export function attachInput(canvas, dispatch, mouse) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  };
  canvas.addEventListener('mousemove', (event) => {
    const p = toGame(event);
    mouse.x = p.x; mouse.y = p.y;
  });
  canvas.addEventListener('click', (event) => {
    const p = toGame(event);
    // Later regions were drawn on top, so they win the click.
    for (let i = regions.length - 1; i >= 0; i--) {
      const r = regions[i];
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
        dispatch(r.action, r.data);
        return;
      }
    }
    dispatch('empty', p);
  });
  window.addEventListener('keydown', (event) => {
    dispatch('key', event.key);
  });
}
