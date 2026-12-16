import {
  frame,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { PROFILE } from '../data/portfolio';
import { GitHubIcon, LeetCodeIcon, LinkedInIcon } from './BrandIcons';
import { MagneticLink, SectionRule } from './MotionPrimitives';

interface HeroSectionProps {
  fxEnabled: boolean;
}

export function HeroSection({ fxEnabled }: HeroSectionProps) {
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
    if (!fxEnabled || prefersReduced) return;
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
  }, [fxEnabled, prefersReduced]);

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
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 sm:flex-nowrap">
          <motion.p
            initial={{ opacity: 0, y: prefersReduced ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="font-mono text-xs tracking-[0.14em] text-[#B8B3A8] uppercase"
          >
            {PROFILE.location} <span className="mx-2 text-amber-400">/</span>{' '}
            {PROFILE.education} ({PROFILE.semester})
          </motion.p>

          <span
            ref={coordRef}
            aria-hidden="true"
            className="hidden shrink-0 whitespace-nowrap font-mono text-xs tracking-widest text-[#8A857C] tabular-nums md:inline"
          >
            X:0000 · Y:0000
          </span>
        </div>

        {/* Central Editorial Statement */}
        <div className="my-auto py-12 sm:py-16">
          <motion.div
            initial={{ opacity: 0, x: prefersReduced ? 0 : -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.06 }}
            className="mb-5 flex items-center gap-3"
          >
            <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
            <span className="font-mono text-xs tracking-[0.18em] text-amber-300 uppercase">
              {PROFILE.status}
            </span>
          </motion.div>

          {/* Masked kinetic headline */}
          <h1 className="font-display text-5xl leading-[0.98] font-bold tracking-tight text-[#F5F2EB] sm:text-7xl lg:text-[84px]">
            {firstNameWords.map((word, idx) => (
              <span key={word} className="inline-block overflow-hidden align-bottom">
                <motion.span
                  initial={{ y: prefersReduced ? 0 : '105%', opacity: prefersReduced ? 1 : 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 190,
                    damping: 24,
                    delay: prefersReduced ? 0 : 0.1 + idx * 0.1,
                  }}
                  className="inline-block"
                >
                  {word}
                </motion.span>
                {idx === 0 && <span className="inline-block w-3 sm:w-4" aria-hidden="false">{' '}</span>}
              </span>
            ))}
          </h1>

          {/* Editorial mix of geometric display + italic serif */}
          <motion.p
            initial={{ opacity: 0, y: prefersReduced ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 24, delay: 0.25 }}
            className="mt-7 max-w-3xl font-display text-2xl leading-[1.28] font-medium text-[#B8B3A8] sm:text-4xl lg:text-[40px]"
          >
            Engineering{' '}
            <span className="font-serif-editorial text-[#F5F2EB] text-3xl sm:text-5xl">
              resilient
            </span>{' '}
            backend systems, agent protocols, and{' '}
            <span className="font-serif-editorial text-amber-300 text-3xl sm:text-5xl">
              data-driven
            </span>{' '}
            pipelines.
          </motion.p>

          {/* Inline Core Languages */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.36 }}
            className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs tracking-wider text-[#8A857C] uppercase sm:text-sm"
          >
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
          </motion.div>
        </div>

        {/* Bottom Interactive Action Strip (Pure Typographic Links, Zero Cards) */}
        <div>
          <SectionRule className="mb-6" />
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-7">
              <MagneticLink
                href="#projects"
                fxEnabled={fxEnabled}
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
                fxEnabled={fxEnabled}
                className="group inline-flex min-h-[44px] items-center gap-2 border-b border-white/25 pb-1 font-mono text-sm font-medium text-[#B8B3A8] transition-colors hover:border-amber-400 hover:text-[#F5F2EB]"
              >
                <span>Get in Touch</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
        </div>
      </motion.div>
    </section>
  );
}
