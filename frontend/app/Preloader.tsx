'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

const NAME = 'RAGIB AHSAN';
const MIN_MS = 2200;   // shortest time the intro is shown, so the animation can play out
const MAX_MS = 7000;   // never block the site longer than this, even on a slow connection
const EXIT_MS = 1000;  // matches the .preloader.exit transition in globals.css
const HIT_MS = 450;    // the dots' meeting flash (pl-hit in globals.css) plays before the intro exits
const stages: [number, string][] = [[0, 'Loading data'], [30, 'Training models'], [60, 'Compiling projects'], [90, 'Rendering UI'], [100, 'Ready']];

// The intro plays only when the site is opened on the home page. Opened on another page (a project's details), the
// page is marked loaded at once. The choice is made once, so moving between pages later never replays the intro.
export default function Preloader() {
  const pathname = usePathname();
  const [onHome] = useState(pathname === '/');
  useEffect(() => {
    if (onHome) return;
    document.documentElement.classList.add('loaded');
    window.dispatchEvent(new Event('preloader-done'));
  }, [onHome]);
  return onHome ? <Intro/> : null;
}

// Full-screen intro shown on first load. It is server-rendered, so it covers the page before any script runs.
// When it finishes it adds `loaded` to <html> and fires `preloader-done`, which starts the page's own animations.
function Intro() {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'hit' | 'exit' | 'gone'>('loading');
  const emblem = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const min = reduced ? 300 : MIN_MS;
    const start = performance.now();
    let ready = false, shown = 0, frame = 0, finishTimer = 0, exitTimer = 0;

    // The ring is drawn from its bottom point, clockwise, as far as the progress. One dot waits at that point and the
    // other leads the ring's end, so at 100% the ring closes and the two dots meet where they started.
    // --p is the unrounded progress, so the ring and the dot move smoothly rather than in 1% steps.
    const el = emblem.current;

    const pageLoaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(r => addEventListener('load', r, { once: true }));
    Promise.all([pageLoaded, document.fonts?.ready]).then(() => { ready = true; });

    function finish() {
      document.documentElement.classList.add('loaded');
      window.dispatchEvent(new Event('preloader-done'));
      setPhase('exit');
      exitTimer = window.setTimeout(() => setPhase('gone'), EXIT_MS);
    }

    // Progress eases toward 90% while loading, then runs to 100% once the page is ready and the minimum time has passed
    function tick(now: number) {
      // The first frame's timestamp can be slightly earlier than `start`, so clamp to avoid a negative progress
      const elapsed = Math.max(0, now - start);
      const done = (ready && elapsed >= min) || elapsed >= MAX_MS;
      const target = done ? 100 : 90 * (1 - Math.pow(1 - Math.min(elapsed / min, 1), 2));
      shown += (target - shown) * (done ? 0.18 : 0.08);
      if (target - shown < 0.5 && done) shown = 100;
      setProgress(Math.min(100, Math.max(0, Math.floor(shown))));
      el?.style.setProperty('--p', Math.min(100, Math.max(0, shown)).toFixed(2));
      // The ring is closed and the dots have met: flash, then exit
      if (shown >= 100) {
        setPhase('hit');
        finishTimer = window.setTimeout(finish, reduced ? 0 : HIT_MS);
        return;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); clearTimeout(finishTimer); clearTimeout(exitTimer); };
  }, []);

  if (phase === 'gone') return null;
  const stage = stages.filter(([at]) => progress >= at).pop()?.[1] ?? stages[0][1];

  return <div className={`preloader${phase === 'exit' ? ' exit' : ''}`} role="status" aria-label="Loading portfolio">
    <div className="pl-grid" aria-hidden="true"/>
    <div className="pl-core" aria-hidden="true">
      <div className={`pl-emblem${phase !== 'loading' ? ' hit' : ''}`} ref={emblem}>
        <svg className="pl-progress" viewBox="0 0 170 170">
          <defs><linearGradient id="pl-arc-fill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" className="pl-stop-a"/><stop offset="1" className="pl-stop-b"/></linearGradient></defs>
          <circle className="pl-track" cx="85" cy="85" r="83.5"/>
          <circle className="pl-arc" cx="85" cy="85" r="83.5" pathLength="100"/>
        </svg>
        <span className="pl-ring pl-ring-2"/>
        <span className="pl-ring pl-ring-3"/>
        <span className="pl-orbit pl-orbit-2"><i/></span>
        <span className="pl-orbit"><i/></span>
        <svg className="pl-mark" viewBox="0 0 120 70"><text x="60" y="52" textAnchor="middle">RA</text></svg>
      </div>
      <p className="pl-name">{NAME.split('').map((c, i) => <span key={i} style={{ animationDelay: `${0.5 + i * 0.06}s` }}>{c === ' ' ? ' ' : c}</span>)}</p>
      <p className="pl-role">Data Science · Machine Learning · Full-Stack</p>
      <div className="pl-bar"><span style={{ transform: `scaleX(${progress / 100})` }}/></div>
      <div className="pl-meta"><span>{stage}<b className="pl-dots"/></span><span>{String(progress).padStart(3, '0')}%</span></div>
    </div>
  </div>;
}
