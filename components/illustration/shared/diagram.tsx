'use client';

import { cn } from '@/utils/cn';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';

import type { StageSize } from './use-scaled-stage';

/**
 * Building blocks shared by the "story" illustrations (Backend, Integrations…):
 * geometry for wires between cards, a packet that travels along them, card chrome,
 * and the caption box used by the small layouts.
 */

// --- Types & tones ---

export type Rect = { x: number; y: number; w: number; h: number };
export type Point = { x: number; y: number };
export type Tone = 'neutral' | 'ok' | 'warn' | 'error' | 'hit';
export type Note = { text: string; tone?: Tone };

export const TONE_TEXT: Record<Tone, string> = {
  neutral: 'text-neutral-400',
  ok: 'text-emerald-400',
  warn: 'text-amber-300',
  error: 'text-red-400',
  hit: 'text-emerald-300',
};

export const TONE_HEX: Record<Tone, string> = {
  neutral: '#a3a3a3',
  ok: '#34d399',
  warn: '#fcd34d',
  error: '#f87171',
  hit: '#6ee7b7',
};

export function rgba(hex: string, alpha: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

// --- Geometry ---

export const edgeKey = (a: string, b: string) => [a, b].sort().join('~');

export const center = (r: Rect): Point => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

/** Point where the line from the rect's centre towards `toward` leaves the rect. */
export function edgePoint(r: Rect, toward: Point, pad = 4): Point {
  const c = center(r);
  const dx = toward.x - c.x;
  const dy = toward.y - c.y;
  if (!dx && !dy) return c;
  const t = Math.min(
    dx ? r.w / 2 / Math.abs(dx) : Infinity,
    dy ? r.h / 2 / Math.abs(dy) : Infinity,
  );
  const len = Math.hypot(dx, dy);
  return { x: c.x + dx * t + (dx / len) * pad, y: c.y + dy * t + (dy / len) * pad };
}

/** Points a packet passes through when it hops card → card → card. */
export function hopPoints<Id extends string>(rects: Record<Id, Rect>, hop: Id[]): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i < hop.length - 1; i++) {
    const a = rects[hop[i]];
    const b = rects[hop[i + 1]];
    pts.push(edgePoint(a, center(b)), edgePoint(b, center(a)));
  }
  return pts;
}

// --- Wires ---

export function Wires<Id extends string>({
  rects,
  edges,
  size,
  hop,
  color,
}: {
  rects: Record<Id, Rect>;
  edges: [Id, Id][];
  size: StageSize;
  hop?: Id[];
  color: string;
}) {
  // Active edges, remembering which way the packet travels along each.
  const active = new Map<string, [Id, Id]>();
  if (hop) {
    for (let i = 0; i < hop.length - 1; i++) {
      active.set(edgeKey(hop[i], hop[i + 1]), [hop[i], hop[i + 1]]);
    }
  }

  return (
    <svg
      className="pointer-events-none absolute inset-0"
      width={size.w}
      height={size.h}
      viewBox={`0 0 ${size.w} ${size.h}`}
      fill="none"
    >
      {edges.map(([a, b]) => {
        const key = edgeKey(a, b);
        const ra = rects[a];
        const rb = rects[b];
        const pa = edgePoint(ra, center(rb));
        const pb = edgePoint(rb, center(ra));
        const dir = active.get(key);
        const [from, to] = dir && dir[0] === b ? [pb, pa] : [pa, pb];
        return (
          <g key={key}>
            <line
              x1={pa.x}
              y1={pa.y}
              x2={pb.x}
              y2={pb.y}
              stroke="rgba(255,255,255,0.09)"
              strokeWidth={1.5}
            />
            {dir && (
              <motion.line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={color}
                strokeOpacity={0.75}
                strokeWidth={2}
                strokeLinecap="round"
                strokeDasharray="5 9"
                initial={{ strokeDashoffset: 0 }}
                animate={{ strokeDashoffset: -28 }}
                transition={{ duration: 0.6, repeat: Infinity, ease: 'linear' }}
              />
            )}
            <circle cx={pa.x} cy={pa.y} r={2.5} fill="#404040" />
            <circle cx={pb.x} cy={pb.y} r={2.5} fill="#404040" />
          </g>
        );
      })}
    </svg>
  );
}

// --- Packet travelling along a hop ---

export function Packet({
  points,
  duration,
  label,
  color,
}: {
  points: Point[];
  duration: number;
  label: string;
  color: string;
}) {
  const dists = [0];
  for (let i = 1; i < points.length; i++) {
    dists.push(
      dists[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y),
    );
  }
  const total = dists[dists.length - 1] || 1;
  const times = dists.map((d) => d / total);

  return (
    <motion.div
      className="pointer-events-none absolute top-0 left-0 z-30"
      initial={{ x: points[0].x, y: points[0].y, opacity: 0 }}
      animate={{ x: points.map((p) => p.x), y: points.map((p) => p.y), opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{
        x: { duration, times, ease: 'easeInOut' },
        y: { duration, times, ease: 'easeInOut' },
        opacity: { duration: 0.15 },
      }}
    >
      <div className="-translate-x-1/2 -translate-y-1/2">
        <div
          className="flex items-center gap-1.5 rounded-full border bg-[#0a0a0a] px-2 py-[3px] font-mono text-[10.5px] font-semibold whitespace-nowrap"
          style={{ borderColor: color, color, boxShadow: `0 0 18px ${color}55` }}
        >
          <span className="size-1.5 rounded-full" style={{ backgroundColor: color }} />
          {label}
        </div>
      </div>
    </motion.div>
  );
}

// --- Card chrome ---

export type NodeMeta = {
  title: string;
  short: string;
  tech: string;
  color: string;
  icon: (cls: string) => ReactNode;
};

export function NodeFrame({
  rect,
  color,
  active,
  dimmed,
  className,
  children,
}: {
  rect: Rect;
  color: string;
  active: boolean;
  dimmed?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      className={cn('absolute overflow-hidden rounded-xl border bg-[#0c0c0c]', className)}
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
      initial={false}
      animate={{
        borderColor: active ? rgba(color, 0.7) : 'rgba(255, 255, 255, 0.08)',
        boxShadow: active
          ? `0 0 0 1px ${rgba(color, 0.3)}, 0 0 28px ${rgba(color, 0.22)}`
          : '0 0 0 0px rgba(0, 0, 0, 0), 0 0 0px rgba(0, 0, 0, 0)',
        opacity: dimmed ? 0.45 : 1,
      }}
      transition={{ duration: 0.35 }}
    >
      {children}
    </motion.div>
  );
}

export function StatusDot({ tone, active }: { tone: Tone; active: boolean }) {
  const color = tone === 'neutral' ? '#525252' : TONE_HEX[tone];
  return (
    <span className="relative flex size-2 shrink-0">
      {active && (
        <span
          className="absolute inset-0 animate-ping rounded-full opacity-70"
          style={{ backgroundColor: color }}
        />
      )}
      <span className="relative size-2 rounded-full" style={{ backgroundColor: color }} />
    </span>
  );
}

export function NoteLine({ note, className }: { note: Note; className?: string }) {
  return (
    <div className={cn('relative h-[15px] overflow-hidden', className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={note.text}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className={cn(
            'absolute inset-0 truncate font-mono text-[10.5px]',
            TONE_TEXT[note.tone ?? 'neutral'],
          )}
        >
          {note.text}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function CardHeader({
  meta,
  note,
  active,
}: {
  meta: NodeMeta;
  note: Note;
  active: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.04]">
        {meta.icon('size-[18px]')}
      </div>
      <div className="min-w-0 flex-1 leading-tight">
        <div className="truncate text-[12.5px] font-bold text-neutral-100">{meta.title}</div>
        <div className="truncate font-mono text-[9.5px] text-neutral-500">{meta.tech}</div>
      </div>
      <StatusDot tone={note.tone ?? 'neutral'} active={active} />
    </div>
  );
}

/** Small tile used in the compact layout: icon, short name and one status chip. */
export function MiniTileFrame({
  meta,
  rect,
  note,
  active,
  dimmed,
  chip,
}: {
  meta: NodeMeta;
  rect: Rect;
  note: Note;
  active: boolean;
  dimmed?: boolean;
  chip?: { text: ReactNode; tone?: Tone } | null;
}) {
  return (
    <NodeFrame
      rect={rect}
      color={meta.color}
      active={active}
      dimmed={dimmed}
      className="flex flex-col items-center justify-center gap-0.5 rounded-lg px-1"
    >
      <span className="absolute top-1.5 right-1.5">
        <StatusDot tone={note.tone ?? 'neutral'} active={active} />
      </span>
      {meta.icon('size-5')}
      <span className="text-[10.5px] leading-tight font-bold text-neutral-100">{meta.short}</span>
      {chip && (
        <span
          className={cn(
            'max-w-full truncate font-mono text-[9px] leading-tight',
            TONE_TEXT[chip.tone ?? 'neutral'],
          )}
        >
          {chip.text}
        </span>
      )}
    </NodeFrame>
  );
}

// --- Caption box (compact + portrait) ---

export function CaptionBox({
  rect,
  icon,
  label,
  caption,
  step,
  steps,
  large,
}: {
  rect: Rect;
  icon: ReactNode;
  label: string;
  caption: string;
  step: number;
  steps: number;
  large?: boolean;
}) {
  return (
    <div
      className="absolute flex flex-col justify-center rounded-xl border border-white/[0.06] bg-[#0b0b0b] px-2.5"
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
    >
      <div className="flex items-center gap-1.5">
        <span className="text-orange-300">{icon}</span>
        <span className="font-mono text-[9.5px] font-bold tracking-wider text-orange-300 uppercase">
          {label}
        </span>
        <div className="ml-auto flex gap-[3px]">
          {Array.from({ length: steps }).map((_, i) => (
            <span
              key={i}
              className={cn('size-[4px] rounded-full', i <= step ? 'bg-orange-300' : 'bg-white/15')}
            />
          ))}
        </div>
      </div>
      <div className={cn('relative mt-1 overflow-hidden', large ? 'h-[34px]' : 'h-[16px]')}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={caption}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'absolute inset-0 leading-snug font-medium text-neutral-100',
              large ? 'text-[13px]' : 'truncate text-[11.5px]',
            )}
          >
            {caption}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
