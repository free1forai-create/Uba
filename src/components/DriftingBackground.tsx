import { useEffect, useState } from 'react';
import { SITE_META } from '../data/ubaData';
import { computeDriftOffset } from '../utils/ubaLogic';

/**
 * Atmospheric botanical backdrop with the large, very faint drifting
 * "Waiting for you" text across the main page, More about UBA, and UBA AI.
 */
export function DriftingBackground() {
  const [drift, setDrift] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    let rafId = 0;
    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setDrift(computeDriftOffset(window.scrollY, window.innerHeight, 0.09));
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const text = SITE_META.watermarkText;

  return (
    <div
      aria-hidden="true"
      className="earth-canvas-bg pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle organic contour rings in top-left and bottom-right */}
      <svg
        viewBox="0 0 600 600"
        fill="none"
        className="absolute -top-36 -left-36 h-[420px] w-[420px] opacity-[0.18] sm:h-[520px] sm:w-[520px]"
      >
        <circle cx="300" cy="300" r="210" stroke="#4F7D52" strokeWidth="1.2" />
        <circle cx="300" cy="300" r="255" stroke="#6A4D35" strokeWidth="1" strokeDasharray="6 8" />
      </svg>
      <svg
        viewBox="0 0 600 600"
        fill="none"
        className="absolute -right-40 -bottom-40 h-[420px] w-[420px] opacity-[0.16] sm:h-[540px] sm:w-[540px]"
      >
        <circle cx="300" cy="300" r="200" stroke="#6A4D35" strokeWidth="1.2" />
        <circle cx="300" cy="300" r="255" stroke="#2E5639" strokeWidth="1" strokeDasharray="5 9" />
      </svg>

      <div
        className="flex h-full w-full flex-col justify-between py-12"
        style={{ willChange: 'transform' }}
      >
        <div
          className="font-display whitespace-nowrap text-[clamp(3.6rem,11vw,9.5rem)] font-semibold tracking-tight text-[#4B3321]/[0.032] leading-none"
          style={{
            transform: `translate3d(${-48 + (drift % 180)}px, ${-10 + drift * 0.14}px, 0) rotate(-6deg)`,
          }}
        >
          {text} &nbsp;&nbsp;&nbsp; {text} &nbsp;&nbsp;&nbsp; {text}
        </div>
        <div
          className="font-display whitespace-nowrap text-[clamp(3.6rem,11vw,9.5rem)] font-semibold tracking-tight text-[#2E5639]/[0.034] leading-none"
          style={{
            transform: `translate3d(${-160 - (drift % 180)}px, ${drift * 0.08}px, 0) rotate(-6deg)`,
          }}
        >
          {text} &nbsp;&nbsp;&nbsp; {text} &nbsp;&nbsp;&nbsp; {text}
        </div>
        <div
          className="font-display whitespace-nowrap text-[clamp(3.6rem,11vw,9.5rem)] font-semibold tracking-tight text-[#4B3321]/[0.028] leading-none"
          style={{
            transform: `translate3d(${-80 + (drift % 160)}px, ${12 - drift * 0.09}px, 0) rotate(-6deg)`,
          }}
        >
          {text} &nbsp;&nbsp;&nbsp; {text} &nbsp;&nbsp;&nbsp; {text}
        </div>
      </div>
    </div>
  );
}
