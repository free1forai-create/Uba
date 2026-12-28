import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Compass,
  Droplets,
  HeartHandshake,
  Instagram,
  Leaf,
  Lightbulb,
  Mail,
  MessageSquare,
  Phone,
  Square,
  Users,
  ExternalLink,
} from 'lucide-react';
import {
  ABOUT_INTRO,
  ACTIVITIES_TIMELINE,
  CLUSTER_CONTEXT_NOTE,
  CONTACT_INFO,
  DEPARTMENT_FLOWCHART,
  ELIGIBILITY_CHECKLIST,
  FACULTY_COORDINATORS,
  MISSION_OBJECTIVES,
  OFFICE_BEARERS,
  RECRUITMENT_FLOWCHART,
  RESPONSIBILITIES_CHECKLIST,
  SITE_META,
  SOCIAL_INITIATIVES,
  SUPPORT_US,
  VILLAGE_ROOTS,
  VISION_MIND_MAP,
  MissionItem,
} from '../data/ubaData';
import { computeChecklistProgress } from '../utils/ubaLogic';

interface MoreAboutViewProps {
  onBack: () => void;
  onOpenJoin: () => void;
  onOpenSecretary: () => void;
}

function MissionIcon({ name }: { name: MissionItem['icon'] }) {
  const cls = 'h-5 w-5 text-[#2E5639] stroke-[1.8]';
  switch (name) {
    case 'compass':
      return <Compass className={cls} aria-hidden="true" />;
    case 'users':
      return <Users className={cls} aria-hidden="true" />;
    case 'droplets':
      return <Droplets className={cls} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={cls} aria-hidden="true" />;
    case 'lightbulb':
      return <Lightbulb className={cls} aria-hidden="true" />;
    case 'leaf':
    default:
      return <Leaf className={cls} aria-hidden="true" />;
  }
}

export function MoreAboutView({
  onBack,
  onOpenJoin,
  onOpenSecretary,
}: MoreAboutViewProps) {
  const [selectedVisionId, setSelectedVisionId] = useState<string>(VISION_MIND_MAP[0].id);
  const [expandedTracks, setExpandedTracks] = useState<string[]>([DEPARTMENT_FLOWCHART[0].id]);
  const [checkedEligibility, setCheckedEligibility] = useState<string[]>([]);
  const [checkedResp, setCheckedResp] = useState<string[]>([]);

  const selectedVision =
    VISION_MIND_MAP.find((node) => node.id === selectedVisionId) ?? VISION_MIND_MAP[0];

  const toggleTrack = (id: string) => {
    setExpandedTracks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleItem = (
    id: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const eligibilityProgress = computeChecklistProgress(
    checkedEligibility,
    ELIGIBILITY_CHECKLIST.length
  );
  const respProgress = computeChecklistProgress(
    checkedResp,
    RESPONSIBILITIES_CHECKLIST.length
  );

  // Mind map radial coordinates inside viewBox 0 0 760 440
  const mapCenterX = 380;
  const mapCenterY = 220;
  const mapRadiusX = 248;
  const mapRadiusY = 148;

  return (
    <div className="relative z-10 min-h-screen">
      {/* Compact sticky top bar (< 10% mobile height) */}
      <header className="sticky top-0 z-30 border-b border-[#4B3321]/14 bg-[#F6F1E6]/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full pr-3 text-sm font-semibold text-[#1E3B27] transition-colors hover:text-[#4B3321] focus-visible:outline-2 focus-visible:outline-[#2E5639] whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>

          <span className="font-display truncate text-base font-bold text-[#1E3B27]">
            {SITE_META.brandShort}
          </span>

          <button
            type="button"
            onClick={onOpenJoin}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-full bg-[#2E5639] px-4 py-1.5 text-xs font-semibold text-[#F6F1E6] transition-colors hover:bg-[#1E3B27] whitespace-nowrap"
          >
            Join us
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        {/* Intro */}
        <section aria-labelledby="about-title" className="max-w-3xl">
          <p className="text-xs font-medium tracking-[0.14em] text-[#6A4D35] uppercase">
            {ABOUT_INTRO.subheading}
          </p>
          <h1
            id="about-title"
            className="font-display mt-3 text-[clamp(2.25rem,5.5vw,3.75rem)] font-bold leading-[1.04] tracking-[-0.025em] text-[#1E3B27] [text-wrap:balance]"
          >
            {ABOUT_INTRO.heading}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#241C16]/88">
            {ABOUT_INTRO.description}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#62564B]">
            {SITE_META.programNote}
          </p>
        </section>

        {/* 1. Vision as a Clickable Mind Map */}
        <section
          aria-labelledby="vision-heading"
          className="mt-16 border-t border-[#4B3321]/14 pt-14"
        >
          <h2
            id="vision-heading"
            className="font-display text-2xl font-bold text-[#1E3B27] sm:text-3xl"
          >
            Vision Mind Map
          </h2>
          <p className="mt-2 text-sm text-[#62564B]">
            Select any branch around the center to read how our vision shapes field work.
          </p>

          <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="rounded-3xl border border-[#4B3321]/14 bg-[#F1EBDD]/78 p-3 sm:p-5 lg:col-span-7">
              <svg
                viewBox="0 0 760 440"
                className="mx-auto h-auto w-full select-none"
                role="img"
                aria-label="Interactive vision mind map with five clickable themes connected to UBA Vision"
              >
                {/* Connecting organic curved branches */}
                {VISION_MIND_MAP.map((node) => {
                  const rad = (node.angleDeg * Math.PI) / 180;
                  const nx = mapCenterX + Math.cos(rad) * mapRadiusX;
                  const ny = mapCenterY + Math.sin(rad) * mapRadiusY;
                  const active = node.id === selectedVisionId;
                  return (
                    <path
                      key={`line-${node.id}`}
                      d={`M${mapCenterX} ${mapCenterY} Q${(mapCenterX + nx) / 2} ${(mapCenterY + ny) / 2 - 18} ${nx} ${ny}`}
                      fill="none"
                      stroke={active ? '#2E5639' : '#6A4D35'}
                      strokeWidth={active ? '3.2' : '1.8'}
                      strokeOpacity={active ? '0.95' : '0.45'}
                    />
                  );
                })}

                {/* Center Vision Hub */}
                <g aria-hidden="true">
                  <circle
                    cx={mapCenterX}
                    cy={mapCenterY}
                    r="62"
                    fill="#1E3B27"
                    stroke="#F6F1E6"
                    strokeWidth="4"
                  />
                  <text
                    x={mapCenterX}
                    y={mapCenterY - 5}
                    textAnchor="middle"
                    fill="#F6F1E6"
                    fontSize="16"
                    fontWeight="700"
                    className="font-display"
                  >
                    UBA
                  </text>
                  <text
                    x={mapCenterX}
                    y={mapCenterY + 15}
                    textAnchor="middle"
                    fill="#DCE5D5"
                    fontSize="13"
                    fontWeight="500"
                  >
                    Vision
                  </text>
                </g>

                {/* Clickable Mind Map Nodes */}
                {VISION_MIND_MAP.map((node) => {
                  const rad = (node.angleDeg * Math.PI) / 180;
                  const nx = mapCenterX + Math.cos(rad) * mapRadiusX;
                  const ny = mapCenterY + Math.sin(rad) * mapRadiusY;
                  const active = node.id === selectedVisionId;
                  const words = node.label.split(' ');
                  return (
                    <g
                      key={node.id}
                      transform={`translate(${nx}, ${ny})`}
                      role="button"
                      tabIndex={0}
                      aria-label={`Vision theme: ${node.label}`}
                      aria-pressed={active}
                      onClick={() => setSelectedVisionId(node.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedVisionId(node.id);
                        }
                      }}
                      className="cursor-pointer outline-none"
                    >
                      <rect
                        x="-84"
                        y="-31"
                        width="168"
                        height="62"
                        rx="31"
                        fill={active ? '#2E5639' : '#FBF8F1'}
                        stroke={active ? '#1E3B27' : '#4B3321'}
                        strokeOpacity={active ? '1' : '0.28'}
                        strokeWidth={active ? '2' : '1.4'}
                      />
                      <text
                        x="0"
                        y={words.length > 1 ? '-4' : '4'}
                        textAnchor="middle"
                        fill={active ? '#F6F1E6' : '#241C16'}
                        fontSize="13.5"
                        fontWeight="700"
                      >
                        {words[0]}
                      </text>
                      {words.length > 1 && (
                        <text
                          x="0"
                          y="14"
                          textAnchor="middle"
                          fill={active ? '#DCE5D5' : '#4B3321'}
                          fontSize="12.5"
                          fontWeight="600"
                        >
                          {words.slice(1).join(' ')}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Compact accessible button strip for quick thumb switching on mobile */}
              <div className="mt-3 flex flex-wrap justify-center gap-1.5 lg:hidden">
                {VISION_MIND_MAP.map((node) => {
                  const active = node.id === selectedVisionId;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedVisionId(node.id)}
                      className={`min-h-[38px] rounded-full px-3 py-1 text-xs font-semibold ${
                        active
                          ? 'bg-[#2E5639] text-[#F6F1E6]'
                          : 'border border-[#4B3321]/20 bg-[#FBF8F1] text-[#4B3321]'
                      }`}
                    >
                      {node.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active node detail */}
            <div
              aria-live="polite"
              className="rounded-2xl border border-[#4B3321]/16 bg-[#FBF8F1]/92 p-6 lg:col-span-5"
            >
              <p className="text-xs font-medium text-[#6A4D35]">
                {selectedVision.subtitle}
              </p>
              <h3 className="font-display mt-1 text-2xl font-bold text-[#1E3B27]">
                {selectedVision.label}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#241C16]/88">
                {selectedVision.description}
              </p>
              <ul className="mt-4 space-y-2 border-t border-[#4B3321]/10 pt-4 text-sm text-[#4B3321]">
                {selectedVision.points.map((pt) => (
                  <li key={pt} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4F7D52]" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 2. Mission & Objectives */}
        <section
          aria-labelledby="mission-heading"
          className="mt-16 border-t border-[#4B3321]/14 pt-14"
        >
          <h2
            id="mission-heading"
            className="font-display text-2xl font-bold text-[#1E3B27] sm:text-3xl"
          >
            Mission & Objectives
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {MISSION_OBJECTIVES.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#4B3321]/14 bg-[#EDE5D4]/62 p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCE5D5]">
                  <MissionIcon name={item.icon} />
                </div>
                <h3 className="font-display mt-4 text-lg font-bold text-[#1E3B27]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#241C16]/82">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Faculty Coordinators & Office Bearers */}
        <section
          aria-labelledby="people-heading"
          className="mt-16 border-t border-[#4B3321]/14 pt-14"
        >
          <h2
            id="people-heading"
            className="font-display text-2xl font-bold text-[#1E3B27] sm:text-3xl"
          >
            Faculty Coordinators & Office Bearers
          </h2>
          <p className="mt-2 text-sm text-[#62564B]">
            Sample placeholder names only — update them in <span className="font-mono text-xs">src/data/ubaData.ts</span>.
          </p>

          <h3 className="mt-8 text-sm font-semibold text-[#6A4D35]">
            Faculty Coordinators
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {FACULTY_COORDINATORS.map((person) => (
              <article
                key={person.id}
                className="rounded-2xl border border-[#4B3321]/16 bg-[#FBF8F1]/92 p-6"
              >
                <p className="text-xs font-medium text-[#6A4D35]">
                  {person.department}
                </p>
                <h4 className="font-display mt-1 text-xl font-bold text-[#1E3B27]">
                  {person.name}
                </h4>
                <p className="text-sm font-medium text-[#4B3321]">
                  {person.designation}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[#62564B]">
                  {person.focus}
                </p>
              </article>
            ))}
          </div>

          <h3 className="mt-9 text-sm font-semibold text-[#6A4D35]">
            Student Office Bearers
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {OFFICE_BEARERS.map((person) => (
              <article
                key={person.id}
                className="rounded-2xl border border-[#4B3321]/14 bg-[#EDE5D4]/68 p-5"
              >
                <p className="text-xs font-medium text-[#6A4D35]">
                  {person.department}
                </p>
                <h4 className="font-display mt-1 text-xl font-bold text-[#1E3B27]">
                  {person.name}
                </h4>
                <p className="text-sm font-medium text-[#4B3321]">
                  {person.designation}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#62564B]">
                  {person.focus}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 4. Departments & Team Structure (Expandable Flowchart) */}
        <section
          aria-labelledby="structure-heading"
          className="mt-16 border-t border-[#4B3321]/14 pt-14"
        >
          <h2
            id="structure-heading"
            className="font-display text-2xl font-bold text-[#1E3B27] sm:text-3xl"
          >
            Departments & Team Structure
          </h2>
          <p className="mt-2 text-sm text-[#62564B]">
            Expand any student track branch to see beginner-friendly tasks and skills you build.
          </p>

          <div className="mt-8 flex flex-col items-center">
            {/* Root hierarchy nodes */}
            <div className="rounded-2xl border border-[#1E3B27] bg-[#1E3B27] px-6 py-3 text-center text-[#F6F1E6]">
              <p className="text-xs text-[#DCE5D5]">Institution Oversight</p>
              <p className="font-display text-base font-bold">RIT Faculty Coordinators</p>
            </div>

            <div className="h-6 w-px bg-[#4B3321]/40" aria-hidden="true" />

            <div className="rounded-2xl border border-[#4B3321]/28 bg-[#EDE5D4] px-6 py-3 text-center text-[#241C16]">
              <p className="text-xs text-[#6A4D35]">Chapter Coordination</p>
              <p className="font-display text-base font-bold">Secretary & Office Bearers</p>
            </div>

            <div className="h-6 w-px bg-[#4B3321]/40" aria-hidden="true" />
            <div className="hidden h-px w-[78%] bg-[#4B3321]/30 lg:block" aria-hidden="true" />

            {/* Expandable 4-track branches */}
            <div className="mt-0 grid w-full grid-cols-1 items-start gap-4 pt-3 sm:grid-cols-2 lg:grid-cols-4">
              {DEPARTMENT_FLOWCHART.map((track) => {
                const isExpanded = expandedTracks.includes(track.id);
                return (
                  <div
                    key={track.id}
                    className="flex flex-col rounded-2xl border border-[#4B3321]/16 bg-[#FBF8F1]/92"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTrack(track.id)}
                      aria-expanded={isExpanded}
                      className="flex min-h-[68px] w-full items-start justify-between gap-3 p-4 text-left transition-colors hover:bg-[#EDE5D4]/60 focus-visible:outline-2 focus-visible:outline-[#2E5639]"
                    >
                      <div>
                        <p className="text-[11px] font-medium text-[#6A4D35]">
                          {track.leadPlaceholder}
                        </p>
                        <p className="font-display mt-0.5 text-base font-bold text-[#1E3B27]">
                          {track.name}
                        </p>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-[#4B3321]" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-[#4B3321]" aria-hidden="true" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="border-t border-[#4B3321]/12 px-4 pt-3 pb-4 text-xs leading-relaxed text-[#241C16]/86">
                        <p>{track.summary}</p>
                        <p className="mt-3 font-semibold text-[#1E3B27]">
                          First-time tasks
                        </p>
                        <ul className="mt-1.5 space-y-1.5">
                          {track.beginnerTasks.map((task) => (
                            <li key={task} className="flex gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4F7D52]" aria-hidden="true" />
                              <span>{task}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-3 text-[11px] text-[#6A4D35]">
                          Skills: {track.skillsGained.join(' · ')}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Activities Timeline */}
        <section
          aria-labelledby="timeline-heading"
          className="mt-16 border-t border-[#4B3321]/14 pt-14"
        >
          <h2
            id="timeline-heading"
            className="font-display text-2xl font-bold text-[#1E3B27] sm:text-3xl"
          >
            Activities Timeline
          </h2>

          <ol className="mt-8 space-y-6 border-l border-[#4B3321]/25 pl-6 sm:pl-8">
            {ACTIVITIES_TIMELINE.map((item) => (
              <li key={item.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 -left-[31px] h-3 w-3 rounded-full border-2 border-[#F6F1E6] bg-[#2E5639] sm:-left-[39px]"
                />
                <p className="text-xs font-medium text-[#6A4D35]">{item.phase}</p>
                <h3 className="font-display mt-0.5 text-xl font-bold text-[#1E3B27]">
                  {item.title}
                </h3>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#241C16]/85">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* 6. Village Adoption & Social Initiatives */}
        <section
          aria-labelledby="villages-initiatives-heading"
          className="mt-16 border-t border-[#4B3321]/14 pt-14"
        >
          <h2
            id="villages-initiatives-heading"
            className="font-display text-2xl font-bold text-[#1E3B27] sm:text-3xl"
          >
            Village Adoption & Social Initiatives
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#62564B]">
            {CLUSTER_CONTEXT_NOTE}
          </p>

          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
            {VILLAGE_ROOTS.map((village) => (
              <article
                key={village.id}
                className="rounded-2xl border border-[#4B3321]/16 bg-[#EDE5D4]/72 p-6"
              >
                <h3 className="font-display text-xl font-bold text-[#4B3321]">
                  {village.name}
                </h3>
                <p className="mt-2 text-xs font-semibold text-[#1E3B27]">
                  Latest focus
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#241C16]/88">
                  {village.whatWeDid[0]}
                </p>
                <p className="mt-3 text-xs font-semibold text-[#6A4D35]">
                  Up next
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#62564B]">
                  {village.whatsLeft[0]}
                </p>
              </article>
            ))}
          </div>

          <h3 className="mt-10 text-sm font-semibold text-[#6A4D35]">
            Five Social Initiative Focus Areas
          </h3>
          <div className="mt-3 divide-y divide-[#4B3321]/14 border-y border-[#4B3321]/14">
            {SOCIAL_INITIATIVES.map((init) => (
              <div
                key={init.id}
                className="grid grid-cols-1 gap-2 py-5 md:grid-cols-12 md:items-baseline md:gap-6"
              >
                <h4 className="font-display text-lg font-bold text-[#1E3B27] md:col-span-4">
                  {init.title}
                </h4>
                <p className="text-sm leading-relaxed text-[#241C16]/86 md:col-span-5">
                  {init.summary}
                </p>
                <p className="text-xs text-[#6A4D35] md:col-span-3 md:text-right">
                  {init.sampleAction}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 7. Membership Eligibility & Responsibilities Checklists */}
        <section
          aria-labelledby="checklists-heading"
          className="mt-16 border-t border-[#4B3321]/14 pt-14"
        >
          <h2
            id="checklists-heading"
            className="font-display text-2xl font-bold text-[#1E3B27] sm:text-3xl"
          >
            Membership Checklists
          </h2>
          <p className="mt-2 text-sm text-[#62564B]">
            Tap items below as a quick self-check before attending an open briefing.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Eligibility */}
            <div className="rounded-2xl border border-[#4B3321]/16 bg-[#FBF8F1]/92 p-6">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-[#1E3B27]">
                  Eligibility
                </h3>
                <span className="text-xs font-semibold text-[#6A4D35] tabular-nums">
                  {eligibilityProgress.count}/{ELIGIBILITY_CHECKLIST.length} checked
                </span>
              </div>
              <ul className="mt-4 space-y-2">
                {ELIGIBILITY_CHECKLIST.map((item) => {
                  const checked = checkedEligibility.includes(item.id);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => toggleItem(item.id, setCheckedEligibility)}
                        className="flex min-h-[44px] w-full items-start gap-3 rounded-xl px-2 py-2 text-left text-sm transition-colors hover:bg-[#EDE5D4]/65"
                      >
                        {checked ? (
                          <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#2E5639]" aria-hidden="true" />
                        ) : (
                          <Square className="mt-0.5 h-5 w-5 shrink-0 text-[#6A4D35]" aria-hidden="true" />
                        )}
                        <span className={checked ? 'text-[#1E3B27] font-medium' : 'text-[#241C16]/88'}>
                          {item.text}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Responsibilities */}
            <div className="rounded-2xl border border-[#4B3321]/16 bg-[#FBF8F1]/92 p-6">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-[#1E3B27]">
                  Member Responsibilities
                </h3>
                <span className="text-xs font-semibold text-[#6A4D35] tabular-nums">
                  {respProgress.count}/{RESPONSIBILITIES_CHECKLIST.length} checked
                </span>
              </div>
              <ul className="mt-4 space-y-2">
                {RESPONSIBILITIES_CHECKLIST.map((item) => {
                  const checked = checkedResp.includes(item.id);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => toggleItem(item.id, setCheckedResp)}
                        className="flex min-h-[44px] w-full items-start gap-3 rounded-xl px-2 py-2 text-left text-sm transition-colors hover:bg-[#EDE5D4]/65"
                      >
                        {checked ? (
                          <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#2E5639]" aria-hidden="true" />
                        ) : (
                          <Square className="mt-0.5 h-5 w-5 shrink-0 text-[#6A4D35]" aria-hidden="true" />
                        )}
                        <span className={checked ? 'text-[#1E3B27] font-medium' : 'text-[#241C16]/88'}>
                          {item.text}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* 8. Recruitment Flowchart */}
        <section
          aria-labelledby="recruitment-heading"
          className="mt-16 border-t border-[#4B3321]/14 pt-14"
        >
          <h2
            id="recruitment-heading"
            className="font-display text-2xl font-bold text-[#1E3B27] sm:text-3xl"
          >
            Recruitment Flowchart
          </h2>

          <div className="mt-8 flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
            {RECRUITMENT_FLOWCHART.map((stage, idx) => (
              <div key={stage.step} className="flex flex-1 flex-col items-center gap-3 lg:flex-row">
                <div className="h-full w-full flex-1 rounded-2xl border border-[#4B3321]/16 bg-[#EDE5D4]/75 p-5">
                  <p className="text-xs font-semibold text-[#6A4D35] tabular-nums">
                    Step {stage.step}
                  </p>
                  <h3 className="font-display mt-1 text-lg font-bold text-[#1E3B27]">
                    {stage.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#241C16]/85">
                    {stage.description}
                  </p>
                </div>
                {idx < RECRUITMENT_FLOWCHART.length - 1 && (
                  <div className="flex shrink-0 items-center justify-center text-[#4B3321]/65" aria-hidden="true">
                    <ArrowDown className="h-5 w-5 lg:hidden" />
                    <ArrowRight className="hidden h-5 w-5 lg:block" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 9 & 10. Contact & Social Media Links */}
        <section
          id="contact-section"
          aria-labelledby="contact-heading"
          className="mt-16 border-t border-[#4B3321]/14 pt-14"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#4B3321]/16 bg-[#FBF8F1]/92 p-6 sm:p-7 lg:col-span-7">
              <h2
                id="contact-heading"
                className="font-display text-2xl font-bold text-[#1E3B27] sm:text-3xl"
              >
                Contact
              </h2>
              <p className="mt-2 text-sm text-[#62564B]">
                {CONTACT_INFO.campusLocation}
              </p>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-center gap-3 text-[#241C16]">
                  <Phone className="h-4 w-4 text-[#2E5639]" aria-hidden="true" />
                  <dt className="sr-only">Phone</dt>
                  <dd className="font-medium tabular-nums">{CONTACT_INFO.phoneDisplay}</dd>
                </div>
                <div className="flex items-center gap-3 text-[#241C16]">
                  <Instagram className="h-4 w-4 text-[#2E5639]" aria-hidden="true" />
                  <dt className="sr-only">Instagram ID</dt>
                  <dd className="font-medium">Instagram: {CONTACT_INFO.instagramHandle}</dd>
                </div>
                <div className="flex items-center gap-3 text-[#241C16]">
                  <Mail className="h-4 w-4 text-[#2E5639]" aria-hidden="true" />
                  <dt className="sr-only">Email</dt>
                  <dd>
                    <a
                      href={`mailto:${CONTACT_INFO.email}`}
                      className="font-medium underline underline-offset-4 hover:text-[#1E3B27]"
                    >
                      {CONTACT_INFO.email}
                    </a>
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onOpenSecretary}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#2E5639] px-6 py-2.5 text-sm font-semibold text-[#F6F1E6] transition-colors hover:bg-[#1E3B27]"
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  Message now
                </button>
                <a
                  href={CONTACT_INFO.phoneHref}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#4B3321]/28 bg-[#F6F1E6] px-6 py-2.5 text-sm font-semibold text-[#4B3321] transition-colors hover:bg-[#EDE5D4]"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-[#4B3321]/16 bg-[#EDE5D4]/72 p-6 sm:p-7 lg:col-span-5">
              <h2 className="font-display text-2xl font-bold text-[#1E3B27]">
                Social Media
              </h2>
              <p className="mt-2 text-xs text-[#62564B]">
                Placeholder handles — replace links inside <span className="font-mono">src/data/ubaData.ts</span>.
              </p>
              <ul className="mt-5 divide-y divide-[#4B3321]/12">
                {CONTACT_INFO.socialLinks.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      target={social.href.startsWith('http') ? '_blank' : undefined}
                      rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="flex min-h-[48px] items-center justify-between gap-3 py-2 text-sm transition-colors hover:text-[#1E3B27]"
                    >
                      <span>
                        <span className="font-semibold text-[#241C16]">{social.label}</span>
                        <span className="text-[#6A4D35]"> · {social.handle}</span>
                      </span>
                      <ExternalLink className="h-4 w-4 shrink-0 text-[#4B3321]/70" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 11. Support Us — Donations open soon (no payment) */}
        <section
          aria-labelledby="support-heading"
          className="mt-16 border-t border-[#4B3321]/14 pt-14"
        >
          <div className="rounded-3xl border border-[#2E5639]/22 bg-[#DCE5D5]/50 px-6 py-10 text-center sm:px-10">
            <HeartHandshake
              className="mx-auto h-9 w-9 text-[#2E5639] stroke-[1.7]"
              aria-hidden="true"
            />
            <h2
              id="support-heading"
              className="font-display mt-3 text-2xl font-bold text-[#1E3B27] sm:text-3xl"
            >
              {SUPPORT_US.heading}
            </h2>
            <p className="mt-2 text-base font-semibold text-[#4B3321]">
              {SUPPORT_US.status}
            </p>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#241C16]/82">
              {SUPPORT_US.description}
            </p>
          </div>
        </section>
      </main>

      <footer className="mt-12 border-t border-[#4B3321]/14 px-5 py-10 text-center sm:px-8">
        <p className="text-sm font-medium text-[#4B3321]">
          {SITE_META.footerDisclaimer}
        </p>
        <p className="mt-1 text-xs text-[#62564B]">
          {SITE_META.brandFull} · {SITE_META.institution}
        </p>
      </footer>
    </div>
  );
}
