import {
  AnimatePresence,
  frame,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

interface FxProps {
  fxEnabled: boolean;
}

const POINTER_SPRING = { stiffness: 210, damping: 30, mass: 0.55 };
const MAGNET_SPRING = { stiffness: 340, damping: 24, mass: 0.42 };

/**
 * Viewport-wide molten amber pointer spotlight + subtle masked dot matrix on fine pointers.
 */
export function PointerField({ fxEnabled }: FxProps) {
  const prefersReduced = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);

  const rawX = useMotionValue(-600);
  const rawY = useMotionValue(-600);
  const smoothX = useSpring(rawX, POINTER_SPRING);
  const smoothY = useSpring(rawY, POINTER_SPRING);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const sync = () => setFinePointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!fxEnabled || prefersReduced || !finePointer) return;

    const handleMove = (event: PointerEvent) => {
      const { clientX, clientY } = event;
      frame.read(() => {
        rawX.set(clientX);
        rawY.set(clientY);
      });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [fxEnabled, prefersReduced, finePointer, rawX, rawY]);

  const warmGlow = useMotionTemplate`radial-gradient(520px circle at ${smoothX}px ${smoothY}px, rgba(245, 158, 11, 0.11), rgba(251, 113, 133, 0.04) 42%, transparent 74%)`;
  const dotMask = useMotionTemplate`radial-gradient(240px circle at ${smoothX}px ${smoothY}px, rgba(0, 0, 0, 0.9), transparent 82%)`;

  if (!fxEnabled || prefersReduced || !finePointer) {
    return null;
  }

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      <motion.div className="absolute inset-0" style={{ background: warmGlow }} />
      <motion.div
        className="bg-fine-dots absolute inset-0 opacity-55"
        style={{ maskImage: dotMask, WebkitMaskImage: dotMask }}
      />
    </div>
  );
}

interface RippleItem {
  id: number;
  x: number;
  y: number;
}

/**
 * Click-reactive warm amber shockwave pulse across the viewport.
 */
export function ClickShockwave({ fxEnabled }: FxProps) {
  const prefersReduced = useReducedMotion();
  const [ripples, setRipples] = useState<RippleItem[]>([]);
  const seq = useRef(0);

  useEffect(() => {
    if (!fxEnabled || prefersReduced) return;

    const handleDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const id = ++seq.current;
      setRipples((prev) => [...prev.slice(-3), { id, x: event.clientX, y: event.clientY }]);
    };

    window.addEventListener('pointerdown', handleDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handleDown);
  }, [fxEnabled, prefersReduced]);

  if (!fxEnabled || prefersReduced) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ opacity: 0.8, scale: 0.2 }}
            animate={{ opacity: 0, scale: 2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            onAnimationComplete={() =>
              setRipples((prev) => prev.filter((item) => item.id !== r.id))
            }
            className="absolute h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber-400/70 shadow-[0_0_20px_rgba(245,158,11,0.35)]"
            style={{ left: r.x, top: r.y }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

/**
 * Animated 1px hairline divider that draws left-to-right on scroll reveal.
 */
export function SectionRule({ className = '' }: { className?: string }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: prefersReduced ? 1 : 0, opacity: prefersReduced ? 1 : 0.4 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className={`h-px w-full origin-left bg-gradient-to-r from-amber-400/50 via-white/15 to-transparent ${className}`}
    />
  );
}

/**
 * Masked upward text/block reveal using stationary outer intersection tracking
 * so transformed children never fail viewport detection.
 */
export function MaskedReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const isInView = useInView(outerRef, { once: true, amount: 'some' });

  return (
    <div ref={outerRef} className={`overflow-hidden ${className}`}>
      <motion.div
        initial={prefersReduced ? false : { y: '36px', opacity: 0 }}
        animate={
          prefersReduced || isInView
            ? { y: '0px', opacity: 1 }
            : { y: '36px', opacity: 0 }
        }
        transition={{
          type: 'spring',
          stiffness: 220,
          damping: 26,
          delay: prefersReduced ? 0 : delay,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked progressive paragraph illumination: words/sentences brighten as you scroll through.
 */
export function ScrollHighlightLine({
  text,
  index,
  total,
}: {
  text: string;
  index: number;
  total: number;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.88', 'end 0.48'],
  });

  const opacity = useTransform(scrollYProgress, [0, 1], [0.24, 1]);
  const x = useTransform(scrollYProgress, [0, 1], [12, 0]);

  if (prefersReduced) {
    return (
      <p className="text-xl leading-relaxed text-[#F5F2EB] sm:text-2xl lg:text-[26px] lg:leading-[1.48]">
        {text}
      </p>
    );
  }

  return (
    <motion.p
      ref={ref}
      style={{ opacity, x }}
      data-chunk={`${index + 1}/${total}`}
      className="text-xl leading-relaxed text-[#F5F2EB] sm:text-2xl lg:text-[26px] lg:leading-[1.48]"
    >
      {text}
    </motion.p>
  );
}

type MagneticButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  fxEnabled?: boolean;
};

export function MagneticButton({
  children,
  className = '',
  fxEnabled = true,
  onMouseMove,
  onMouseLeave,
  ...rest
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, MAGNET_SPRING);
  const springY = useSpring(y, MAGNET_SPRING);

  const handleMove = (event: MouseEvent<HTMLButtonElement>) => {
    onMouseMove?.(event);
    if (!fxEnabled || prefersReduced || !ref.current) return;
    const el = ref.current;
    const { clientX, clientY } = event;
    frame.read(() => {
      const rect = el.getBoundingClientRect();
      const dx = (clientX - (rect.left + rect.width / 2)) * 0.24;
      const dy = (clientY - (rect.top + rect.height / 2)) * 0.24;
      x.set(Math.max(-10, Math.min(10, dx)));
      y.set(Math.max(-8, Math.min(8, dy)));
    });
  };

  const handleLeave = (event: MouseEvent<HTMLButtonElement>) => {
    onMouseLeave?.(event);
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={rest.type ?? 'button'}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      whileHover={prefersReduced ? undefined : { scale: 1.02 }}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      style={fxEnabled && !prefersReduced ? { x: springX, y: springY } : undefined}
      className={`cursor-pointer ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
}

type MagneticLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode;
  fxEnabled?: boolean;
};

export function MagneticLink({
  children,
  className = '',
  fxEnabled = true,
  onMouseMove,
  onMouseLeave,
  ...rest
}: MagneticLinkProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const prefersReduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, MAGNET_SPRING);
  const springY = useSpring(y, MAGNET_SPRING);

  const handleMove = (event: MouseEvent<HTMLAnchorElement>) => {
    onMouseMove?.(event);
    if (!fxEnabled || prefersReduced || !ref.current) return;
    const el = ref.current;
    const { clientX, clientY } = event;
    frame.read(() => {
      const rect = el.getBoundingClientRect();
      const dx = (clientX - (rect.left + rect.width / 2)) * 0.24;
      const dy = (clientY - (rect.top + rect.height / 2)) * 0.24;
      x.set(Math.max(-10, Math.min(10, dx)));
      y.set(Math.max(-8, Math.min(8, dy)));
    });
  };

  const handleLeave = (event: MouseEvent<HTMLAnchorElement>) => {
    onMouseLeave?.(event);
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      whileHover={prefersReduced ? undefined : { scale: 1.02 }}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      style={fxEnabled && !prefersReduced ? { x: springX, y: springY } : undefined}
      className={`cursor-pointer ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {children}
    </motion.a>
  );
}
