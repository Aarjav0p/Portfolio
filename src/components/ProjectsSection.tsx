import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ChevronDown, ExternalLink } from 'lucide-react';
import { useId, useState } from 'react';
import { PROJECTS, type ProjectCategory } from '../data/portfolio';
import { GitHubIcon } from './BrandIcons';
import { type BuilderRoleId, DrawnBlock, useCursorSwarm } from './CursorSwarm';
import { SectionRule } from './MotionPrimitives';

const CATEGORIES: ProjectCategory[] = [
  'All',
  'Backend & Systems',
  'AI & Agents',
  'Data & ML',
];

const PROJECT_BUILDERS: BuilderRoleId[] = ['sys', 'api', 'core', 'arch'];

export function ProjectsSection() {
  const prefersReduced = useReducedMotion();
  const baseId = useId();
  const swarm = useCursorSwarm();
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [expandedId, setExpandedId] = useState<string>(PROJECTS[0].id);
  const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);

  const filtered =
    selectedCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) =>
          p.category.includes(selectedCategory as Exclude<ProjectCategory, 'All'>),
        );

  return (
    <section
      id="projects"
      className="relative scroll-mt-24 py-20 sm:scroll-mt-28 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <DrawnBlock
          id="projects-heading"
          sectionId="projects"
          builder="arch"
          actionLabel="drafting index"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.2em] text-amber-400 uppercase">
                05 // Selected Work
              </p>
              <h2 className="font-display mt-3 text-3xl font-bold text-[#F5F2EB] sm:text-5xl">
                Systems shipped &amp;{' '}
                <span className="font-serif-editorial text-amber-300">explored</span>
              </h2>
            </div>

            <LayoutGroup id="project-domain-tabs">
              <div
                role="tablist"
                aria-label="Filter projects by domain"
                className="flex flex-wrap gap-2 border-b border-white/10 pb-1"
              >
                {CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={(e) => {
                        setSelectedCategory(category);
                        const firstMatch =
                          category === 'All'
                            ? PROJECTS[0]
                            : PROJECTS.find((p) =>
                                p.category.includes(
                                  category as Exclude<ProjectCategory, 'All'>,
                                ),
                              );
                        if (firstMatch) setExpandedId(firstMatch.id);
                        swarm?.nudgeBuilderToElement('arch', e.currentTarget, 'filtering');
                      }}
                      className={`relative min-h-[38px] cursor-pointer px-3 py-1.5 font-mono text-xs transition-colors ${
                        active
                          ? 'text-amber-300'
                          : 'text-[#8A857C] hover:text-[#F5F2EB]'
                      }`}
                    >
                      <span>{category}</span>
                      {active && (
                        <motion.span
                          layoutId="projectTabUnderline"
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
        </DrawnBlock>

        {/* Full-bleed Cardless Project Index with Progressive Inline Architecture Reveal */}
        <div className="mt-12">
          <SectionRule />
          <LayoutGroup id="project-row-wash">
            <div className="divide-y divide-white/10 border-b border-white/10">
              {filtered.map((project, idx) => {
                const isExpanded = expandedId === project.id;
                const isHovered = hoveredRowId === project.id;
                const panelId = `${baseId}-proj-panel-${project.id}`;
                const btnId = `${baseId}-proj-btn-${project.id}`;
                const rowBuilder = PROJECT_BUILDERS[idx % PROJECT_BUILDERS.length];

                return (
                  <DrawnBlock
                    key={project.id}
                    id={`project-row-${project.id}`}
                    sectionId="projects"
                    builder={rowBuilder}
                    actionLabel={`wiring ${project.title}`}
                  >
                    <article
                      onMouseEnter={() => setHoveredRowId(project.id)}
                      onMouseLeave={() => setHoveredRowId(null)}
                      className="relative py-8 transition-colors sm:py-10"
                    >
                    {isHovered && (
                      <motion.div
                        layoutId="projectRowHighlight"
                        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-amber-400/[0.06] via-amber-400/[0.02] to-transparent"
                      />
                    )}

                    {/* Project Header Row */}
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                      <button
                        id={btnId}
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={panelId}
                        onClick={(e) => {
                          setExpandedId((prev) =>
                            prev === project.id ? '' : project.id,
                          );
                          swarm?.nudgeBuilderToElement(rowBuilder, e.currentTarget, 'inspecting');
                        }}
                        className="group flex flex-1 cursor-pointer items-start gap-5 text-left sm:items-baseline sm:gap-8"
                      >
                        <span className="font-mono text-sm font-semibold text-amber-400">
                          {project.index}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                            <h3 className="font-display text-2xl font-bold text-[#F5F2EB] transition-transform duration-200 group-hover:translate-x-1.5 sm:text-4xl">
                              {project.title}
                            </h3>
                            <span className="font-mono text-xs text-[#8A857C]">
                              {project.yearOrStatus}
                            </span>
                          </div>
                          <p className="mt-2 max-w-2xl text-base text-[#B8B3A8]">
                            {project.tagline}
                          </p>
                        </div>

                        <motion.span
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.22 }}
                          aria-hidden="true"
                          className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center text-[#B8B3A8] transition-colors group-hover:text-amber-300"
                        >
                          <ChevronDown className="h-5 w-5" />
                        </motion.span>
                      </button>

                      {/* Direct External Links */}
                      <div className="flex flex-wrap items-center gap-5 pl-9 sm:pl-12 lg:pl-0">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border-b border-amber-400/60 pb-0.5 font-mono text-xs font-medium text-amber-300 transition-colors hover:border-amber-300 hover:text-amber-200"
                          >
                            <span>{project.liveLabel ?? 'Live'}</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border-b border-white/20 pb-0.5 font-mono text-xs font-medium text-[#F5F2EB] transition-colors hover:border-amber-400 hover:text-amber-300"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" />
                          <span>GitHub</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    </div>

                    {/* Progressively Revealed Inline Architecture & Details */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={btnId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="mt-8 space-y-8 pl-0 sm:pl-12">
                            {/* Summary + Highlights */}
                            <div className="grid gap-8 border-t border-white/10 pt-7 lg:grid-cols-[1.05fr_0.95fr]">
                              <div>
                                <p className="font-mono text-[11px] tracking-[0.18em] text-[#8A857C] uppercase">
                                  Overview
                                </p>
                                <p className="mt-3 text-base leading-relaxed text-[#F5F2EB]">
                                  {project.summary}
                                </p>

                                {/* Inline Tech Stack Line */}
                                <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-xs text-amber-300">
                                  {project.tech.map((t, i) => (
                                    <span key={t} className="inline-flex items-center gap-3">
                                      <span>{t}</span>
                                      {i < project.tech.length - 1 && (
                                        <span aria-hidden="true" className="text-white/25">
                                          ·
                                        </span>
                                      )}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <p className="font-mono text-[11px] tracking-[0.18em] text-[#8A857C] uppercase">
                                  Engineering Details
                                </p>
                                <ul className="mt-3 space-y-2.5 border-l border-amber-400/35 pl-5">
                                  {project.highlights.map((bullet, idx) => (
                                    <li
                                      key={idx}
                                      className="text-sm leading-relaxed text-[#B8B3A8]"
                                    >
                                      {bullet}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            {/* Cardless Stepped Architecture Flow */}
                            <div className="border-t border-white/10 pt-7">
                              <p className="font-mono text-[11px] tracking-[0.18em] text-[#8A857C] uppercase">
                                Data &amp; Architecture Flow
                              </p>
                              <div className="mt-4 grid divide-y divide-white/10 sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
                                {project.pipeline.map((node, i) => (
                                  <motion.div
                                    key={node.step}
                                    initial={{ opacity: 0, y: prefersReduced ? 0 : 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                      duration: 0.28,
                                      delay: prefersReduced ? 0 : i * 0.06,
                                    }}
                                    className="py-4 sm:px-5 first:sm:pl-0 last:sm:pr-0"
                                  >
                                    <span className="font-mono text-xs font-semibold text-amber-400">
                                      STEP {node.step}
                                    </span>
                                    <h4 className="font-display mt-1.5 text-base font-semibold text-[#F5F2EB]">
                                      {node.label}
                                    </h4>
                                    <p className="mt-1.5 text-xs leading-relaxed text-[#B8B3A8]">
                                      {node.detail}
                                    </p>
                                  </motion.div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    </article>
                  </DrawnBlock>
                );
              })}
            </div>
          </LayoutGroup>
        </div>
      </div>
    </section>
  );
}
