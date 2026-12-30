import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';

export type NavSectionId = 'intro' | 'identity' | 'craft' | 'stack' | 'projects' | 'contact';

interface NavbarProps {
  activeSection: NavSectionId;
}

const NAV_ITEMS: { id: NavSectionId; num: string; label: string; href: string }[] = [
  { id: 'intro', num: '01', label: 'Intro', href: '#intro' },
  { id: 'identity', num: '02', label: 'Identity', href: '#identity' },
  { id: 'craft', num: '03', label: 'Craft', href: '#craft' },
  { id: 'stack', num: '04', label: 'Stack', href: '#stack' },
  { id: 'projects', num: '05', label: 'Projects', href: '#projects' },
  { id: 'contact', num: '06', label: 'Contact', href: '#contact' },
];

export function Navbar({ activeSection }: NavbarProps) {
  const prefersReduced = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
    skipInitialAnimation: true,
  });

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 24;
    if (next !== scrolled) setScrolled(next);
  });

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const handleMobileNavigate = (
    event: MouseEvent<HTMLAnchorElement>,
    item: (typeof NAV_ITEMS)[number],
  ) => {
    event.preventDefault();
    setMobileOpen(false);
    const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth';
    // Defer scrolling slightly so collapsing the drawer doesn't cancel anchor scroll on mobile browsers
    window.setTimeout(() => {
      if (item.id === 'intro') {
        window.scrollTo({ top: 0, behavior });
      } else {
        document.getElementById(item.id)?.scrollIntoView({ behavior, block: 'start' });
      }
      window.history.replaceState(null, '', item.href);
    }, 60);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-[#09090B]/92 backdrop-blur-md'
          : 'border-b border-white/5 bg-[#09090B]/55 backdrop-blur-sm'
      }`}
    >
      {/* Top scroll hairline */}
      <motion.div
        aria-hidden="true"
        className="h-[2px] w-full origin-left bg-amber-400"
        style={{ scaleX }}
      />

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
        <a
          href="#intro"
          className="group flex min-h-[40px] cursor-pointer items-center gap-2.5 font-mono text-xs font-medium tracking-widest text-[#F5F2EB] uppercase transition-colors hover:text-amber-300"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-amber-400 transition-transform duration-200 group-hover:scale-125"
          />
          <span>Aarjav Patriya</span>
        </a>

        {/* Desktop hairline navigation */}
        <nav aria-label="Primary" className="hidden items-center lg:flex">
          <LayoutGroup id="editorial-nav">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const active = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      aria-current={active ? 'location' : undefined}
                      className={`relative flex min-h-[40px] cursor-pointer items-center gap-1.5 px-3 py-1.5 font-mono text-xs transition-colors ${
                        active
                          ? 'text-amber-300'
                          : 'text-[#B8B3A8] hover:text-[#F5F2EB]'
                      }`}
                    >
                      <span className="text-[10px] text-[#8A857C]">{item.num}</span>
                      <span>{item.label}</span>
                      {active && (
                        <motion.span
                          layoutId="activeSectionUnderline"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          className="absolute inset-x-3 bottom-0.5 h-[1.5px] bg-amber-400"
                        />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </LayoutGroup>

          <a
            href={PROFILE.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group ml-3 flex min-h-[40px] cursor-pointer items-center gap-1 border-l border-white/15 pl-5 font-mono text-xs font-medium text-amber-300 transition-colors hover:text-amber-200"
          >
            <span>Resume</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </nav>

        <div className="flex items-center lg:hidden">
          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center text-[#F5F2EB] transition-colors hover:text-amber-300"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Full-width mobile slide-down menu (cardless) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-nav-panel"
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-white/10 bg-[#09090B]/95 lg:hidden"
          >
            <ul className="mx-auto max-w-6xl divide-y divide-white/10 px-4 py-2 sm:px-8">
              {NAV_ITEMS.map((item) => {
                const active = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      onClick={(event) => handleMobileNavigate(event, item)}
                      aria-current={active ? 'location' : undefined}
                      className={`flex min-h-[46px] cursor-pointer items-center justify-between py-2.5 font-mono text-sm ${
                        active ? 'text-amber-300' : 'text-[#B8B3A8] hover:text-[#F5F2EB]'
                      }`}
                    >
                      <span>
                        <span className="mr-3 text-xs text-[#8A857C]">{item.num}</span>
                        {item.label}
                      </span>
                      {active && <span className="text-xs text-amber-400">ACTIVE</span>}
                    </a>
                  </li>
                );
              })}
              <li>
                <a
                  href={PROFILE.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[46px] cursor-pointer items-center justify-between py-2.5 font-mono text-sm font-medium text-amber-300 hover:text-amber-200"
                >
                  <span>Resume (PDF)</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
