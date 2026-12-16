import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { useState } from 'react';
import { MARQUEE_TOKENS, SKILLS, type SkillEntry } from '../data/portfolio';
import { MaskedReveal, SectionRule } from './MotionPrimitives';

type StackFilter = 'All' | SkillEntry['group'];
const FILTERS: StackFilter[] = ['All', 'Languages', 'Backend & Data', 'AI & Tooling'];

export function StackSection() {
  const prefersReduced = useReducedMotion();
  const [filter, setFilter] = useState<StackFilter>('All');
  const [hoveredName, setHoveredName] = useState<string>(SKILLS[0].name);
  const [marqueePaused, setMarqueePaused] = useState(false);

  const visibleSkills =
    filter === 'All' ? SKILLS : SKILLS.filter((s) => s.group === filter);

  return (
    <section
      id="stack"
      className="relative scroll-mt-24 py-20 sm:scroll-mt-28 sm:py-28"
    >
      {/* Continuous Kinetic Tech Ribbon (with WCAG pause control) */}
      <div className="mb-16 border-y border-white/10 bg-white/[0.015] py-3.5">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 sm:px-8">
          <button
            type="button"
            onClick={() => setMarqueePaused((p) => !p)}
            aria-label={marqueePaused ? 'Play stack ticker' : 'Pause stack ticker'}
            className="flex min-h-[36px] min-w-[36px] shrink-0 cursor-pointer items-center justify-center border border-white/15 text-[#B8B3A8] transition-colors hover:border-amber-400/60 hover:text-amber-300"
          >
            {marqueePaused ? (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <div
            className="relative flex-1 overflow-hidden"
            onMouseEnter={() => setMarqueePaused(true)}
            onMouseLeave={() => setMarqueePaused(false)}
          >
            <div
              className={`flex w-max items-center gap-8 font-mono text-xs tracking-[0.22em] text-[#8A857C] ${
                !prefersReduced && !marqueePaused ? 'animate-marquee-slow' : ''
              }`}
            >
              {[...MARQUEE_TOKENS, ...MARQUEE_TOKENS].map((token, i) => (
                <span key={`${token}-${i}`} className="flex items-center gap-8 whitespace-nowrap">
                  <span className={i % 3 === 0 ? 'text-[#F5F2EB]' : undefined}>
                    {token}
                  </span>
                  <span aria-hidden="true" className="text-amber-400/60">
                    /
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <MaskedReveal>
            <p className="font-mono text-xs tracking-[0.2em] text-amber-400 uppercase">
              04 // Technical Arsenal
            </p>
            <h2 className="font-display mt-3 text-3xl font-bold text-[#F5F2EB] sm:text-5xl">
              Tools &amp;{' '}
              <span className="font-serif-editorial text-amber-300">languages</span>
            </h2>
          </MaskedReveal>

          <LayoutGroup id="stack-filter-group">
            <div
              role="tablist"
              aria-label="Filter technical stack"
              className="flex flex-wrap gap-2 border-b border-white/10 pb-1"
            >
              {FILTERS.map((item) => {
                const active = filter === item;
                return (
                  <button
                    key={item}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setFilter(item);
                      const nextFirst =
                        item === 'All'
                          ? SKILLS[0]
                          : SKILLS.find((s) => s.group === item);
                      if (nextFirst) setHoveredName(nextFirst.name);
                    }}
                    className={`relative min-h-[38px] cursor-pointer px-3 py-1.5 font-mono text-xs transition-colors ${
                      active ? 'text-amber-300' : 'text-[#8A857C] hover:text-[#F5F2EB]'
                    }`}
                  >
                    <span>{item}</span>
                    {active && (
                      <motion.span
                        layoutId="stackTabUnderline"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-x-1 -bottom-[5px] h-[2px] bg-amber-400"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        {/* Cardless Interactive Typographic Table */}
        <div className="mt-10">
          <SectionRule />
          <div className="hidden grid-cols-[1.1fr_1fr_1.4fr_1.2fr] gap-4 border-b border-white/10 py-3 font-mono text-[11px] tracking-[0.18em] text-[#8A857C] uppercase md:grid">
            <span>Technology</span>
            <span>Role</span>
            <span>Applied In</span>
            <span>Notes</span>
          </div>

          <LayoutGroup id="stack-row-hover">
            <ul className="divide-y divide-white/10 border-b border-white/10">
              {visibleSkills.map((skill) => {
                const active = hoveredName === skill.name;
                return (
                  <li key={skill.name}>
                    <button
                      type="button"
                      onMouseEnter={() => setHoveredName(skill.name)}
                      onFocus={() => setHoveredName(skill.name)}
                      onClick={() => setHoveredName(skill.name)}
                      className="relative grid w-full cursor-pointer gap-2 py-4 text-left transition-colors md:grid-cols-[1.1fr_1fr_1.4fr_1.2fr] md:items-baseline md:gap-4 md:py-5"
                    >
                      {active && (
                        <motion.span
                          layoutId="stackRowGlow"
                          transition={{ type: 'spring', stiffness: 350, damping: 32 }}
                          className="pointer-events-none absolute inset-0 -z-10 bg-amber-400/[0.06]"
                        />
                      )}

                      <span
                        className={`font-display text-lg font-semibold transition-transform duration-150 ${
                          active
                            ? 'translate-x-1 text-amber-300'
                            : 'text-[#F5F2EB]'
                        }`}
                      >
                        {skill.name}
                      </span>

                      <span className="font-mono text-xs text-[#B8B3A8]">
                        {skill.role}
                      </span>

                      <span className="font-mono text-xs text-[#8A857C]">
                        {skill.usedIn}
                      </span>

                      <span className="text-sm leading-relaxed text-[#B8B3A8]">
                        <AnimatePresence mode="wait">
                          <motion.span
                            key={`${skill.name}-${active ? 'active' : 'rest'}`}
                            initial={{ opacity: 0.7 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.15 }}
                          >
                            {skill.detail}
                          </motion.span>
                        </AnimatePresence>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </LayoutGroup>
        </div>
      </div>
    </section>
  );
}
