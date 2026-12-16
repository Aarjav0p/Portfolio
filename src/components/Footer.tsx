import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { useState } from 'react';
import { PROFILE } from '../data/portfolio';

export function Footer() {
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();
  const [showTop, setShowTop] = useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const visible = latest > 520;
    if (visible !== showTop) setShowTop(visible);
  });

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <>
      <footer className="border-t border-white/10 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-8">
          <div className="font-mono text-xs text-[#8A857C]">
            <span className="text-[#F5F2EB]">{PROFILE.name}</span> · {PROFILE.education} ·{' '}
            {PROFILE.location}
          </div>

          <div className="flex flex-wrap items-center gap-6 font-mono text-xs text-[#8A857C]">
            <a href="#intro" className="cursor-pointer transition-colors hover:text-amber-300">
              01 Intro
            </a>
            <a href="#identity" className="cursor-pointer transition-colors hover:text-amber-300">
              02 Identity
            </a>
            <a href="#craft" className="cursor-pointer transition-colors hover:text-amber-300">
              03 Craft
            </a>
            <a href="#stack" className="cursor-pointer transition-colors hover:text-amber-300">
              04 Stack
            </a>
            <a href="#projects" className="cursor-pointer transition-colors hover:text-amber-300">
              05 Projects
            </a>
            <a href="#contact" className="cursor-pointer transition-colors hover:text-amber-300">
              06 Contact
            </a>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            whileHover={prefersReduced ? undefined : { y: -2 }}
            whileTap={prefersReduced ? undefined : { scale: 0.94 }}
            className="fixed right-5 bottom-5 z-30 flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center border border-amber-400/50 bg-[#09090B]/90 text-amber-300 backdrop-blur-md transition-colors hover:border-amber-300 hover:text-amber-200"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
