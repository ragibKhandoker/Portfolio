'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

const MIN_MS = 750;    // shortest time the loader stays up, so it reads as a transition and not a flicker
const MAX_MS = 8000;   // never cover the site longer than this, even if navigation stalls
const EXIT_MS = 450;   // matches the .route-loader.exit transition in globals.css

// Short loading screen shown when a link opens another page of the site (a project's details, or back home).
// Links that only jump within the current page (#section), open a new tab or leave the site are left alone.
export default function RouteLoader() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<'hidden' | 'show' | 'exit'>('hidden');
  const [label, setLabel] = useState('Loading');
  const startedAt = useRef(0);
  const timers = useRef<number[]>([]);

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  function hide() {
    clearTimers();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wait = Math.max(0, (reduced ? 150 : MIN_MS) - (performance.now() - startedAt.current));
    timers.current.push(
      window.setTimeout(() => {
        setPhase('exit');
        timers.current.push(window.setTimeout(() => setPhase('hidden'), EXIT_MS));
      }, wait)
    );
  }

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;

      clearTimers();
      setLabel(url.pathname.startsWith('/projects/') ? 'Opening project' : url.pathname === '/' ? 'Back to portfolio' : 'Loading');
      startedAt.current = performance.now();
      setPhase('show');
      timers.current.push(window.setTimeout(() => setPhase('hidden'), MAX_MS));
    }
    document.addEventListener('click', onClick, true);
    return () => { document.removeEventListener('click', onClick, true); clearTimers(); };
  }, []);

  // The new page has rendered once the pathname changes
  useEffect(() => {
    if (phase === 'show') hide();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  if (phase === 'hidden') return null;

  return <div className={`route-loader${phase === 'exit' ? ' exit' : ''}`} role="status" aria-label={label}>
    <div className="rl-core" aria-hidden="true">
      <div className="pl-emblem rl-emblem">
        <span className="pl-ring pl-ring-1"/>
        <span className="pl-ring pl-ring-2"/>
        <span className="pl-ring pl-ring-3"/>
        <span className="pl-orbit"><i/></span>
        <span className="rl-mark">RA</span>
      </div>
      <div className="rl-bar"><span/></div>
      <p className="rl-label">{label}<b className="pl-dots"/></p>
    </div>
  </div>;
}
