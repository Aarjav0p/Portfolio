import {
  animate,
  AnimatePresence,
  frame,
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
  homeXRatio: number;
  homeYRatio: number;
}

const BUILDERS: BuilderProfile[] = [
  {
    id: 'arch',
    name: 'arch',
    color: '#F59E0B',
    textColor: '#09090B',
    homeXRatio: 0.14,
    homeYRatio: 0.2,
  },
  {
    id: 'sys',
    name: 'sys',
    color: '#F5F2EB',
    textColor: '#09090B',
    homeXRatio: 0.84,
    homeYRatio: 0.24,
  },
  {
    id: 'api',
    name: 'api',
    color: '#FB7185',
    textColor: '#09090B',
    homeXRatio: 0.18,
    homeYRatio: 0.76,
  },
  {
    id: 'core',
    name: 'core',
    color: '#FB923C',
    textColor: '#09090B',
    homeXRatio: 0.82,
    homeYRatio: 0.74,
  },
];

const SECTION_IDS: NavSectionId[] = [
  'intro',
  'identity',
  'craft',
  'stack',
  'projects',
  'contact',
];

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
  enqueueSectionBuild: (sectionId: NavSectionId) => void;
  nudgeBuilderToElement: (
    builder: BuilderRoleId,
    element: HTMLElement | null,
    label?: string,
  ) => void;
  isSectionBuilt: (sectionId: NavSectionId) => boolean;
}

const SwarmContext = createContext<SwarmContextValue | null>(null);

export function useCursorSwarm() {
  return useContext(SwarmContext);
}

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

function visibleViewportPixels(el: HTMLElement): number {
  const rect = el.getBoundingClientRect();
  return Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 64));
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
      animate={{ opacity: isBuilding ? 1 : 0.62 }}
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

export function CursorSwarmProvider({ children }: { children: ReactNode }) {
  const prefersReduced = useReducedMotion();
  const mountedRef = useRef(true);
  const targetsRef = useRef<Map<string, TargetRegistration>>(new Map());
  const builtSectionsRef = useRef<Set<NavSectionId>>(new Set());
  const queuedSectionsRef = useRef<NavSectionId[]>([]);
  const activeSectionRef = useRef<NavSectionId | null>(null);
  const queueRunningRef = useRef(false);
  const mountTokenRef = useRef(0);
  const buildTokenRef = useRef(0);

  const roamingRolesRef = useRef<Record<BuilderRoleId, boolean>>({
    arch: false,
    sys: false,
    api: false,
    core: false,
  });
  const flippedRolesRef = useRef<Record<BuilderRoleId, boolean>>({
    arch: false,
    sys: false,
    api: false,
    core: false,
  });
  const roamStateRef = useRef<
    Record<
      BuilderRoleId,
      {
        vx: number;
        vy: number;
        targetX: number;
        targetY: number;
        phaseX: number;
        phaseY: number;
        freqX: number;
        freqY: number;
        elapsed: number;
        scatterLeft: number;
        wanderTimer: number;
        labelFlip: boolean;
        cruiseSpeed: number;
      }
    >
  >({
    arch: { vx: 0, vy: 0, targetX: 160, targetY: 180, phaseX: 0.4, phaseY: 1.9, freqX: 0.58, freqY: 0.43, elapsed: 0, scatterLeft: 0, wanderTimer: 0, labelFlip: false, cruiseSpeed: 76 },
    sys: { vx: 0, vy: 0, targetX: 960, targetY: 220, phaseX: 2.1, phaseY: 0.7, freqX: 0.52, freqY: 0.61, elapsed: 0, scatterLeft: 0, wanderTimer: 0, labelFlip: true, cruiseSpeed: 82 },
    api: { vx: 0, vy: 0, targetX: 220, targetY: 540, phaseX: 4.0, phaseY: 3.1, freqX: 0.64, freqY: 0.49, elapsed: 0, scatterLeft: 0, wanderTimer: 0, labelFlip: false, cruiseSpeed: 72 },
    core: { vx: 0, vy: 0, targetX: 920, targetY: 520, phaseX: 1.2, phaseY: 4.6, freqX: 0.47, freqY: 0.56, elapsed: 0, scatterLeft: 0, wanderTimer: 0, labelFlip: true, cruiseSpeed: 86 },
  });
  const roamRafRef = useRef<number | null>(null);
  const roamLastTimeRef = useRef<number>(0);
  const roamSessionRef = useRef<number>(0);
  const animControlsRef = useRef<
    Record<BuilderRoleId, { stop: () => void } | null>
  >({
    arch: null,
    sys: null,
    api: null,
    core: null,
  });

  // Viewport coordinates per builder cursor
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

  /**
   * Moves a cursor to (targetX, targetY) with a guaranteed timeout fail-safe
   * so animations never hang across StrictMode remounts or throttled frames.
   */
  const flyCursorTo = useCallback(
    async (role: BuilderRoleId, targetX: number, targetY: number, durationSec: number) => {
      stopRoleAnimation(role);
      const cx = clampAxis(targetX, 12, window.innerWidth - 22);
      const cy = clampAxis(targetY, 64, window.innerHeight - 24);
      updateFlipForX(role, cx);

      const ctrlX = animate(cursorCoords[role].x, cx, {
        duration: durationSec,
        ease: [0.22, 1, 0.36, 1],
      });
      const ctrlY = animate(cursorCoords[role].y, cy, {
        duration: durationSec,
        ease: [0.22, 1, 0.36, 1],
      });

      animControlsRef.current[role] = {
        stop: () => {
          ctrlX.stop();
          ctrlY.stop();
        },
      };

      await Promise.race([
        Promise.all([ctrlX.finished, ctrlY.finished]),
        waitMs(durationSec * 1000 + 180),
      ]);
    },
    [stopRoleAnimation, updateFlipForX],
  );

  const pickRoamTarget = useCallback(
    (role: BuilderRoleId, preferHomeQuadrant: boolean) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const minX = Math.max(24, w * 0.08);
      const maxX = Math.max(minX + 40, w * 0.9);
      const minY = Math.max(76, h * 0.11);
      const maxY = Math.max(minY + 40, h * 0.87);

      const profile = BUILDERS.find((b) => b.id === role) ?? BUILDERS[0];
      // Bias mostly toward the role's own region, occasionally gliding across the whole canvas
      const useHome = preferHomeQuadrant || Math.random() < 0.6;
      const rawX = useHome
        ? profile.homeXRatio * w + (Math.random() - 0.5) * w * 0.34
        : minX + Math.random() * (maxX - minX);
      const rawY = useHome
        ? profile.homeYRatio * h + (Math.random() - 0.5) * h * 0.34
        : minY + Math.random() * (maxY - minY);

      return {
        x: clampAxis(rawX, minX, maxX),
        y: clampAxis(rawY, minY, maxY),
      };
    },
    [],
  );

  const stopRoamLoop = useCallback(() => {
    if (roamRafRef.current !== null) {
      window.cancelAnimationFrame(roamRafRef.current);
      roamRafRef.current = null;
    }
    roamLastTimeRef.current = 0;
  }, []);

  const ensureRoamLoop = useCallback(() => {
    if (roamRafRef.current !== null) return;

    const tick = (now: number) => {
      if (!mountedRef.current || prefersReduced) {
        stopRoamLoop();
        return;
      }

      const prevTime = roamLastTimeRef.current || now;
      roamLastTimeRef.current = now;
      const dt = Math.min(Math.max((now - prevTime) / 1000, 0.001), 0.05);

      const w = window.innerWidth;
      const h = window.innerHeight;
      const minX = 18;
      const maxX = Math.max(minX + 20, w - 26);
      const minY = 68;
      const maxY = Math.max(minY + 20, h - 28);
      const activeRoles: BuilderRoleId[] = ['arch', 'sys', 'api', 'core'];
      let anyRoaming = false;

      for (const role of activeRoles) {
        if (!roamingRolesRef.current[role]) continue;
        anyRoaming = true;

        const state = roamStateRef.current[role];
        state.elapsed += dt;
        state.wanderTimer -= dt;
        if (state.scatterLeft > 0) {
          state.scatterLeft = Math.max(0, state.scatterLeft - dt);
        }

        const x = cursorCoords[role].x.get();
        const y = cursorCoords[role].y.get();
        const dx = state.targetX - x;
        const dy = state.targetY - y;
        const dist = Math.hypot(dx, dy);

        // Retarget BEFORE arriving so velocity curves continuously without stopping
        if (dist < 95 || state.wanderTimer <= 0) {
          const next = pickRoamTarget(role, false);
          state.targetX = next.x;
          state.targetY = next.y;
          state.wanderTimer = 3.2 + Math.random() * 2.2;
          state.cruiseSpeed = 68 + Math.random() * 26;
          state.labelFlip = !state.labelFlip;
          const nextLabel = state.labelFlip ? 'hovering' : 'roaming';
          setCursorLabels((prev) =>
            prev[role] === nextLabel ? prev : { ...prev, [role]: nextLabel },
          );
        }

        // Smooth initial scatter speed that decays gracefully into calm continuous cruise
        const scatterBlend = Math.min(state.scatterLeft / 1.1, 1);
        const speed = state.cruiseSpeed + scatterBlend * 135;

        const ndx = state.targetX - x;
        const ndy = state.targetY - y;
        const ndist = Math.max(Math.hypot(ndx, ndy), 1);

        // Gentle dual-frequency orbital curl so trajectories arc organically
        const swirlX = Math.sin(state.elapsed * state.freqX + state.phaseX) * 28;
        const swirlY = Math.cos(state.elapsed * state.freqY + state.phaseY) * 24;

        let desiredVx = (ndx / ndist) * speed + swirlX;
        let desiredVy = (ndy / ndist) * speed + swirlY;

        // Soft edge repulsion keeps cursors curving away from borders instead of hitting walls
        const edgePad = 64;
        if (x < minX + edgePad) desiredVx += (minX + edgePad - x) * 1.4;
        if (x > maxX - edgePad) desiredVx -= (x - (maxX - edgePad)) * 1.4;
        if (y < minY + edgePad) desiredVy += (minY + edgePad - y) * 1.4;
        if (y > maxY - edgePad) desiredVy -= (y - (maxY - edgePad)) * 1.4;

        // Frame-rate independent exponential velocity smoothing
        const steer = 1 - Math.exp(-(2.2 + scatterBlend * 1.6) * dt);
        state.vx += (desiredVx - state.vx) * steer;
        state.vy += (desiredVy - state.vy) * steer;

        const nx = clampAxis(x + state.vx * dt, minX, maxX);
        const ny = clampAxis(y + state.vy * dt, minY, maxY);

        cursorCoords[role].x.set(nx);
        cursorCoords[role].y.set(ny);
        updateFlipForX(role, nx);
      }

      if (anyRoaming && buildTokenRef.current === roamSessionRef.current) {
        roamRafRef.current = window.requestAnimationFrame(tick);
      } else {
        stopRoamLoop();
      }
    };

    roamRafRef.current = window.requestAnimationFrame(tick);
  }, [prefersReduced, pickRoamTarget, stopRoamLoop, updateFlipForX]);

  const startFreeRoam = useCallback(
    (role: BuilderRoleId, runSession: number) => {
      if (prefersReduced || !mountedRef.current || buildTokenRef.current !== runSession) {
        return;
      }

      stopRoleAnimation(role);
      roamSessionRef.current = runSession;
      roamingRolesRef.current[role] = true;
      setBuildingRoles((prev) => ({ ...prev, [role]: false }));

      const state = roamStateRef.current[role];
      const next = pickRoamTarget(role, true);
      state.targetX = next.x;
      state.targetY = next.y;
      state.wanderTimer = 2.8 + Math.random() * 1.6;
      state.scatterLeft = 1.1;
      state.cruiseSpeed = 68 + Math.random() * 24;

      // Seed initial velocity gently outward toward home quadrant so handoff from build feels seamless
      const dx = next.x - cursorCoords[role].x.get();
      const dy = next.y - cursorCoords[role].y.get();
      const dist = Math.max(Math.hypot(dx, dy), 1);
      state.vx = (dx / dist) * 105;
      state.vy = (dy / dist) * 105;

      state.labelFlip = false;
      setCursorLabels((prev) =>
        prev[role] === 'roaming' ? prev : { ...prev, [role]: 'roaming' },
      );

      ensureRoamLoop();
    },
    [prefersReduced, stopRoleAnimation, pickRoamTarget, ensureRoamLoop],
  );

  const registerTarget = useCallback((target: TargetRegistration) => {
    targetsRef.current.set(target.id, target);
    return () => {
      targetsRef.current.delete(target.id);
    };
  }, []);

  const isSectionBuilt = useCallback(
    (sectionId: NavSectionId) => builtSectionsRef.current.has(sectionId),
    [],
  );

  const completeSectionImmediately = useCallback((sectionId: NavSectionId) => {
    for (const target of targetsRef.current.values()) {
      if (target.sectionId === sectionId) {
        target.progress.jump(1);
        target.onFinishDraw();
      }
    }
    builtSectionsRef.current.add(sectionId);
  }, []);

  /**
   * Lands on target's top-left corner and drags diagonally to the opposite corner,
   * driving cursor X/Y and box progress from a single shared MotionValue.
   */
  const moveCursorAndDragBuild = useCallback(
    async (
      role: BuilderRoleId,
      target: TargetRegistration,
      runSession: number,
    ) => {
      if (!mountedRef.current || buildTokenRef.current !== runSession) {
        target.progress.jump(1);
        target.onFinishDraw();
        return;
      }

      roamingRolesRef.current[role] = false;
      stopRoleAnimation(role);

      const flyStartX = cursorCoords[role].x.get();
      const flyStartY = cursorCoords[role].y.get();
      const flipThreshold = window.innerWidth - 190;
      let localFlipped = flyStartX > flipThreshold;
      updateFlipForX(role, flyStartX);

      setCursorLabels((prev) => ({ ...prev, [role]: target.actionLabel }));
      setBuildingRoles((prev) => ({ ...prev, [role]: true }));

      // 1. Fly to the target's live top-left corner (tracks scroll continuously on each frame)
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
          const nextFlip = curX > flipThreshold;
          if (nextFlip !== localFlipped) {
            localFlipped = nextFlip;
            updateFlipForX(role, curX);
          }
        },
      });
      animControlsRef.current[role] = flyCtrl;

      await Promise.race([flyCtrl.finished, waitMs(520)]);
      if (!mountedRef.current || buildTokenRef.current !== runSession) {
        target.progress.jump(1);
        target.onFinishDraw();
        return;
      }

      target.progress.jump(0);
      target.onStartDraw();

      // 2. Drag diagonally to the live scrolled opposite corner in lockstep with `target.progress`
      const dragCtrl = animate(target.progress, 1, {
        duration: 0.95,
        ease: [0.32, 0.08, 0.24, 1],
        onUpdate: (p) => {
          const r = target.element.getBoundingClientRect();
          const curX = clampAxis(r.left + r.width * p, 12, window.innerWidth - 18);
          const curY = clampAxis(r.top + r.height * p, 64, window.innerHeight - 22);
          cursorCoords[role].x.set(curX);
          cursorCoords[role].y.set(curY);
          const nextFlip = curX > flipThreshold;
          if (nextFlip !== localFlipped) {
            localFlipped = nextFlip;
            updateFlipForX(role, curX);
          }
        },
      });
      animControlsRef.current[role] = dragCtrl;

      await Promise.race([dragCtrl.finished, waitMs(1150)]);
      target.progress.jump(1);
      target.onFinishDraw();
    },
    [stopRoleAnimation, updateFlipForX],
  );

  const processBuildQueue = useCallback(async () => {
    if (!mountedRef.current || queueRunningRef.current) return;
    queueRunningRef.current = true;

    try {
      while (mountedRef.current && queuedSectionsRef.current.length > 0) {
        // Prioritize whichever queued section currently occupies the most viewport space
        queuedSectionsRef.current.sort((a, b) => {
          const elA = document.getElementById(a);
          const elB = document.getElementById(b);
          return (elB ? visibleViewportPixels(elB) : 0) - (elA ? visibleViewportPixels(elA) : 0);
        });

        const nextSection = queuedSectionsRef.current.shift()!;
        if (builtSectionsRef.current.has(nextSection)) continue;

        const sectionEl = document.getElementById(nextSection);
        if (sectionEl && visibleViewportPixels(sectionEl) < 40) {
          completeSectionImmediately(nextSection);
          continue;
        }

        const sectionTargets = Array.from(targetsRef.current.values()).filter(
          (t) => t.sectionId === nextSection,
        );
        if (sectionTargets.length === 0) continue;

        const buildToken = ++buildTokenRef.current;
        activeSectionRef.current = nextSection;
        setCursorsVisible(true);
        await nextFrame();
        if (!mountedRef.current || buildTokenRef.current !== buildToken) {
          completeSectionImmediately(nextSection);
          continue;
        }

        const grouped: Record<BuilderRoleId, TargetRegistration[]> = {
          arch: [],
          sys: [],
          api: [],
          core: [],
        };
        for (const item of sectionTargets) {
          grouped[item.builder].push(item);
        }

        const runRole = async (role: BuilderRoleId, startDelayMs: number) => {
          const list = grouped[role];
          if (list.length === 0) {
            startFreeRoam(role, buildToken);
            return;
          }
          if (startDelayMs > 0) await waitMs(startDelayMs);
          for (let i = 0; i < list.length; i++) {
            if (!mountedRef.current || buildTokenRef.current !== buildToken) {
              list[i].progress.jump(1);
              list[i].onFinishDraw();
              continue;
            }
            await moveCursorAndDragBuild(role, list[i], buildToken);
            if (i < list.length - 1) await waitMs(90);
          }
          if (mountedRef.current && buildTokenRef.current === buildToken) {
            startFreeRoam(role, buildToken);
          }
        };

        await Promise.all([
          runRole('arch', 0),
          runRole('sys', 80),
          runRole('api', 160),
          runRole('core', 240),
        ]);

        completeSectionImmediately(nextSection);
        if (activeSectionRef.current === nextSection) {
          activeSectionRef.current = null;
        }
      }
    } finally {
      activeSectionRef.current = null;
      queueRunningRef.current = false;
    }
  }, [completeSectionImmediately, moveCursorAndDragBuild, startFreeRoam]);

  const enqueueSectionBuild = useCallback(
    (sectionId: NavSectionId) => {
      if (prefersReduced) {
        completeSectionImmediately(sectionId);
        return;
      }
      if (
        builtSectionsRef.current.has(sectionId) ||
        activeSectionRef.current === sectionId
      ) {
        return;
      }

      if (!queuedSectionsRef.current.includes(sectionId)) {
        queuedSectionsRef.current.push(sectionId);
      }

      // If the currently building section scrolled mostly off-screen and the new section is prominently visible,
      // abort the off-screen build via token bump so the single queue loop immediately moves to the visible section.
      if (activeSectionRef.current !== null) {
        const activeEl = document.getElementById(activeSectionRef.current);
        const nextEl = document.getElementById(sectionId);
        const activeVis = activeEl ? visibleViewportPixels(activeEl) : 0;
        const nextVis = nextEl ? visibleViewportPixels(nextEl) : 0;
        if (activeVis < 110 && nextVis > 180) {
          const oldActive = activeSectionRef.current;
          buildTokenRef.current += 1;
          (['arch', 'sys', 'api', 'core'] as BuilderRoleId[]).forEach(stopRoleAnimation);
          completeSectionImmediately(oldActive);
        }
      }

      void processBuildQueue();
    },
    [prefersReduced, completeSectionImmediately, processBuildQueue, stopRoleAnimation],
  );

  const nudgeBuilderToElement = useCallback(
    (builder: BuilderRoleId, element: HTMLElement | null, label = 'inspecting') => {
      if (prefersReduced || !element || activeSectionRef.current !== null) return;
      const runSession = buildTokenRef.current;
      roamingRolesRef.current[builder] = false;
      frame.read(() => {
        const rect = element.getBoundingClientRect();
        setCursorLabels((prev) => ({ ...prev, [builder]: label }));
        setBuildingRoles((prev) => ({ ...prev, [builder]: true }));
        void flyCursorTo(
          builder,
          rect.left + Math.min(rect.width * 0.55, 220),
          rect.top + Math.min(rect.height * 0.4, 36),
          0.42,
        ).then(() => {
          window.setTimeout(() => {
            if (
              mountedRef.current &&
              activeSectionRef.current === null &&
              buildTokenRef.current === runSession
            ) {
              startFreeRoam(builder, runSession);
            }
          }, 520);
        });
      });
    },
    [prefersReduced, flyCursorTo, startFreeRoam],
  );

  // StrictMode-safe mount lifecycle: keeps mountTokenRef isolated from per-build tokens
  useEffect(() => {
    mountedRef.current = true;
    const myMount = ++mountTokenRef.current;
    buildTokenRef.current += 1;

    if (prefersReduced) {
      SECTION_IDS.forEach((id) => builtSectionsRef.current.add(id));
      return () => {
        mountedRef.current = false;
      };
    }

    let cancelled = false;
    let observer: IntersectionObserver | null = null;
    let rafId = 0;

    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );

    const syncVisibleSections = () => {
      if (cancelled || mountTokenRef.current !== myMount) return;
      const visible = elements
        .filter((el) => visibleViewportPixels(el) > 130)
        .sort((a, b) => visibleViewportPixels(b) - visibleViewportPixels(a));
      for (const el of visible) {
        enqueueSectionBuild(el.id as NavSectionId);
      }
    };

    const onScrollOrJump = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        syncVisibleSections();
      });
    };

    // Wait a beat so child DrawnBlock refs finish StrictMode registration cleanly
    const initTimer = window.setTimeout(() => {
      if (cancelled || mountTokenRef.current !== myMount) return;

      if (window.scrollY < window.innerHeight * 0.65) {
        enqueueSectionBuild('intro');
      } else {
        completeSectionImmediately('intro');
      }

      observer = new IntersectionObserver(
        (entries) => {
          if (cancelled || mountTokenRef.current !== myMount) return;
          const entering = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          for (const entry of entering) {
            enqueueSectionBuild(entry.target.id as NavSectionId);
          }
        },
        {
          rootMargin: '0px 0px -12% 0px',
          threshold: 0.03,
        },
      );
      elements.forEach((el) => observer?.observe(el));
      syncVisibleSections();
      window.addEventListener('scroll', onScrollOrJump, { passive: true });
    }, 160);

    return () => {
      cancelled = true;
      mountedRef.current = false;
      mountTokenRef.current += 1;
      buildTokenRef.current += 1;
      window.clearTimeout(initTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrJump);
      observer?.disconnect();
      stopRoamLoop();
      activeSectionRef.current = null;
      queueRunningRef.current = false;
      queuedSectionsRef.current = [];
      (['arch', 'sys', 'api', 'core'] as BuilderRoleId[]).forEach((role) => {
        roamingRolesRef.current[role] = false;
        stopRoleAnimation(role);
      });
    };
  }, [prefersReduced, enqueueSectionBuild, completeSectionImmediately, stopRoamLoop, stopRoleAnimation]);

  // Keep roaming cursors and their wander targets inside viewport on resize
  useEffect(() => {
    if (prefersReduced) return;
    const handleResize = () => {
      BUILDERS.forEach((b) => {
        const nx = clampAxis(cursorCoords[b.id].x.get(), 18, Math.max(38, window.innerWidth - 26));
        const ny = clampAxis(cursorCoords[b.id].y.get(), 68, Math.max(88, window.innerHeight - 28));
        cursorCoords[b.id].x.set(nx);
        cursorCoords[b.id].y.set(ny);
        const st = roamStateRef.current[b.id];
        st.targetX = clampAxis(st.targetX, 24, Math.max(64, window.innerWidth - 36));
        st.targetY = clampAxis(st.targetY, 76, Math.max(116, window.innerHeight - 36));
        updateFlipForX(b.id, nx);
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [prefersReduced, updateFlipForX]);

  // Subtle acknowledgment when user clicks while cursors are roaming
  useEffect(() => {
    if (prefersReduced) return;
    const handleClick = (event: PointerEvent) => {
      if (activeSectionRef.current !== null || event.button !== 0) return;
      const runSession = buildTokenRef.current;
      const idx = Math.floor(Math.random() * BUILDERS.length);
      const chosen = BUILDERS[idx];
      roamingRolesRef.current[chosen.id] = false;
      setCursorLabels((prev) => ({ ...prev, [chosen.id]: 'syncing' }));
      void flyCursorTo(
        chosen.id,
        event.clientX + (idx % 2 === 0 ? 34 : -34),
        event.clientY + (idx < 2 ? -24 : 24),
        0.4,
      ).then(() => {
        window.setTimeout(() => {
          if (
            mountedRef.current &&
            activeSectionRef.current === null &&
            buildTokenRef.current === runSession
          ) {
            startFreeRoam(chosen.id, runSession);
          }
        }, 420);
      });
    };
    window.addEventListener('pointerdown', handleClick, { passive: true });
    return () => window.removeEventListener('pointerdown', handleClick);
  }, [prefersReduced, flyCursorTo, startFreeRoam]);

  return (
    <SwarmContext.Provider
      value={{
        registerTarget,
        enqueueSectionBuild,
        nudgeBuilderToElement,
        isSectionBuilt,
      }}
    >
      {children}

      <AnimatePresence>
        {!prefersReduced && cursorsVisible && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
          >
            {BUILDERS.map((builder) => (
              <motion.div
                key={builder.id}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={{ duration: 0.25 }}
                style={{
                  x: cursorCoords[builder.id].x,
                  y: cursorCoords[builder.id].y,
                  willChange: 'transform',
                }}
                className="fixed top-0 left-0"
              >
                <BuilderCursorVisual
                  profile={builder}
                  actionLabel={cursorLabels[builder.id]}
                  isBuilding={buildingRoles[builder.id]}
                  flipBadgeLeft={flippedBadges[builder.id]}
                />
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </SwarmContext.Provider>
  );
}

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

/**
 * Wraps a UI block so its assigned builder cursor lands on top-left and drags
 * the crisp drafting box diagonally to the opposite corner in exact lockstep.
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
  const swarm = useCursorSwarm();
  const prefersReduced = useReducedMotion();
  const hostRef = useRef<HTMLDivElement>(null);

  const initialBuilt = Boolean(prefersReduced || swarm?.isSectionBuilt(sectionId));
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

    if (swarm.isSectionBuilt(sectionId)) {
      progress.jump(1);
      setPhase('built');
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
