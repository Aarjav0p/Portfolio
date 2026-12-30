import {
  frame,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowDown, ArrowUpRight, FileText } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { PROFILE } from '../data/portfolio';
import { GitHubIcon, LeetCodeIcon, LinkedInIcon } from './BrandIcons';
import { DrawnBlock } from './CursorSwarm';
import { MagneticLink, SectionRule } from './MotionPrimitives';

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const coordRef = useRef<HTMLSpanElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const heroY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);

  // Live pointer coordinate HUD (DOM mutation inside frame.read avoids React re-renders)
  useEffect(() => {
    if (prefersReduced) return;
    const handleMove = (event: PointerEvent) => {
      const { clientX, clientY } = event;
      frame.read(() => {
        if (coordRef.current) {
          coordRef.current.textContent = `X:${String(Math.round(clientX)).padStart(4, '0')} · Y:${String(Math.round(clientY)).padStart(4, '0')}`;
        }
      });
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [prefersReduced]);

  const firstNameWords = ['Aarjav', 'Patriya'];

  return (
    <section
      ref={sectionRef}
      id="intro"
      className="relative flex min-h-[92dvh] scroll-mt-20 flex-col justify-between pt-28 pb-12 sm:pt-36 sm:pb-16"
    >
      {/* Subtle warm radial atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 right-0 -z-10 h-[440px] w-[440px] rounded-full bg-amber-500/[0.06] blur-[130px]"
      />

      <motion.div
        style={prefersReduced ? undefined : { y: heroY, opacity: heroOpacity }}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-4 sm:px-8"
      >
        {/* Top Metadata Band (No Cards) */}
        <DrawnBlock
          id="intro-header"
          sectionId="intro"
          builder="arch"
          actionLabel="drafting header"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 sm:flex-nowrap">
            <p className="font-mono text-xs tracking-[0.14em] text-[#B8B3A8] uppercase">
              {PROFILE.location} <span className="mx-2 text-amber-400">/</span>{' '}
              {PROFILE.education} ({PROFILE.semester})
            </p>

            <span
              ref={coordRef}
              aria-hidden="true"
              className="hidden shrink-0 whitespace-nowrap font-mono text-xs tracking-widest text-[#8A857C] tabular-nums md:inline"
            >
              X:0000 · Y:0000
            </span>
          </div>
        </DrawnBlock>

        {/* Central Editorial Statement */}
        <div className="my-auto py-12 sm:py-16">
          <DrawnBlock
            id="intro-h1"
            sectionId="intro"
            builder="sys"
            actionLabel="drawing h1"
          >
            <div className="mb-5 flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
              <span className="font-mono text-xs tracking-[0.18em] text-amber-300 uppercase">
                {PROFILE.status}
              </span>
            </div>

            <h1 className="font-display text-5xl leading-[0.98] font-bold tracking-tight text-[#F5F2EB] sm:text-7xl lg:text-[84px]">
              {firstNameWords.map((word, idx) => (
                <span key={word} className="inline-block align-bottom">
                  <span>{word}</span>
                  {idx === 0 && <span className="inline-block w-3 sm:w-4">{' '}</span>}
                </span>
              ))}
            </h1>
          </DrawnBlock>

          <DrawnBlock
            id="intro-statement"
            sectionId="intro"
            builder="api"
            actionLabel="setting type"
          >
            <p className="mt-7 max-w-3xl font-display text-2xl leading-[1.28] font-medium text-[#B8B3A8] sm:text-4xl lg:text-[40px]">
              Engineering{' '}
              <span className="font-serif-editorial text-[#F5F2EB] text-3xl sm:text-5xl">
                resilient
              </span>{' '}
              backend systems, agent protocols, and{' '}
              <span className="font-serif-editorial text-amber-300 text-3xl sm:text-5xl">
                data-driven
              </span>{' '}
              pipelines.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs tracking-wider text-[#8A857C] uppercase sm:text-sm">
              <span className="text-[#F5F2EB]">Python</span>
              <span aria-hidden="true" className="text-amber-400">
                —
              </span>
              <span className="text-[#F5F2EB]">MySQL</span>
              <span aria-hidden="true" className="text-amber-400">
                —
              </span>
              <span className="text-[#F5F2EB]">C++</span>
              <span aria-hidden="true" className="text-amber-400">
                —
              </span>
              <span>FastAPI · PostgreSQL · MCP</span>
            </div>
          </DrawnBlock>
        </div>

        {/* Bottom Interactive Action Strip (Pure Typographic Links, Zero Cards) */}
        <DrawnBlock
          id="intro-actions"
          sectionId="intro"
          builder="core"
          actionLabel="wiring links"
        >
          <SectionRule className="mb-6" />
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-7">
              <MagneticLink
                href="#projects"
                className="group inline-flex min-h-[44px] items-center gap-2 border-b border-amber-400 pb-1 font-mono text-sm font-medium text-[#F5F2EB] transition-colors hover:text-amber-300"
              >
                <span>Explore Selected Work</span>
                <ArrowDown
                  className="h-4 w-4 text-amber-400 transition-transform duration-200 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </MagneticLink>

              <MagneticLink
                href="#contact"
                className="group inline-flex min-h-[44px] items-center gap-2 border-b border-white/25 pb-1 font-mono text-sm font-medium text-[#B8B3A8] transition-colors hover:border-amber-400 hover:text-[#F5F2EB]"
              >
                <span>Get in Touch</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </MagneticLink>

              <MagneticLink
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[44px] items-center gap-2 border-b border-white/25 pb-1 font-mono text-sm font-medium text-[#B8B3A8] transition-colors hover:border-amber-400 hover:text-amber-300"
              >
                <FileText className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span>Resume</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </MagneticLink>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              {[
                { label: 'GitHub', href: PROFILE.githubUrl, icon: <GitHubIcon className="h-4 w-4" /> },
                { label: 'LinkedIn', href: PROFILE.linkedinUrl, icon: <LinkedInIcon className="h-4 w-4" /> },
                { label: 'LeetCode', href: PROFILE.leetcodeUrl, icon: <LeetCodeIcon className="h-4 w-4" /> },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 font-mono text-xs text-[#B8B3A8] transition-colors hover:text-amber-300"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          </div>
        </DrawnBlock>
      </motion.div>
    </section>
  );
}
