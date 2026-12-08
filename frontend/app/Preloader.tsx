'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { OrbitRing, runProgress } from './OrbitRing';

const NAME = 'RAGIB AHSAN';
const MIN_MS = 2200;   // shortest time the intro is shown, so the animation can play out
const MAX_MS = 7000;   // never block the site longer than this, even on a slow connection
const EXIT_MS = 1000;  // matches the .preloader.exit transition in globals.css
const HIT_MS = 450;    // the dots' meeting flash (pl-hit in globals.css) plays before the intro exits
// Turns on the mono font that layout.tsx holds back from the first paint (its class is in <html data-mono>)
function loadMonoFont() {
  const html = document.documentElement;
  if (html.dataset.mono) html.classList.add(...html.dataset.mono.split(' '));
}

const stages: [number, string][] = [[0, 'Loading data'], [30, 'Training models'], [60, 'Compiling projects'], [90, 'Rendering UI'], [100, 'Ready']];

// The intro plays only when the site is opened on the home page. Opened on another page (a project's details), the
// page is marked loaded at once. The choice is made once, so moving between pages later never replays the intro.
export default function Preloader() {
  const pathname = usePathname();
  const [onHome] = useState(pathname === '/');
  useEffect(() => {
    if (onHome) return;
    loadMonoFont();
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
    let ready = false, finishTimer = 0, exitTimer = 0;

    const pageLoaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(r => addEventListener('load', r, { once: true }));
    // The mono font starts downloading once the page has loaded, well before the intro ends
    pageLoaded.then(loadMonoFont);
    Promise.all([pageLoaded, document.fonts?.ready]).then(() => { ready = true; });

    function finish() {
      document.documentElement.classList.add('loaded');
      window.dispatchEvent(new Event('preloader-done'));
      setPhase('exit');
      exitTimer = window.setTimeout(() => setPhase('gone'), EXIT_MS);
    }

    // Runs to 100% once the page is ready and the minimum time has passed; then the ring is closed and the dots have
    // met, so they flash and the intro exits
    const stop = runProgress(emblem.current, {
      minMs: reduced ? 300 : MIN_MS,
      maxMs: MAX_MS,
      isReady: () => ready,
      onFrame: p => setProgress(Math.floor(p)),
      onDone: () => {
        setPhase('hit');
        finishTimer = window.setTimeout(finish, reduced ? 0 : HIT_MS);
      }
    });
    return () => { stop(); clearTimeout(finishTimer); clearTimeout(exitTimer); };
  }, []);

  if (phase === 'gone') return null;
  const stage = stages.filter(([at]) => progress >= at).pop()?.[1] ?? stages[0][1];

  return <div className={`preloader${phase === 'exit' ? ' exit' : ''}`} role="status" aria-label="Loading portfolio">
    <div className="pl-grid" aria-hidden="true"/>
    <div className="pl-core" aria-hidden="true">
      <OrbitRing hit={phase !== 'loading'} ref={emblem}>
        <svg className="pl-mark" viewBox="0 0 120 70"><text x="60" y="52" textAnchor="middle">RA</text></svg>
      </OrbitRing>
      <p className="pl-name">{NAME.split('').map((c, i) => <span key={i} style={{ animationDelay: `${0.5 + i * 0.06}s` }}>{c === ' ' ? ' ' : c}</span>)}</p>
      <p className="pl-role">Data Science · Machine Learning · Full-Stack</p>
      <div className="pl-bar"><span style={{ transform: `scaleX(${progress / 100})` }}/></div>
      <div className="pl-meta"><span>{stage}<b className="pl-dots"/></span><span>{String(progress).padStart(3, '0')}%</span></div>
    </div>
  </div>;
}
