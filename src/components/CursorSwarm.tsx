import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { NavSectionId } from './Navbar';

export type BuilderRoleId = 'arch' | 'sys' | 'api' | 'core';

interface BuilderProfile {
  id: BuilderRoleId;
  name: string;
  color: string;
  textColor: string;
  exitX: number;
  exitY: number;
}

const BUILDERS: BuilderProfile[] = [
  { id: 'arch', name: 'arch', color: '#F59E0B', textColor: '#09090B', exitX: -28, exitY: -18 },
  { id: 'sys', name: 'sys', color: '#F5F2EB', textColor: '#09090B', exitX: 28, exitY: -18 },
  { id: 'api', name: 'api', color: '#FB7185', textColor: '#09090B', exitX: -28, exitY: 18 },
  { id: 'core', name: 'core', color: '#FB923C', textColor: '#09090B', exitX: 28, exitY: 18 },
];

const REVEAL_DELAY: Record<BuilderRoleId, number> = {
  arch: 0,
  sys: 0.08,
  api: 0.14,
  core: 0.2,
};

const ACCENT_HEX: Record<BuilderRoleId, string> = {
  arch: '#F59E0B',
  sys: '#F5F2EB',
  api: '#FB7185',
  core: '#FB923C',
};

const ACCENT_TINT: Record<BuilderRoleId, string> = {
  arch: 'rgba(245, 158, 11, 0.045)',
  sys: 'rgba(245, 242, 235, 0.035)',
  api: 'rgba(251, 113, 133, 0.045)',
  core: 'rgba(251, 146, 60, 0.045)',
};

interface TargetRegistration {
  id: string;
  sectionId: NavSectionId;
  builder: BuilderRoleId;
  actionLabel: string;
  element: HTMLElement;
  progress: ReturnType<typeof useMotionValue<number>>;
  onStartDraw: () => void;
  onFinishDraw: () => void;
}

interface SwarmContextValue {
  registerTarget: (target: TargetRegistration) => () => void;
  isIntroBuilt: () => boolean;
}

const SwarmContext = createContext<SwarmContextValue | null>(null);

function waitMs(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function nextFrame() {
  return new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => resolve());
  });
}

function clampAxis(val: number, min: number, max: number) {
  return val < min ? min : val > max ? max : val;
}

function BuilderCursorVisual({
  profile,
  actionLabel,
  isBuilding,
  flipBadgeLeft,
}: {
  profile: BuilderProfile;
  actionLabel: string;
  isBuilding: boolean;
  flipBadgeLeft: boolean;
}) {
  return (
    <motion.div
      animate={{ opacity: isBuilding ? 1 : 0.8 }}
      transition={{ duration: 0.25 }}
      className="relative flex items-start"
    >
      <svg
        width="18"
        height="20"
        viewBox="0 0 18 20"
        fill="none"
        className="shrink-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
      >
        <path
          d="M2.2 1.8L15.6 9.6L9.4 11.4L6.3 17.6L2.2 1.8Z"
          fill={profile.color}
          stroke="#09090B"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>

      <motion.div
        animate={{ scale: isBuilding ? 1.02 : 0.95 }}
        transition={{ duration: 0.2 }}
        style={{
          backgroundColor: profile.color,
          color: profile.textColor,
        }}
        className={`mt-3 flex items-center gap-1.5 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-tight whitespace-nowrap shadow-[0_8px_20px_rgba(0,0,0,0.65)] ${
          flipBadgeLeft ? 'absolute right-full top-0 mr-1' : 'ml-1'
        }`}
      >
        <span>{profile.name}</span>
        {actionLabel && (
          <span className="hidden border-l border-black/25 pl-1.5 font-medium opacity-85 sm:inline">
            {actionLabel}
          </span>
        )}
      </motion.div>
    </motion.div>
  );
}

/**
 * Runs the multiplayer builder cursor animation once for the opening Hero (#intro)
 * section, then gracefully disperses and fades out the cursors so the rest of the
 * page stays clean with progressive scroll reveals.
 */
export function CursorSwarmProvider({ children }: { children: ReactNode }) {
  const prefersReduced = useReducedMotion();
  const mountedRef = useRef(true);
  const targetsRef = useRef<Map<string, TargetRegistration>>(new Map());
  const introBuiltRef = useRef(false);
  const mountTokenRef = useRef(0);
  const animControlsRef = useRef<Record<BuilderRoleId, { stop: () => void } | null>>({
    arch: null,
    sys: null,
    api: null,
    core: null,
  });
  const flippedRolesRef = useRef<Record<BuilderRoleId, boolean>>({
    arch: false,
    sys: false,
    api: false,
    core: false,
  });

  // Initial viewport coordinates per builder cursor
  const archX = useMotionValue(56);
  const archY = useMotionValue(120);
  const sysX = useMotionValue(
    typeof window !== 'undefined' ? Math.max(200, window.innerWidth - 180) : 1020,
  );
  const sysY = useMotionValue(150);
  const apiX = useMotionValue(68);
  const apiY = useMotionValue(420);
  const coreX = useMotionValue(
    typeof window !== 'undefined' ? Math.max(220, window.innerWidth - 160) : 1040,
  );
  const coreY = useMotionValue(460);

  const cursorCoords: Record<
    BuilderRoleId,
    {
      x: ReturnType<typeof useMotionValue<number>>;
      y: ReturnType<typeof useMotionValue<number>>;
    }
  > = {
    arch: { x: archX, y: archY },
    sys: { x: sysX, y: sysY },
    api: { x: apiX, y: apiY },
    core: { x: coreX, y: coreY },
  };

  const [cursorLabels, setCursorLabels] = useState<Record<BuilderRoleId, string>>({
    arch: 'init',
    sys: 'init',
    api: 'init',
    core: 'init',
  });
  const [buildingRoles, setBuildingRoles] = useState<Record<BuilderRoleId, boolean>>({
    arch: false,
    sys: false,
    api: false,
    core: false,
  });
  const [flippedBadges, setFlippedBadges] = useState<Record<BuilderRoleId, boolean>>({
    arch: false,
    sys: false,
    api: false,
    core: false,
  });
  const [cursorsVisible, setCursorsVisible] = useState(false);

  const stopRoleAnimation = useCallback((role: BuilderRoleId) => {
    animControlsRef.current[role]?.stop();
    animControlsRef.current[role] = null;
  }, []);

  const updateFlipForX = useCallback((role: BuilderRoleId, xVal: number) => {
    if (!mountedRef.current) return;
    const prevFlip = flippedRolesRef.current[role];
    const shouldFlip = prevFlip
      ? xVal > window.innerWidth - 208
      : xVal > window.innerWidth - 180;
    if (shouldFlip !== prevFlip) {
      flippedRolesRef.current[role] = shouldFlip;
      setFlippedBadges((prev) =>
        prev[role] === shouldFlip ? prev : { ...prev, [role]: shouldFlip },
      );
    }
  }, []);

  const registerTarget = useCallback((target: TargetRegistration) => {
    if (target.sectionId !== 'intro') {
      return () => {};
    }
    targetsRef.current.set(target.id, target);
    return () => {
      targetsRef.current.delete(target.id);
    };
  }, []);

  const isIntroBuilt = useCallback(() => introBuiltRef.current, []);

  const completeIntroImmediately = useCallback(() => {
    for (const target of targetsRef.current.values()) {
      target.progress.jump(1);
      target.onFinishDraw();
    }
    introBuiltRef.current = true;
  }, []);

  const moveCursorAndDragBuild = useCallback(
    async (role: BuilderRoleId, target: TargetRegistration, myMount: number) => {
      if (!mountedRef.current || mountTokenRef.current !== myMount) {
        target.progress.jump(1);
        target.onFinishDraw();
        return;
      }

      stopRoleAnimation(role);

      const flyStartX = cursorCoords[role].x.get();
      const flyStartY = cursorCoords[role].y.get();
      updateFlipForX(role, flyStartX);

      setCursorLabels((prev) => ({ ...prev, [role]: target.actionLabel }));
      setBuildingRoles((prev) => ({ ...prev, [role]: true }));

      // 1. Fly to the target's live top-left corner (tracks scroll on every frame)
      const flyCtrl = animate(0, 1, {
        duration: 0.34,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (t) => {
          const r = target.element.getBoundingClientRect();
          const goalX = clampAxis(r.left + 2, 12, window.innerWidth - 26);
          const goalY = clampAxis(r.top + 2, 64, window.innerHeight - 36);
          const curX = flyStartX + (goalX - flyStartX) * t;
          const curY = flyStartY + (goalY - flyStartY) * t;
          cursorCoords[role].x.set(curX);
          cursorCoords[role].y.set(curY);
          updateFlipForX(role, curX);
        },
      });
      animControlsRef.current[role] = flyCtrl;

      await Promise.race([flyCtrl.finished, waitMs(520)]);
      if (!mountedRef.current || mountTokenRef.current !== myMount) {
        target.progress.jump(1);
        target.onFinishDraw();
        return;
      }

      target.progress.jump(0);
      target.onStartDraw();

      // 2. Drag diagonally to the opposite corner in exact lockstep with `target.progress`
      const dragCtrl = animate(target.progress, 1, {
        duration: 0.95,
        ease: [0.32, 0.08, 0.24, 1],
        onUpdate: (p) => {
          const r = target.element.getBoundingClientRect();
          const curX = clampAxis(r.left + r.width * p, 12, window.innerWidth - 18);
          const curY = clampAxis(r.top + r.height * p, 64, window.innerHeight - 22);
          cursorCoords[role].x.set(curX);
          cursorCoords[role].y.set(curY);
          updateFlipForX(role, curX);
        },
      });
      animControlsRef.current[role] = dragCtrl;

      await Promise.race([dragCtrl.finished, waitMs(1150)]);
      target.progress.jump(1);
      target.onFinishDraw();
    },
    [stopRoleAnimation, updateFlipForX],
  );

  // One-shot StrictMode-safe intro build sequence followed by smooth cursor exit
  useEffect(() => {
    mountedRef.current = true;
    const myMount = ++mountTokenRef.current;

    if (prefersReduced) {
      introBuiltRef.current = true;
      return () => {
        mountedRef.current = false;
      };
    }

    let cancelled = false;
    let exitTimer: number | undefined;

    const initTimer = window.setTimeout(() => {
      if (cancelled || mountTokenRef.current !== myMount) return;

      // Skip the intro cursor sequence if the visitor loaded directly onto a lower section
      if (introBuiltRef.current || window.scrollY >= window.innerHeight * 0.65) {
        completeIntroImmediately();
        return;
      }

      const introTargets = Array.from(targetsRef.current.values());
      if (introTargets.length === 0) {
        introBuiltRef.current = true;
        return;
      }

      const runIntro = async () => {
        setCursorsVisible(true);
        await nextFrame();
        if (cancelled || mountTokenRef.current !== myMount) {
          completeIntroImmediately();
          return;
        }

        const grouped: Record<BuilderRoleId, TargetRegistration[]> = {
          arch: [],
          sys: [],
          api: [],
          core: [],
        };
        for (const item of introTargets) {
          grouped[item.builder].push(item);
        }

        const runRole = async (role: BuilderRoleId, startDelayMs: number) => {
          const list = grouped[role];
          if (list.length === 0) return;
          if (startDelayMs > 0) await waitMs(startDelayMs);
          for (let i = 0; i < list.length; i++) {
            if (cancelled || mountTokenRef.current !== myMount) {
              list[i].progress.jump(1);
              list[i].onFinishDraw();
              continue;
            }
            await moveCursorAndDragBuild(role, list[i], myMount);
            if (i < list.length - 1) await waitMs(90);
          }
          if (!cancelled && mountTokenRef.current === myMount) {
            setBuildingRoles((prev) => ({ ...prev, [role]: false }));
            setCursorLabels((prev) => ({ ...prev, [role]: 'done' }));
          }
        };

        await Promise.all([
          runRole('arch', 0),
          runRole('sys', 80),
          runRole('api', 160),
          runRole('core', 240),
        ]);

        completeIntroImmediately();

        if (!cancelled && mountTokenRef.current === myMount) {
          // Brief pause so the finished Hero registers before all 4 cursors fade outward
          exitTimer = window.setTimeout(() => {
            if (!cancelled && mountTokenRef.current === myMount) {
              setCursorsVisible(false);
            }
          }, 300);
        }
      };

      void runIntro();
    }, 160);

    return () => {
      cancelled = true;
      mountedRef.current = false;
      mountTokenRef.current += 1;
      window.clearTimeout(initTimer);
      if (exitTimer !== undefined) window.clearTimeout(exitTimer);
      (['arch', 'sys', 'api', 'core'] as BuilderRoleId[]).forEach(stopRoleAnimation);
    };
  }, [prefersReduced, completeIntroImmediately, moveCursorAndDragBuild, stopRoleAnimation]);

  return (
    <SwarmContext.Provider value={{ registerTarget, isIntroBuilt }}>
      {children}

      <AnimatePresence>
        {!prefersReduced && cursorsVisible && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
          >
            {BUILDERS.map((builder, idx) => (
              <motion.div
                key={builder.id}
                style={{
                  x: cursorCoords[builder.id].x,
                  y: cursorCoords[builder.id].y,
                  willChange: 'transform',
                }}
                className="fixed top-0 left-0"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.72 }}
                  animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                  exit={{
                    opacity: 0,
                    scale: 0.68,
                    x: builder.exitX,
                    y: builder.exitY,
                    transition: {
                      duration: 0.58,
                      delay: idx * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    },
                  }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <BuilderCursorVisual
                    profile={builder}
                    actionLabel={cursorLabels[builder.id]}
                    isBuilding={buildingRoles[builder.id]}
                    flipBadgeLeft={flippedBadges[builder.id]}
                  />
                </motion.div>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </SwarmContext.Provider>
  );
}

function IntroDrawnBlock({
  id,
  sectionId,
  builder,
  actionLabel,
  children,
  className = '',
}: {
  id: string;
  sectionId: NavSectionId;
  builder: BuilderRoleId;
  actionLabel: string;
  children: ReactNode;
  className?: string;
}) {
  const swarm = useContext(SwarmContext);
  const prefersReduced = useReducedMotion();
  const hostRef = useRef<HTMLDivElement>(null);

  const initialBuilt = Boolean(prefersReduced || swarm?.isIntroBuilt());
  const progress = useMotionValue(initialBuilt ? 1 : 0);

  const [phase, setPhase] = useState<'blueprint' | 'drawing' | 'built'>(
    initialBuilt ? 'built' : 'blueprint',
  );

  // Sync diagonal clip-path & crisp non-distorted drafting dimensions to `progress` (0 -> 1)
  const clipPath = useTransform(
    progress,
    [0, 1],
    ['inset(0% 100% 100% 0%)', 'inset(0% 0% 0% 0%)'],
  );
  const contentOpacity = useTransform(progress, [0, 0.14, 1], [0.06, 0.78, 1]);
  const boxWidth = useTransform(progress, [0, 1], ['0%', '100%']);
  const boxHeight = useTransform(progress, [0, 1], ['0%', '100%']);

  useEffect(() => {
    if (prefersReduced || !swarm || !hostRef.current) {
      progress.jump(1);
      setPhase('built');
      return;
    }

    if (swarm.isIntroBuilt()) {
      progress.jump(1);
      setPhase('built');
      return;
    }

    return swarm.registerTarget({
      id,
      sectionId,
      builder,
      actionLabel,
      element: hostRef.current,
      progress,
      onStartDraw: () => setPhase('drawing'),
      onFinishDraw: () => {
        progress.jump(1);
        setPhase('built');
      },
    });
  }, [id, sectionId, builder, actionLabel, prefersReduced, swarm, progress]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={hostRef} className={`relative ${className}`}>
      {/* Faint architectural blueprint slot before builder cursor arrives */}
      {phase === 'blueprint' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 border border-dashed border-white/[0.09]"
        >
          <span className="absolute -top-px -left-px h-2 w-2 border-t border-l border-white/25" />
          <span className="absolute -top-px -right-px h-2 w-2 border-t border-r border-white/25" />
          <span className="absolute -bottom-px -left-px h-2 w-2 border-b border-l border-white/25" />
          <span className="absolute -right-px -bottom-px h-2 w-2 border-r border-b border-white/25" />
        </div>
      )}

      {/* Crisp non-distorted drafting box sized smoothly from top-left to cursor tip */}
      {phase === 'drawing' && (
        <motion.div
          aria-hidden="true"
          style={{
            borderColor: ACCENT_HEX[builder],
            backgroundColor: ACCENT_TINT[builder],
            width: boxWidth,
            height: boxHeight,
          }}
          className="pointer-events-none absolute top-0 left-0 z-20 border border-dashed"
        >
          <span
            style={{ backgroundColor: ACCENT_HEX[builder] }}
            className="absolute -top-[3px] -left-[3px] h-1.5 w-1.5"
          />
          <span
            style={{ backgroundColor: ACCENT_HEX[builder] }}
            className="absolute -top-[3px] -right-[3px] h-1.5 w-1.5"
          />
          <span
            style={{ backgroundColor: ACCENT_HEX[builder] }}
            className="absolute -bottom-[3px] -left-[3px] h-1.5 w-1.5"
          />
          <span
            style={{ backgroundColor: ACCENT_HEX[builder] }}
            className="absolute -right-1 -bottom-1 h-2 w-2 ring-1 ring-[#09090B]"
          />
        </motion.div>
      )}

      {/* Content clip-path locked directly to cursor drag progress; clears once built */}
      <motion.div
        style={
          phase === 'built'
            ? { opacity: 1, clipPath: 'none' }
            : { opacity: contentOpacity, clipPath }
        }
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * On `#intro`, binds the block to the opening multiplayer cursor build animation.
 * On all subsequent sections, renders a smooth staggered progressive scroll reveal.
 */
export function DrawnBlock({
  id,
  sectionId,
  builder,
  actionLabel,
  children,
  className = '',
}: {
  id: string;
  sectionId: NavSectionId;
  builder: BuilderRoleId;
  actionLabel: string;
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (sectionId === 'intro') {
    return (
      <IntroDrawnBlock
        id={id}
        sectionId={sectionId}
        builder={builder}
        actionLabel={actionLabel}
        className={className}
      >
        {children}
      </IntroDrawnBlock>
    );
  }

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: 0.6,
        delay: prefersReduced ? 0 : REVEAL_DELAY[builder],
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
