import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { CRAFT_DOMAINS } from '../data/portfolio';
import { type BuilderRoleId, DrawnBlock, useCursorSwarm } from './CursorSwarm';
import { SectionRule } from './MotionPrimitives';

const ROW_BUILDERS: BuilderRoleId[] = ['sys', 'api', 'core'];

export function CraftSection() {
  const baseId = useId();
  const swarm = useCursorSwarm();
  const [expandedId, setExpandedId] = useState<string>(CRAFT_DOMAINS[0].index);

  return (
    <section
      id="craft"
      className="relative scroll-mt-24 py-20 sm:scroll-mt-28 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <DrawnBlock
          id="craft-heading"
          sectionId="craft"
          builder="arch"
          actionLabel="drafting craft"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.2em] text-amber-400 uppercase">
                03 // What I Do
              </p>
              <h2 className="font-display mt-3 text-3xl font-bold text-[#F5F2EB] sm:text-5xl">
                Three layers of{' '}
                <span className="font-serif-editorial text-amber-300">craft</span>
              </h2>
            </div>
            <p className="max-w-sm font-mono text-xs leading-relaxed text-[#8A857C]">
              Click any discipline row to progressively inspect core engineering principles.
            </p>
          </div>
        </DrawnBlock>

        <div className="mt-12">
          <SectionRule />
          <div className="divide-y divide-white/10 border-b border-white/10">
            {CRAFT_DOMAINS.map((domain, idx) => {
              const isOpen = expandedId === domain.index;
              const panelId = `${baseId}-panel-${domain.index}`;
              const btnId = `${baseId}-btn-${domain.index}`;
              const rowBuilder = ROW_BUILDERS[idx % ROW_BUILDERS.length];

              return (
                <DrawnBlock
                  key={domain.index}
                  id={`craft-row-${domain.index}`}
                  sectionId="craft"
                  builder={rowBuilder}
                  actionLabel={`building ${domain.index}`}
                >
                  <div className="group relative py-7 sm:py-9">
                  {/* Hover left accent indicator */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-6 left-0 w-[2px] transition-all duration-300 ${
                      isOpen
                        ? 'bg-amber-400 opacity-100'
                        : 'bg-amber-400/60 opacity-0 group-hover:opacity-100'
                    }`}
                  />

                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={(e) => {
                      setExpandedId((prev) =>
                        prev === domain.index ? '' : domain.index,
                      );
                      swarm?.nudgeBuilderToElement(rowBuilder, e.currentTarget, 'inspecting');
                    }}
                    className="flex w-full cursor-pointer items-start justify-between gap-6 pl-4 text-left sm:items-center sm:pl-6"
                  >
                    <div className="grid flex-1 gap-2 sm:grid-cols-[72px_1fr_auto] sm:items-baseline sm:gap-6">
                      <span className="font-mono text-sm font-medium text-amber-400">
                        {domain.index}
                      </span>
                      <h3 className="font-display text-2xl font-semibold text-[#F5F2EB] transition-transform duration-200 group-hover:translate-x-1.5 sm:text-3xl">
                        {domain.title}
                      </h3>
                      <span className="font-mono text-xs text-[#8A857C] sm:text-right">
                        {domain.subtitle}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center text-[#B8B3A8] transition-colors group-hover:text-amber-300"
                    >
                      {isOpen ? (
                        <Minus className="h-4 w-4" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={btnId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="grid gap-6 pt-6 pl-4 sm:grid-cols-[72px_1fr] sm:gap-6 sm:pl-6">
                          <div className="hidden sm:block" aria-hidden="true" />
                          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                            <p className="text-base leading-relaxed text-[#B8B3A8] sm:text-lg">
                              {domain.description}
                            </p>
                            <ul className="space-y-2.5 border-l border-white/10 pl-5">
                              {domain.principles.map((p) => (
                                <li
                                  key={p}
                                  className="font-mono text-xs leading-relaxed text-[#F5F2EB]"
                                >
                                  <span className="mr-2 text-amber-400" aria-hidden="true">
                                    →
                                  </span>
                                  {p}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  </div>
                </DrawnBlock>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
