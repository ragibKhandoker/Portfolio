'use client';

import { useEffect, useRef } from 'react';

// A custom mouse cursor: a small dot that sits exactly on the pointer and a ring that follows it with a soft spring,
// stretching in the direction of travel. Over links and buttons the ring grows, fills and is pulled toward the
// element's centre; a click sends out a ripple and a few sparks. In text fields the normal text cursor comes back.
// Mouse only (not touch), and off for reduced motion: then the normal cursor is kept.
const INTERACTIVE = 'a,button,[role="button"],label,summary,select,input[type="submit"],input[type="button"],input[type="checkbox"],input[type="radio"],.pj-card,.cert-slide,[data-cursor]';
const TEXT = 'input:not([type="submit"],[type="button"],[type="checkbox"],[type="radio"],[type="range"]),textarea,[contenteditable="true"]';

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const html = document.documentElement;
    const dot = dotRef.current!, ring = ringRef.current!;
    html.classList.add('cc-on');

    const mouse = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 }, vel = { x: 0, y: 0 };
    let size = 34, sizeTarget = 34;
    let target: Element | null = null, inText = false, shown = false, down = false;
    let frame = 0, running = false, lastMove = 0;

    const setState = (el: Element | null) => {
      const text = el?.closest(TEXT) ?? null;
      const hit = text ? null : el?.closest(INTERACTIVE) ?? null;
      inText = !!text;
      target = hit;
      html.classList.toggle('cc-hover', !!hit);
      html.classList.toggle('cc-text', inText);
      // Small controls get a ring a bit larger than themselves; big cards keep a modest ring
      if (hit) {
        const r = hit.getBoundingClientRect();
        sizeTarget = Math.min(Math.max(Math.max(r.width, r.height) * 0.9, 50), 64);
      } else sizeTarget = 34;
    };

    const tick = (now: number) => {
      // Magnetic pull: over a small control the ring drifts toward its centre
      let tx = mouse.x, ty = mouse.y;
      if (target) {
        const r = target.getBoundingClientRect();
        if (r.width < 260 && r.height < 120) {
          tx += (r.left + r.width / 2 - mouse.x) * 0.3;
          ty += (r.top + r.height / 2 - mouse.y) * 0.3;
        }
      }
      // Spring toward the target, so it overshoots a touch and settles
      vel.x = (vel.x + (tx - pos.x) * 0.2) * 0.62;
      vel.y = (vel.y + (ty - pos.y) * 0.2) * 0.62;
      pos.x += vel.x; pos.y += vel.y;
      size += (sizeTarget * (down ? 0.78 : 1) - size) * 0.2;

      // Stretch along the direction of travel
      const speed = Math.min(Math.hypot(vel.x, vel.y), 40);
      const stretch = target ? 0 : speed / 40 * 0.35;
      const ang = Math.atan2(vel.y, vel.x) * 180 / Math.PI;
      ring.style.width = ring.style.height = `${size}px`;
      ring.style.transform = `translate3d(${pos.x - size / 2}px,${pos.y - size / 2}px,0) rotate(${ang}deg) scale(${1 + stretch},${1 - stretch * 0.6})`;
      dot.style.transform = `translate3d(${mouse.x - 3}px,${mouse.y - 3}px,0)`;

      // Keep animating while it is still settling; the next move restarts it
      if (now - lastMove < 1200 || Math.abs(vel.x) + Math.abs(vel.y) > 0.05 || Math.abs(sizeTarget - size) > 0.2) frame = requestAnimationFrame(tick);
      else running = false;
    };
    const start = () => { if (!running) { running = true; frame = requestAnimationFrame(tick); } };

    const show = (v: boolean) => { shown = v; html.classList.toggle('cc-visible', v); };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') { show(false); return; }
      if (!shown) { pos.x = e.clientX; pos.y = e.clientY; vel.x = vel.y = 0; } // appear at the pointer, not fly in
      mouse.x = e.clientX; mouse.y = e.clientY;
      lastMove = performance.now();
      if (!shown) show(true);
      setState(e.target as Element);
      start();
    };
    const onOver = (e: PointerEvent) => { if (e.pointerType === 'mouse') setState(e.target as Element); };
    const onLeave = () => show(false);
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      down = true; html.classList.add('cc-down'); start();
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !down) return;
      down = false; html.classList.remove('cc-down'); start();
      if (!inText) burst(e.clientX, e.clientY);
    };
    // Scrolling moves the page under a still mouse, so check what is under it now
    const onScroll = () => { if (shown) setState(document.elementFromPoint(mouse.x, mouse.y)); start(); };

    // Click: an expanding ring and a few sparks flying out
    const burst = (x: number, y: number) => {
      const wrap = document.createElement('div');
      wrap.className = 'cc-burst';
      wrap.style.left = `${x}px`; wrap.style.top = `${y}px`;
      let markup = '<i class="cc-ripple"></i>';
      const n = 8, off = Math.random() * Math.PI;
      for (let i = 0; i < n; i++) {
        const a = off + i / n * Math.PI * 2, d = 26 + Math.random() * 14;
        markup += `<b style="--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d).toFixed(1)}px"></b>`;
      }
      wrap.innerHTML = markup;
      document.body.appendChild(wrap);
      setTimeout(() => wrap.remove(), 700);
    };

    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerover', onOver, { passive: true });
    addEventListener('pointerdown', onDown, { passive: true });
    addEventListener('pointerup', onUp, { passive: true });
    addEventListener('scroll', onScroll, { passive: true });
    html.addEventListener('mouseleave', onLeave);
    addEventListener('blur', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      html.classList.remove('cc-on', 'cc-visible', 'cc-hover', 'cc-text', 'cc-down');
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerover', onOver);
      removeEventListener('pointerdown', onDown);
      removeEventListener('pointerup', onUp);
      removeEventListener('scroll', onScroll);
      html.removeEventListener('mouseleave', onLeave);
      removeEventListener('blur', onLeave);
    };
  }, []);

  return <>
    <div ref={ringRef} className="cc-ring" aria-hidden="true"/>
    <div ref={dotRef} className="cc-dot" aria-hidden="true"/>
  </>;
}
