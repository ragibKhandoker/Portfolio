'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

const NAME = 'RAGIB AHSAN';
const MIN_MS = 2200;   // shortest time the intro is shown, so the animation can play out
const MAX_MS = 7000;   // never block the site longer than this, even on a slow connection
const EXIT_MS = 1000;  // matches the .preloader.exit transition in globals.css
const HIT_MS = 450;    // the dots' collision flash (pl-hit in globals.css) plays before the intro exits
const SPIN = 0.225;    // the lead dot's speed in degrees per ms (one turn every 1.6s)
const START_GAP = 200; // degrees the chased dot starts ahead of the lead dot
const DOT_GAP = 7;     // px between the two dots' centres when they touch (radii 4px + 3px)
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

    // Both dots ride the outer arc's line. The lead dot spins at a steady speed with the arc's bright end behind it;
    // the other dot starts ahead and the gap between them shrinks with the progress, so they touch exactly at 100%.
    const el = emblem.current;
    const radius = el ? el.offsetWidth / 2 - 1.5 : 83.5; // the arc's centre line (its stroke is 3px)
    const touchAngle = (DOT_GAP / radius) * (180 / Math.PI);
    function placeDots(elapsed: number) {
      const lead = reduced ? 0 : elapsed * SPIN;
      const gap = touchAngle + (START_GAP - touchAngle) * (1 - shown / 100);
      el?.style.setProperty('--lead', `${lead}deg`);
      el?.style.setProperty('--chased', `${lead + gap}deg`);
    }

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
      placeDots(elapsed);
      // The dots have touched: flash, then exit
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
        <span className="pl-ring pl-ring-1"/>
        <span className="pl-ring pl-ring-2"/>
        <span className="pl-ring pl-ring-3"/>
        <span className="pl-orbit"><i/></span>
        <span className="pl-orbit pl-orbit-2"><i/></span>
        <svg className="pl-mark" viewBox="0 0 120 70"><text x="60" y="52" textAnchor="middle">RA</text></svg>
      </div>
      <p className="pl-name">{NAME.split('').map((c, i) => <span key={i} style={{ animationDelay: `${0.5 + i * 0.06}s` }}>{c === ' ' ? ' ' : c}</span>)}</p>
      <p className="pl-role">Data Science · Machine Learning · Full-Stack</p>
      <div className="pl-bar"><span style={{ transform: `scaleX(${progress / 100})` }}/></div>
      <div className="pl-meta"><span>{stage}<b className="pl-dots"/></span><span>{String(progress).padStart(3, '0')}%</span></div>
    </div>
  </div>;
}
