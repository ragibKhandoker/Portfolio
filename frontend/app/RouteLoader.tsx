'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { OrbitRing, runProgress } from './OrbitRing';

const MIN_MS = 1700;   // shortest time the loader stays up, so the ring can be drawn and read as a transition
const MAX_MS = 8000;   // never cover the site longer than this, even if navigation stalls
const HIT_MS = 450;    // the dots' meeting flash (pl-hit in globals.css) plays before the loader exits
const EXIT_MS = 550;   // matches the .route-loader.exit transition in globals.css

type Info = { kicker: string; title: string };

// What is being opened: a project's name from its card, or the portfolio when going back home
function describe(a: HTMLAnchorElement, path: string): Info {
  if (path.startsWith('/projects/')) {
    const title = a.closest('.pj-card')?.querySelector('h3')?.textContent || a.textContent || 'Project';
    return { kicker: 'Opening project', title: title.split(':')[0].trim() };
  }
  if (path === '/') return { kicker: 'Back to', title: 'Portfolio' };
  return { kicker: 'Loading', title: 'Ragib Ahsan' };
}

// Loading screen shown when a link opens another page of the site (a project's details, or back home). Links that
// only jump within the current page (#section), open a new tab or leave the site are left alone. It uses the intro's
// ring: drawn from the bottom point while the page opens, closing when the two dots meet.
export default function RouteLoader() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<'hidden' | 'show' | 'hit' | 'exit'>('hidden');
  const [info, setInfo] = useState<Info>({ kicker: 'Loading', title: '' });
  const [run, setRun] = useState(0);         // bumped on each click, which (re)starts the progress
  const [percent, setPercent] = useState(0);
  const arrived = useRef(false);             // the new page has rendered
  const core = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;

      arrived.current = false;
      setInfo(describe(a, url.pathname));
      setPercent(0);
      setPhase('show');
      setRun(r => r + 1);
    }
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  // The new page has rendered once the pathname changes
  useEffect(() => { arrived.current = true; }, [pathname]);

  useEffect(() => {
    if (!run) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timers: number[] = [];
    const stop = runProgress(core.current, {
      minMs: reduced ? 150 : MIN_MS,
      maxMs: MAX_MS,
      isReady: () => arrived.current,
      onFrame: p => setPercent(Math.floor(p)),
      onDone: () => {
        setPhase('hit');
        timers.push(window.setTimeout(() => {
          setPhase('exit');
          timers.push(window.setTimeout(() => setPhase('hidden'), EXIT_MS));
        }, reduced ? 0 : HIT_MS));
      }
    });
    return () => { stop(); timers.forEach(clearTimeout); };
  }, [run]);

  if (phase === 'hidden') return null;

  return <div className={`route-loader${phase === 'exit' ? ' exit' : ''}`} role="status" aria-label={`${info.kicker} ${info.title}`}>
    <div className="pl-grid rl-grid" aria-hidden="true"/>
    <div className="rl-core" ref={core} aria-hidden="true">
      <OrbitRing className="rl-emblem" hit={phase === 'hit' || phase === 'exit'}>
        <span className="rl-mark">RA</span>
      </OrbitRing>
      <p className="rl-kicker">{info.kicker}</p>
      <p className="rl-title" key={run}>{info.title.split('').map((c, i) => <span key={i} style={{ animationDelay: `${0.15 + i * 0.035}s` }}>{c === ' ' ? ' ' : c}</span>)}</p>
      <div className="rl-bar"><span/></div>
      <div className="rl-meta"><span>{percent < 100 ? 'Preparing page' : 'Ready'}<b className="pl-dots"/></span><span>{String(percent).padStart(3, '0')}%</span></div>
    </div>
  </div>;
}
