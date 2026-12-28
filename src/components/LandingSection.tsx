import { ArrowDown } from 'lucide-react';
import { SITE_META } from '../data/ubaData';
import { PlantCoolLogo } from './PlantCoolLogo';

interface LandingSectionProps {
  onScrollDown: () => void;
  onOpenAi: () => void;
}

export function LandingSection({ onScrollDown, onOpenAi }: LandingSectionProps) {
  return (
    <section
      id="top"
      aria-label="UBA CLUB landing"
      className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 py-16 text-center"
    >
      {/* Handcrafted subtle botanical corner vines */}
      <svg
        viewBox="0 0 220 220"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-32 w-32 opacity-70 sm:h-48 sm:w-48"
      >
        <path
          d="M-6 18 C46 28 76 62 96 122"
          stroke="#4B3321"
          strokeWidth="1.6"
          strokeOpacity="0.28"
          strokeLinecap="round"
        />
        <path d="M36 33 C24 14 48 6 58 24 C46 32 38 35 36 33Z" fill="#7EA074" fillOpacity="0.45" />
        <path d="M58 56 C78 40 94 60 76 74 C64 66 59 58 58 56Z" fill="#4F7D52" fillOpacity="0.38" />
        <path d="M77 82 C62 88 58 106 78 104 C82 94 80 86 77 82Z" fill="#2E5639" fillOpacity="0.3" />
      </svg>

      <svg
        viewBox="0 0 220 220"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-32 w-32 -scale-x-100 opacity-70 sm:h-48 sm:w-48"
      >
        <path
          d="M-6 18 C46 28 76 62 96 122"
          stroke="#4B3321"
          strokeWidth="1.6"
          strokeOpacity="0.28"
          strokeLinecap="round"
        />
        <path d="M36 33 C24 14 48 6 58 24 C46 32 38 35 36 33Z" fill="#7EA074" fillOpacity="0.45" />
        <path d="M58 56 C78 40 94 60 76 74 C64 66 59 58 58 56Z" fill="#4F7D52" fillOpacity="0.38" />
        <path d="M77 82 C62 88 58 106 78 104 C82 94 80 86 77 82Z" fill="#2E5639" fillOpacity="0.3" />
      </svg>

      {/* Center botanical banyan sprig */}
      <svg
        width="64"
        height="38"
        viewBox="0 0 64 38"
        fill="none"
        aria-hidden="true"
        className="mb-6"
      >
        <path
          d="M32 35C32 25 32 16 32 8"
          stroke="#4B3321"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M32 22C22 22 15 16 14 9C21 9 28 14 32 22Z"
          fill="#4F7D52"
          fillOpacity="0.9"
        />
        <path
          d="M32 22C42 22 49 16 50 9C43 9 36 14 32 22Z"
          fill="#2E5639"
          fillOpacity="0.94"
        />
        <path
          d="M32 13C28.5 7.5 29 3 32 1.5C35 3 35.5 7.5 32 13Z"
          fill="#7EA074"
        />
      </svg>

      <h1 className="font-display text-[clamp(3.6rem,14vw,8.8rem)] font-bold leading-[0.94] tracking-[-0.015em] [word-spacing:0.14em] text-[#1E3B27]">
        {SITE_META.brandShort}
      </h1>

      <p className="mt-4 text-sm font-semibold tracking-[0.22em] text-[#4B3321] uppercase sm:text-base">
        {SITE_META.brandFull}
      </p>

      <p className="mt-2.5 max-w-md text-sm text-[#62564B] sm:text-[15px]">
        {SITE_META.institution}
      </p>

      {/* Featured UBA AI Logo Button — Plant with cool glasses + "CHAT WITH UBA AI" below */}
      <button
        type="button"
        onClick={onOpenAi}
        aria-label="Open UBA AI chat page"
        className="group mt-10 inline-flex flex-col items-center gap-2.5 rounded-3xl px-6 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EDE5D4]/65 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2E5639]"
      >
        <div className="animate-gentle-float rounded-full shadow-md shadow-[#1E3B27]/12 transition-transform duration-200 group-hover:scale-105">
          <PlantCoolLogo size={76} />
        </div>
        <span className="text-xs font-bold tracking-[0.14em] text-[#1E3B27] uppercase sm:text-[13px]">
          CHAT WITH UBA AI
        </span>
      </button>

      {/* Soft scroll arrow */}
      <button
        type="button"
        onClick={onScrollDown}
        aria-label="Scroll to Why not UBA section"
        className="animate-gentle-bob mt-8 inline-flex min-h-[48px] min-w-[48px] flex-col items-center justify-center gap-1 rounded-full text-[#4B3321] transition-colors hover:text-[#1E3B27] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2E5639]"
      >
        <span className="text-xs font-medium tracking-[0.14em] text-[#62564B]">
          Scroll
        </span>
        <ArrowDown className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
      </button>
    </section>
  );
}
