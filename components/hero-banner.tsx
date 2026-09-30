'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { bannerFrame } from '@/lib/motion';

export function HeroBanner({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const [reduced, setReduced] = useState(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    if (reduced) {
      element.style.removeProperty('--banner-progress');
      return;
    }
    if (paused) return;
    let pending = 0;
    let visible = true;
    const render = () => {
      pending = 0;
      if (!visible || document.hidden) return;
      const bounds = element.getBoundingClientRect();
      const frame = bannerFrame(-bounds.top / Math.max(1, bounds.height));
      element.style.setProperty('--banner-progress', String(frame.progress));
    };
    const schedule = () => {
      if (!pending && visible && !document.hidden) pending = requestAnimationFrame(render);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      element.dataset.inView = String(visible && !document.hidden);
      schedule();
    });
    const onVisibility = () => {
      element.dataset.inView = String(visible && !document.hidden);
      schedule();
    };
    observer.observe(element);
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(pending);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [paused, reduced]);

  return <section ref={root} className="cinema-intro" data-banner-motion={!reduced} data-banner-paused={paused}>
    <div className="intro-top">
      <p className="eyebrow"><span className="status-dot" /> FOR THE STORES THAT KNOW YOUR NAME</p>
      <div className="banner-controls"><span className="intro-edition">HIBA / WIRELESS LOYALTY</span>
        {!reduced && <button type="button" aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? 'Resume banner motion' : 'Pause banner motion'} <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span></button>}
      </div>
    </div>
    {children}
  </section>;
}
