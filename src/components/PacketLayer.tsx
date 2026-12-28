import { useEffect, useRef } from 'react';
import { runWhileVisible } from '../lib/canvas';
import { PacketNetwork } from '../lib/network';

/** Canvas host for the illuminated squares. Sits above the dashboard and never takes clicks. */
export function PacketLayer({ phase, on }: { phase: number; on: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const net = useRef<PacketNetwork | null>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const scene = canvas.parentElement!;
    const lit = new Map<string, number>();
    const network = new PacketNetwork(canvas, scene, 0, (slot, color) => {
      // The element that receives data lights up briefly, at most every 0.9 s.
      const now = performance.now();
      if (now - (lit.get(slot) ?? 0) < 900) return;
      lit.set(slot, now);
      const el = scene.querySelector<HTMLElement>(`[data-slot="${slot}"]`);
      if (!el?.classList.contains('panel') && slot !== 'live') return;
      el!.animate([{ borderColor: color }, {}], { duration: 850, easing: 'ease-out' });
    });
    net.current = network;
    const ro = new ResizeObserver(() => network.measure());
    ro.observe(scene);
    document.fonts?.ready.then(() => network.measure());
    const stop = runWhileVisible(canvas, (dt, now) => network.frame(dt, now));
    return () => {
      ro.disconnect();
      stop();
      net.current = null;
    };
  }, []);

  useEffect(() => net.current?.setPhase(phase), [phase]);
  useEffect(() => {
    if (on) net.current?.start(window.innerWidth < 640 ? 16 : 42);
  }, [on]);

  return <canvas ref={ref} className="packets" aria-hidden="true" />;
}
