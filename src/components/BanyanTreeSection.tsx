import { useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Leaf,
  Sprout,
} from 'lucide-react';
import {
  MEMBER_LEAVES,
  MemberLeaf,
  SITE_META,
  VILLAGE_ROOTS,
  VillageRoot,
  WAITING_LEAF,
} from '../data/ubaData';
import { getAdjacentMemberIndex } from '../utils/ubaLogic';

interface BanyanTreeSectionProps {
  onOpenMoreAbout: () => void;
  onOpenJoinFromLeaf: () => void;
}

const LEAF_FILL: Record<MemberLeaf['shade'], { base: string; vein: string; text: string }> = {
  deep: { base: '#1E3D28', vein: '#7EA074', text: '#F6F1E6' },
  moss: { base: '#2E5739', vein: '#A7C29C', text: '#F6F1E6' },
  leaf: { base: '#446F49', vein: '#DCE5D5', text: '#F6F1E6' },
  soft: { base: '#5F8459', vein: '#F6F1E6', text: '#F9F6EE' },
};

export function BanyanTreeSection({
  onOpenMoreAbout,
  onOpenJoinFromLeaf,
}: BanyanTreeSectionProps) {
  const [selectedLeafIndex, setSelectedLeafIndex] = useState<number>(0);
  const [selectedVillageId, setSelectedVillageId] = useState<VillageRoot['id']>('village-a');
  const [showDirectory, setShowDirectory] = useState(false);

  const selectedLeaf = MEMBER_LEAVES[selectedLeafIndex];
  const selectedVillage =
    VILLAGE_ROOTS.find((v) => v.id === selectedVillageId) ?? VILLAGE_ROOTS[0];

  const handleStepMember = (delta: number) => {
    setSelectedLeafIndex((prev) =>
      getAdjacentMemberIndex(prev, MEMBER_LEAVES.length, delta)
    );
  };

  return (
    <section
      id="banyan-tree"
      aria-labelledby="banyan-heading"
      className="relative z-10 border-t border-[#4B3321]/12 px-4 py-16 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section header with "More about UBA" button at the top right */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xl">
            <h2
              id="banyan-heading"
              className="font-display text-[clamp(2rem,4.8vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.02em] text-[#1E3B27] [text-wrap:balance]"
            >
              Our Banyan Tree
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#62564B]">
              Thirty leaves honoring our chapter members, one glowing leaf waiting for you, and three village roots holding us grounded. Tap any leaf or root to explore.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenMoreAbout}
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 self-start rounded-full border border-[#2E5639]/35 bg-[#EDE5D4]/85 px-5 py-2.5 text-sm font-semibold text-[#1E3B27] shadow-xs transition-all duration-200 hover:border-[#1E3B27] hover:bg-[#1E3B27] hover:text-[#F6F1E6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2E5639] whitespace-nowrap"
          >
            More about UBA
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Handcrafted SVG Banyan Tree */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-[#4B3321]/14 bg-[#F1EBDD]/82 pt-5 pb-4 shadow-sm sm:pt-8">
          <svg
            viewBox="0 0 980 680"
            className="mx-auto h-auto w-full select-none"
            role="img"
            aria-label="Interactive banyan tree with 30 member leaves, one glowing Waiting for you leaf, and three roots labeled Village A, Village B, and Village C"
          >
            <defs>
              <radialGradient id="waitingGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF0B8" stopOpacity="0.98" />
                <stop offset="48%" stopColor="#EDE2A6" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#E6F0D8" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="trunkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3B2718" />
                <stop offset="45%" stopColor="#60422C" />
                <stop offset="100%" stopColor="#3B2718" />
              </linearGradient>
              <linearGradient id="soilGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#E3D5BC" />
                <stop offset="100%" stopColor="#EFE7D6" stopOpacity="0.2" />
              </linearGradient>
            </defs>

            {/* Layered organic canopy clouds */}
            <g opacity="0.65" aria-hidden="true">
              <ellipse cx="490" cy="246" rx="372" ry="158" fill="#DAE4D2" />
              <ellipse cx="290" cy="264" rx="188" ry="122" fill="#CCD9C3" />
              <ellipse cx="690" cy="260" rx="190" ry="124" fill="#CCD9C3" />
              <ellipse cx="385" cy="178" rx="170" ry="96" fill="#E2EAD9" />
              <ellipse cx="595" cy="182" rx="175" ry="98" fill="#E2EAD9" />
              <ellipse cx="492" cy="160" rx="160" ry="92" fill="#E8EFE0" />
            </g>

            {/* Full-width soil horizon & subterranean wash */}
            <rect x="0" y="512" width="980" height="168" fill="url(#soilGrad)" aria-hidden="true" />
            <path
              d="M0 512 Q245 498 490 512 T980 512"
              fill="none"
              stroke="#6A4D35"
              strokeWidth="2.5"
              strokeOpacity="0.45"
              aria-hidden="true"
            />

            {/* Aerial prop roots hanging gently from branch undersides */}
            <g
              stroke="#6A4D35"
              strokeLinecap="round"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M272 308 Q258 410 266 512"
                strokeWidth="4.8"
                strokeOpacity="0.65"
                className="animate-gentle-sway"
              />
              <path
                d="M324 338 Q316 425 324 512"
                strokeWidth="3.2"
                strokeOpacity="0.5"
              />
              <path
                d="M388 370 Q378 442 386 512"
                strokeWidth="4"
                strokeOpacity="0.58"
              />
              <path
                d="M598 370 Q610 442 602 512"
                strokeWidth="4"
                strokeOpacity="0.58"
              />
              <path
                d="M664 342 Q674 430 662 512"
                strokeWidth="3.2"
                strokeOpacity="0.5"
              />
              <path
                d="M718 308 Q730 410 720 512"
                strokeWidth="4.8"
                strokeOpacity="0.65"
                className="animate-gentle-sway"
              />
            </g>

            {/* Primary gnarled trunk & spreading boughs */}
            <g aria-hidden="true">
              <path
                d="M446 516 C452 440 458 375 450 322 C432 272 356 244 252 214 C312 246 392 278 428 336 C444 378 440 444 416 518 Z"
                fill="url(#trunkGrad)"
              />
              <path
                d="M424 518 C452 450 456 382 466 310 C474 260 478 214 490 158 C504 214 512 262 520 314 C532 384 536 452 566 518 Z"
                fill="url(#trunkGrad)"
              />
              <path
                d="M524 334 C562 280 652 246 734 218 C646 266 568 296 544 344 C536 392 544 452 568 518 L534 518 C524 448 514 388 524 334 Z"
                fill="#473020"
              />
              {/* Organic secondary branches */}
              <path d="M468 256 Q390 220 330 162" stroke="#4B3321" strokeWidth="9" fill="none" strokeLinecap="round" />
              <path d="M510 256 Q590 218 654 166" stroke="#4B3321" strokeWidth="9" fill="none" strokeLinecap="round" />
              <path d="M412 312 Q300 294 214 294" stroke="#533925" strokeWidth="7" fill="none" strokeLinecap="round" />
              <path d="M568 312 Q676 292 770 292" stroke="#533925" strokeWidth="7" fill="none" strokeLinecap="round" />
              <path d="M490 236 Q490 185 492 142" stroke="#5C3F2A" strokeWidth="8" fill="none" strokeLinecap="round" />
            </g>

            {/* Three interactive Village Roots beneath the soil */}
            <g>
              {VILLAGE_ROOTS.map((village, idx) => {
                const isSelected = village.id === selectedVillageId;
                const paths = [
                  {
                    d: 'M454 514 C420 554 316 566 196 592 C164 599 138 608 118 618',
                    sub: 'M324 558 C272 586 244 614 212 630',
                    labelX: 196,
                    labelY: 644,
                  },
                  {
                    d: 'M490 516 C488 556 492 582 490 612',
                    sub: 'M490 562 C452 590 442 608 424 624 M490 564 C528 592 544 608 564 622',
                    labelX: 490,
                    labelY: 648,
                  },
                  {
                    d: 'M528 514 C562 554 664 566 784 592 C816 599 842 608 862 618',
                    sub: 'M658 558 C710 586 738 614 770 630',
                    labelX: 784,
                    labelY: 644,
                  },
                ][idx];

                return (
                  <g
                    key={village.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect ${village.name} root details`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedVillageId(village.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedVillageId(village.id);
                      }
                    }}
                    className="cursor-pointer outline-none focus-visible:opacity-90"
                  >
                    <path d={paths.d} stroke="transparent" strokeWidth="36" fill="none" />
                    <path
                      d={paths.d}
                      stroke={isSelected ? '#2E5639' : '#4B3321'}
                      strokeWidth={isSelected ? '15' : '11'}
                      strokeLinecap="round"
                      fill="none"
                      className="transition-colors duration-200"
                    />
                    <path
                      d={paths.sub}
                      stroke={isSelected ? '#4F7D52' : '#6A4D35'}
                      strokeWidth={isSelected ? '5.5' : '4'}
                      strokeLinecap="round"
                      fill="none"
                      opacity="0.88"
                    />
                    <circle
                      cx={paths.labelX}
                      cy={paths.labelY - 24}
                      r={isSelected ? '8' : '5.5'}
                      fill={isSelected ? '#2E5639' : '#6A4D35'}
                      stroke="#F6F1E6"
                      strokeWidth="2.5"
                    />
                    <text
                      x={paths.labelX}
                      y={paths.labelY + 11}
                      textAnchor="middle"
                      fill={isSelected ? '#1E3B27' : '#4B3321'}
                      fontSize="19"
                      fontWeight={isSelected ? '700' : '600'}
                      className="font-display transition-colors"
                    >
                      {village.name}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* 30 Interactive Member Leaves — broad ovate banyan shapes */}
            <g>
              {MEMBER_LEAVES.map((leaf, index) => {
                const isSelected = index === selectedLeafIndex;
                const palette = LEAF_FILL[leaf.shade];
                return (
                  <g
                    key={leaf.id}
                    transform={`translate(${leaf.x}, ${leaf.y}) rotate(${leaf.rotate}) scale(${isSelected ? leaf.scale * 1.12 : leaf.scale})`}
                    role="button"
                    tabIndex={0}
                    data-testid="member-leaf"
                    aria-label={`${leaf.name}, ${leaf.role}. Tap to view contribution.`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedLeafIndex(index)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedLeafIndex(index);
                      }
                    }}
                    className="cursor-pointer outline-none hover:opacity-95"
                  >
                    {isSelected && (
                      <path
                        d="M0 -34 C31 -24 37 11 0 32 C-37 11 -31 -24 0 -34Z"
                        fill="none"
                        stroke="#F6F1E6"
                        strokeWidth="4.5"
                        opacity="0.98"
                      />
                    )}
                    <path
                      d="M0 -29 C27 -20 32 9 0 27 C-32 9 -27 -20 0 -29Z"
                      fill={palette.base}
                      stroke={isSelected ? '#4B3321' : '#1E3B27'}
                      strokeWidth={isSelected ? '2.2' : '1'}
                      strokeOpacity={isSelected ? '0.9' : '0.32'}
                    />
                    <path
                      d="M0 -23 L0 21 M0 -8 L13 -13 M0 -4 L-13 -10 M0 6 L12 0 M0 8 L-12 2"
                      stroke={palette.vein}
                      strokeWidth="0.9"
                      strokeOpacity="0.38"
                      fill="none"
                      aria-hidden="true"
                    />
                    <text
                      x="0"
                      y="1"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${-leaf.rotate})`}
                      fill={palette.text}
                      fontSize="9.2"
                      fontWeight="700"
                      letterSpacing="0.02em"
                    >
                      {leaf.name}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Ambient glow aura placed OUTSIDE interactive hit box so taps stay stable */}
            <circle
              cx={WAITING_LEAF.x}
              cy={WAITING_LEAF.y}
              r="66"
              fill="url(#waitingGlow)"
              className="animate-waiting-glow pointer-events-none"
              aria-hidden="true"
            />

            {/* 1 Glowing Empty Leaf — "Waiting for you" — opens Join Form */}
            <g
              transform={`translate(${WAITING_LEAF.x}, ${WAITING_LEAF.y}) rotate(${WAITING_LEAF.rotate}) scale(${WAITING_LEAF.scale})`}
              role="button"
              tabIndex={0}
              data-testid="waiting-leaf"
              aria-label="Waiting for you empty leaf. Tap to open the join form."
              onClick={onOpenJoinFromLeaf}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenJoinFromLeaf();
                }
              }}
              className="cursor-pointer outline-none"
            >
              <path
                d="M0 -34 C30 -23 36 10 0 31 C-36 10 -30 -23 0 -34Z"
                fill="#FFFDF2"
                stroke="#2E5639"
                strokeWidth="2.4"
                strokeDasharray="4 3"
              />
              <text
                x="0"
                y="-5"
                textAnchor="middle"
                fill="#1E3B27"
                fontSize="8.8"
                fontWeight="700"
              >
                Waiting
              </text>
              <text
                x="0"
                y="7"
                textAnchor="middle"
                fill="#1E3B27"
                fontSize="8.8"
                fontWeight="700"
              >
                for you
              </text>
            </g>
          </svg>

          {/* Compact interactive legend below the tree */}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-[#4B3321]/10 pt-3 text-xs text-[#62564B]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[#2F593A]" aria-hidden="true" />
              30 Member leaves
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full border border-dashed border-[#2E5639] bg-[#FFFDF5]" aria-hidden="true" />
              Glowing leaf: tap to join
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[#4B3321]" aria-hidden="true" />
              3 Village roots
            </span>
          </div>
        </div>

        {/* Selected Member Leaf Card */}
        <div
          className="mt-8 rounded-2xl border border-[#4B3321]/16 bg-[#FBF8F1]/92 p-6 shadow-xs sm:p-7"
          aria-live="polite"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#DCE5D5] text-[#1E3B27]">
                <Leaf className="h-6 w-6 stroke-[1.8]" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#6A4D35] tabular-nums">
                  Leaf {selectedLeaf.id} of {MEMBER_LEAVES.length} · {selectedLeaf.track}
                </p>
                <h3 className="font-display mt-0.5 text-2xl font-bold text-[#1E3B27]">
                  {selectedLeaf.name}
                </h3>
                <p className="mt-0.5 text-sm font-medium text-[#4B3321]">
                  {selectedLeaf.role} · {selectedLeaf.department} · {selectedLeaf.year}
                </p>
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#241C16]/88">
                  {selectedLeaf.contribution}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
              <button
                type="button"
                onClick={() => handleStepMember(-1)}
                aria-label="Previous member leaf"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#4B3321]/20 bg-[#F6F1E6] text-[#4B3321] transition-colors hover:border-[#2E5639] hover:text-[#1E3B27]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleStepMember(1)}
                aria-label="Next member leaf"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#4B3321]/20 bg-[#F6F1E6] text-[#4B3321] transition-colors hover:border-[#2E5639] hover:text-[#1E3B27]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#4B3321]/10 pt-4">
            <button
              type="button"
              onClick={() => setShowDirectory((prev) => !prev)}
              aria-expanded={showDirectory}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#2E5639] hover:text-[#1E3B27]"
            >
              {showDirectory ? 'Hide all 30 members' : 'Browse all 30 members'}
              {showDirectory ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenJoinFromLeaf}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#4B3321] underline decoration-[#4B3321]/35 underline-offset-4 hover:text-[#1E3B27]"
            >
              <Sprout className="h-4 w-4 text-[#2E5639]" aria-hidden="true" />
              Claim the “Waiting for you” leaf
            </button>
          </div>

          {showDirectory && (
            <div className="mt-4 grid grid-cols-2 gap-2 pt-1 sm:grid-cols-3 md:grid-cols-5">
              {MEMBER_LEAVES.map((leaf, idx) => {
                const active = idx === selectedLeafIndex;
                return (
                  <button
                    key={leaf.id}
                    type="button"
                    onClick={() => setSelectedLeafIndex(idx)}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-[#1E3B27] bg-[#1E3B27] text-[#F6F1E6]'
                        : 'border-[#4B3321]/14 bg-[#F6F1E6] text-[#241C16] hover:border-[#2E5639]/50'
                    }`}
                  >
                    <p className="truncate text-xs font-bold">{leaf.name}</p>
                    <p
                      className={`truncate text-[11px] ${
                        active ? 'text-[#DCE5D5]' : 'text-[#62564B]'
                      }`}
                    >
                      {leaf.role}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Village Roots Interactive Detail Panel */}
        <div className="mt-8 rounded-2xl border border-[#4B3321]/16 bg-[#EDE5D4]/72 p-6 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium text-[#6A4D35]">
                Rooted in adopted villages
              </p>
              <h3 className="font-display mt-0.5 text-2xl font-bold text-[#241C16]">
                {selectedVillage.name}
              </h3>
            </div>

            <div
              className="flex w-fit flex-wrap gap-1.5 self-start rounded-full bg-[#E2D8C3] p-1 sm:self-auto"
              role="group"
              aria-label="Select adopted village root"
            >
              {VILLAGE_ROOTS.map((village) => {
                const active = village.id === selectedVillageId;
                return (
                  <button
                    key={village.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedVillageId(village.id)}
                    className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#4B3321] text-[#F6F1E6] shadow-xs'
                        : 'text-[#4B3321] hover:bg-[#D7CCB5]'
                    }`}
                  >
                    {village.name}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-2 text-xs text-[#62564B]">{selectedVillage.clusterNote}</p>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div>
              <h4 className="font-display text-base font-bold text-[#4B3321]">
                What we found
              </h4>
              <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#241C16]/88">
                {selectedVillage.whatWeFound.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6A4D35]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-display text-base font-bold text-[#1E3B27]">
                What we did
              </h4>
              <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#241C16]/88">
                {selectedVillage.whatWeDid.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2E5639]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-display text-base font-bold text-[#4B3321]">
                What&apos;s left
              </h4>
              <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#241C16]/88">
                {selectedVillage.whatsLeft.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7EA074]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Required tagline below the tree */}
        <p className="font-display mt-12 text-center text-[clamp(1.45rem,3.4vw,2.2rem)] font-medium italic leading-snug text-[#4B3321] [text-wrap:balance]">
          {SITE_META.treeTagline}
        </p>
      </div>
    </section>
  );
}
