'use client';

import { useEffect, useRef } from 'react';

// A small snake that slithers after the mouse cursor. Mouse only (not touch), and off for reduced motion.
const SEGMENTS = 26;   // body pieces
const SPACING = 7;     // px between pieces
const IDLE_MS = 1600;  // fade out after the mouse rests this long

export default function SnakeCursor() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let w = 0, h = 0, frame = 0, running = false;
    let mouse = { x: -100, y: -100 }, lastMove = 0, inside = false, alpha = 0;
    const pts = Array.from({ length: SEGMENTS }, () => ({ x: -100, y: -100 }));

    // Colours come from the theme, re-read when it switches
    let colA = '#b69aff', colB = '#2dd4bf';
    const readColors = () => {
      const s = getComputedStyle(document.documentElement);
      colA = s.getPropertyValue('--accent').trim() || colA;
      colB = s.getPropertyValue('--badge-line').trim() || colB;
    };
    readColors();
    const themeObs = new MutationObserver(readColors);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const mix = (a: string, b: string, t: number) => {
      const p = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
      if (!/^#[0-9a-f]{6}/i.test(a) || !/^#[0-9a-f]{6}/i.test(b)) return a;
      const [x, y] = [p(a), p(b)];
      return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
    };

    const draw = (now: number) => {
      const moving = inside && now - lastMove < IDLE_MS;
      alpha += ((moving ? 1 : 0) - alpha) * 0.08;

      // Head eases toward the cursor; every piece keeps a fixed distance from the one ahead
      const head = pts[0];
      head.x += (mouse.x - head.x) * 0.35;
      head.y += (mouse.y - head.y) * 0.35;
      for (let i = 1; i < SEGMENTS; i++) {
        const a = pts[i - 1], b = pts[i];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        if (d > SPACING) { b.x = a.x + dx / d * SPACING; b.y = a.y + dy / d * SPACING; }
      }

      ctx.clearRect(0, 0, w, h);
      if (alpha > 0.01) {
        ctx.globalAlpha = alpha;
        // Body: tail first so the head is drawn on top; a gentle side-to-side wave while it moves
        for (let i = SEGMENTS - 1; i >= 0; i--) {
          const p = pts[i], q = pts[Math.min(i + 1, SEGMENTS - 1)];
          const ang = Math.atan2(p.y - q.y, p.x - q.x);
          const wave = Math.sin(now / 110 - i * 0.55) * 2.2 * (i / SEGMENTS) * alpha;
          const x = p.x - Math.sin(ang) * wave, y = p.y + Math.cos(ang) * wave;
          const t = i / (SEGMENTS - 1);
          const r = 2 + (1 - t) * 6.5 - (i < 3 ? (3 - i) * 0.8 : 0);
          ctx.beginPath();
          ctx.arc(x, y, Math.max(r, 1.5), 0, Math.PI * 2);
          ctx.fillStyle = i % 3 === 0 ? mix(colB, '#000000', 0.25) : mix(colA, colB, t);
          ctx.fill();
        }

        // Head with eyes and a flicking forked tongue, pointing where it travels
        const n = pts[2];
        const ang = Math.atan2(head.y - n.y, head.x - n.x);
        ctx.save();
        ctx.translate(head.x, head.y);
        ctx.rotate(ang);
        if (Math.sin(now / 160) > 0.3) {
          ctx.strokeStyle = '#ff4d6d'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(8, 0); ctx.lineTo(15, 0);
          ctx.moveTo(15, 0); ctx.lineTo(18, -2.5);
          ctx.moveTo(15, 0); ctx.lineTo(18, 2.5);
          ctx.stroke();
        }
        ctx.fillStyle = colA;
        ctx.beginPath(); ctx.ellipse(1, 0, 10, 7.5, 0, 0, Math.PI * 2); ctx.fill();
        for (const s of [-1, 1]) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(4, s * 3.6, 2.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#0b0f1c';
          ctx.beginPath(); ctx.arc(4.8, s * 3.6, 1.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      // Stop the loop once it has faded out; the next mouse move restarts it
      if (alpha > 0.01 || moving) frame = requestAnimationFrame(draw);
      else running = false;
    };

    const start = () => { if (!running) { running = true; frame = requestAnimationFrame(draw); } };
    const onMove = (e: MouseEvent) => {
      if (!inside) for (const p of pts) { p.x = e.clientX; p.y = e.clientY; } // grow out from the cursor, not across the screen
      mouse = { x: e.clientX, y: e.clientY };
      lastMove = performance.now(); inside = true;
      start();
    };
    const onLeave = () => { inside = false; };

    addEventListener('mousemove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      themeObs.disconnect();
      removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className="snake-cursor" aria-hidden="true"/>;
}
