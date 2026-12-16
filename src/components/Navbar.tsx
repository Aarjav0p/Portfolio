import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { Menu, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export type NavSectionId = 'intro' | 'identity' | 'craft' | 'stack' | 'projects' | 'contact';

interface NavbarProps {
  activeSection: NavSectionId;
  fxEnabled: boolean;
  onToggleFx: () => void;
}

const NAV_ITEMS: { id: NavSectionId; num: string; label: string; href: string }[] = [
  { id: 'intro', num: '01', label: 'Intro', href: '#intro' },
  { id: 'identity', num: '02', label: 'Identity', href: '#identity' },
  { id: 'craft', num: '03', label: 'Craft', href: '#craft' },
  { id: 'stack', num: '04', label: 'Stack', href: '#stack' },
  { id: 'projects', num: '05', label: 'Projects', href: '#projects' },
  { id: 'contact', num: '06', label: 'Contact', href: '#contact' },
];

export function Navbar({ activeSection, fxEnabled, onToggleFx }: NavbarProps) {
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
        </nav>

        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            onClick={onToggleFx}
            aria-pressed={fxEnabled}
            aria-label={
              fxEnabled
                ? 'Disable reactive pointer and click effects'
                : 'Enable reactive pointer and click effects'
            }
            whileTap={prefersReduced ? undefined : { scale: 0.94 }}
            className={`flex min-h-[38px] cursor-pointer items-center gap-1.5 border-b px-2 py-1 font-mono text-[11px] tracking-wider uppercase transition-colors ${
              fxEnabled
                ? 'border-amber-400/70 text-amber-300 hover:text-amber-200'
                : 'border-white/15 text-[#8A857C] hover:text-[#F5F2EB]'
            }`}
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>FX {fxEnabled ? 'ON' : 'OFF'}</span>
          </motion.button>

          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center text-[#F5F2EB] transition-colors hover:text-amber-300 lg:hidden"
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
                      onClick={() => setMobileOpen(false)}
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
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
