'use client';

import { forwardRef, useId, type ReactNode } from 'react';

// The loaders' emblem (the intro in Preloader.tsx and the page-change loader in RouteLoader.tsx). A ring is drawn
// clockwise from its bottom point as --p (0 to 100, set by runProgress on this element or an ancestor) grows. One dot
// waits at that point and the other leads the ring's end, so at 100% the ring closes and the two dots meet where they
// started; `hit` then plays their flash.
export const OrbitRing = forwardRef<HTMLDivElement, { className?: string; hit: boolean; children: ReactNode }>(
  function OrbitRing({ className = '', hit, children }, ref) {
    // useId can contain characters that break url(#...), so keep only safe ones
    const fill = `pl-fill-${useId().replace(/[^\w-]/g, '')}`;
    return <div className={`pl-emblem ${className}${hit ? ' hit' : ''}`} ref={ref}>
      <svg className="pl-progress" viewBox="0 0 170 170">
        <defs><linearGradient id={fill} x1="0" y1="0" x2="1" y2="1"><stop offset="0" className="pl-stop-a"/><stop offset="1" className="pl-stop-b"/></linearGradient></defs>
        <circle className="pl-track" cx="85" cy="85" r="83.5"/>
        <circle className="pl-arc" cx="85" cy="85" r="83.5" pathLength="100" stroke={`url(#${fill})`}/>
      </svg>
      <span className="pl-ring pl-ring-2"/>
      <span className="pl-ring pl-ring-3"/>
      <span className="pl-orbit pl-orbit-2"><i/></span>
      <span className="pl-orbit"><i/></span>
      {children}
    </div>;
  }
);

/**
 * Runs a loader's progress on `el` as the --p custom property: it eases toward 90% over minMs, then runs to 100% once
 * isReady() is true and minMs has passed (or once maxMs has passed). --p is unrounded, so the ring moves smoothly.
 * Calls onDone at 100%. Returns a function that stops it.
 */
export function runProgress(el: HTMLElement | null, o: { minMs: number; maxMs: number; isReady: () => boolean; onFrame?: (p: number) => void; onDone: () => void }) {
  const start = performance.now();
  let shown = 0, frame = 0;
  function tick(now: number) {
    // The first frame's timestamp can be slightly earlier than `start`, so clamp to avoid a negative progress
    const elapsed = Math.max(0, now - start);
    const done = (o.isReady() && elapsed >= o.minMs) || elapsed >= o.maxMs;
    const target = done ? 100 : 90 * (1 - Math.pow(1 - Math.min(elapsed / o.minMs, 1), 2));
    shown += (target - shown) * (done ? 0.18 : 0.08);
    if (target - shown < 0.5 && done) shown = 100;
    shown = Math.min(100, Math.max(0, shown));
    el?.style.setProperty('--p', shown.toFixed(2));
    o.onFrame?.(shown);
    if (shown >= 100) { o.onDone(); return; }
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}
