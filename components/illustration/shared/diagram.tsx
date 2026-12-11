'use client';

import { cn } from '@/utils/cn';
import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  Bell,
  Braces,
  ChartColumn,
  Check,
  CreditCard,
  Database,
  GitCommitHorizontal,
  Layers,
  Lock,
  Mail,
  Package,
  Radio,
  Send,
  TriangleAlert,
  Undo2,
  User,
  Users,
  Webhook,
  X,
  Zap,
} from 'lucide-react';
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
  neutral: 'text-neutral-500',
  ok: 'text-neutral-300',
  warn: 'text-neutral-300',
  error: 'text-neutral-100',
  hit: 'text-neutral-300',
};

export const TONE_HEX: Record<Tone, string> = {
  neutral: '#525252',
  ok: '#a3a3a3',
  warn: '#d4d4d4',
  error: '#f5f5f5',
  hit: '#a3a3a3',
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
}: {
  rects: Record<Id, Rect>;
  edges: [Id, Id][];
  size: StageSize;
  hop?: Id[];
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
              stroke="rgba(255,255,255,0.07)"
              strokeWidth={1}
            />
            {dir && (
              // The active wire fills in the direction of travel, under the packet.
              <motion.line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="rgba(255,255,255,0.3)"
                strokeWidth={1.25}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

// --- Packet travelling along a hop ---

/** What a packet carries, shown as a small sign instead of text (the caption explains it). */
export type PacketSign =
  | 'request'
  | 'data'
  | 'database'
  | 'cache'
  | 'payment'
  | 'ok'
  | 'error'
  | 'undo'
  | 'event'
  | 'notify'
  | 'webhook'
  | 'mail'
  | 'analytics'
  | 'lock'
  | 'user'
  | 'commit'
  | 'deploy'
  | 'metrics'
  | 'traffic'
  | 'alert'
  | 'scale';

const PACKET_ICON: Record<PacketSign, LucideIcon> = {
  request: Send,
  data: Braces,
  database: Database,
  cache: Zap,
  payment: CreditCard,
  ok: Check,
  error: X,
  undo: Undo2,
  event: Radio,
  notify: Bell,
  webhook: Webhook,
  mail: Mail,
  analytics: ChartColumn,
  lock: Lock,
  user: User,
  commit: GitCommitHorizontal,
  deploy: Package,
  metrics: Activity,
  traffic: Users,
  alert: TriangleAlert,
  scale: Layers,
};

export function Packet({
  points,
  duration,
  sign,
}: {
  points: Point[];
  duration: number;
  sign: PacketSign;
}) {
  const Icon = PACKET_ICON[sign];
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
      <div className="flex size-[22px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#0a0a0a] text-neutral-200">
        <Icon className="size-3" strokeWidth={2.25} />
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
  active,
  dimmed,
  className,
  children,
}: {
  rect: Rect;
  /** Kept for callers; cards are neutral, so it isn't drawn. */
  color?: string;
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
        borderColor: active ? 'rgba(255, 255, 255, 0.32)' : 'rgba(255, 255, 255, 0.08)',
        opacity: dimmed ? 0.45 : 1,
      }}
      transition={{ duration: 0.35 }}
    >
      {children}
    </motion.div>
  );
}

/** A small, steady status light; the card's brighter border shows which one is active. */
export function StatusDot({ tone }: { tone: Tone; active?: boolean }) {
  const color = TONE_HEX[tone];
  return (
    <motion.span
      className="size-1.5 shrink-0 rounded-full"
      initial={false}
      animate={{ backgroundColor: color }}
      transition={{ duration: 0.3 }}
    />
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
        <span className="text-neutral-200">{icon}</span>
        <span className="font-mono text-[9.5px] font-bold tracking-wider text-neutral-200 uppercase">
          {label}
        </span>
        <div className="ml-auto h-[2px] w-12 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-neutral-300/80"
            initial={false}
            animate={{ width: `${((step + 1) / steps) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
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
