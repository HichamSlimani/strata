'use client';

import { useEffect, useRef } from 'react';

// Generative background art: slow-drifting suspended sediment motes over faint
// horizontal striation bands, like particles settling through a water column.
// devicePixelRatio aware, paused when the tab is hidden, collapses under
// prefers-reduced-motion.
export function BackgroundArt() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    let running = true;

    type Mote = { x: number; y: number; r: number; vy: number; drift: number; a: number; tone: number };
    let motes: Mote[] = [];

    const TONES = ['166,85,44', '63,125,116', '154,143,126'];

    function seed() {
      const count = Math.max(26, Math.min(70, Math.floor((w * h) / 26000)));
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.6 + Math.random() * 2.2,
        vy: 0.05 + Math.random() * 0.22,
        drift: (Math.random() - 0.5) * 0.18,
        a: 0.04 + Math.random() * 0.12,
        tone: Math.floor(Math.random() * TONES.length),
      }));
    }

    function resize() {
      w = canvas!.clientWidth;
      h = canvas!.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.floor(w * dpr);
      canvas!.height = Math.floor(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function draw() {
      ctx!.clearRect(0, 0, w, h);
      // Faint striation bands, fixed.
      const bands = 8;
      for (let i = 0; i < bands; i++) {
        const y = (h / bands) * i + (h / bands) * 0.5;
        ctx!.fillStyle = `rgba(166,85,44,${i % 2 === 0 ? 0.022 : 0.012})`;
        ctx!.fillRect(0, y, w, h / bands / 2);
      }
      // Settling motes.
      for (const m of motes) {
        m.y += m.vy;
        m.x += m.drift;
        if (m.y - m.r > h) {
          m.y = -m.r;
          m.x = Math.random() * w;
        }
        if (m.x < -4) m.x = w + 4;
        if (m.x > w + 4) m.x = -4;
        ctx!.beginPath();
        ctx!.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(${TONES[m.tone]},${m.a})`;
        ctx!.fill();
      }
      raf = requestAnimationFrame(draw);
    }

    function onVisibility() {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running && !reduce) {
        running = true;
        raf = requestAnimationFrame(draw);
      }
    }

    resize();
    if (!reduce) {
      raf = requestAnimationFrame(draw);
    } else {
      // Single static frame.
      draw();
      cancelAnimationFrame(raf);
    }

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full opacity-90"
    />
  );
}
