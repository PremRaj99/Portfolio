'use client';

import { useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';

/**
 * Shared scaling for the skill illustrations.
 *
 * Each illustration is drawn on a fixed "virtual" stage (e.g. 960×600) and scaled
 * to fit its box. The box's shape picks one of three layouts:
 *  - full:     roomy landscape (desktop modal) → every detail
 *  - compact:  small cards (mobile + desktop grid) → hero objects + one caption
 *  - portrait: tall boxes (mobile modal) → stacked layout
 */
export type StageMode = 'full' | 'compact' | 'portrait';
export type StageSize = { w: number; h: number };

export function pickStageMode(w: number, h: number): StageMode {
  if (h > w * 1.15) return 'portrait';
  if (w >= 700 && h >= 440) return 'full';
  return 'compact';
}

export function useScaledStage(sizes: Record<StageMode, StageSize>, maxScale = 1.2) {
  const rootRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const [rootBox, setRootBox] = useState<StageSize | null>(null);
  const [areaBox, setAreaBox] = useState<StageSize | null>(null);
  const [inView, setInView] = useState(false);
  const reducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    const root = rootRef.current;
    const area = areaRef.current;
    if (!root || !area) return;

    const measure = () => {
      setRootBox({ w: root.clientWidth, h: root.clientHeight });
      setAreaBox({ w: area.clientWidth, h: area.clientHeight });
    };
    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(root);
    ro.observe(area);

    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.15,
    });
    io.observe(root);

    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const mode: StageMode = rootBox ? pickStageMode(rootBox.w, rootBox.h) : 'compact';
  const size = sizes[mode];
  const scale =
    areaBox && areaBox.w > 0 && areaBox.h > 0
      ? Math.min(areaBox.w / size.w, areaBox.h / size.h, maxScale)
      : 0;

  return { rootRef, areaRef, mode, size, scale, inView, reducedMotion };
}

/** Fixed-size stage, centred and scaled inside its measured area. */
export function StageCanvas({
  size,
  scale,
  children,
}: {
  size: StageSize;
  scale: number;
  children: ReactNode;
}) {
  if (!scale) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: size.w,
        height: size.h,
        transform: `translate(-50%, -50%) scale(${scale})`,
        transformOrigin: 'center center',
      }}
    >
      {children}
    </div>
  );
}
