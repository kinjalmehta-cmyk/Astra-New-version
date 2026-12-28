import { useEffect, useRef } from 'react';
import { runWhileVisible } from '../lib/canvas';
import { PacketNetwork } from '../lib/network';

/** Canvas host for the illuminated squares. Fills the strip between the tabs and the dashboard. */
export function PacketLayer({ phase, on }: { phase: number; on: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const net = useRef<PacketNetwork | null>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const scene = canvas.parentElement!;
    const network = new PacketNetwork(canvas, scene, 0);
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
    if (on) net.current?.start(window.innerWidth < 640 ? 8 : 14);
  }, [on]);

  return <canvas ref={ref} className="packets" aria-hidden="true" />;
}
