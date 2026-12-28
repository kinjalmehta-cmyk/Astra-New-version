/** Size a canvas to its CSS box for the current pixel ratio and return a context in CSS pixels. */
export function fitCanvas(canvas: HTMLCanvasElement, width: number, height: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(width * dpr));
  const h = Math.max(1, Math.round(height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/**
 * requestAnimationFrame loop that stops while the element is off screen or the tab is hidden.
 * Returns a cleanup function.
 */
export function runWhileVisible(el: Element, frame: (dt: number, now: number) => void, fps = 60) {
  let raf = 0;
  let last = 0;
  let visible = false;
  const min = 1000 / fps - 2;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (now - last < min) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    frame(dt, now / 1000);
  };
  const sync = () => {
    cancelAnimationFrame(raf);
    if (visible && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  io.observe(el);
  document.addEventListener('visibilitychange', sync);
  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    document.removeEventListener('visibilitychange', sync);
  };
}
