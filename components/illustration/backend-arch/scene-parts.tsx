'use client';

import { cn } from '@/utils/cn';
import { AnimatePresence, motion } from 'motion/react';

import type { Rect, Tone } from '../shared/diagram';
import type { Lane, Span } from './scenarios';
import { formatMs } from './scenarios';

// --- Trace / waterfall ---

const LANE_LABEL: Record<Lane, string> = {
  sync: 'Request',
  async: 'Background',
  ghost: 'If cache missed',
};

const SPAN_CLASS: Record<Tone, string> = {
  neutral: 'border-white/10 bg-white/[0.04] text-neutral-300',
  ok: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  hit: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
  warn: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  error: 'border-red-400/50 bg-red-500/10 text-red-300',
};

const BAR_CLASS: Record<Tone, string> = {
  neutral: 'bg-neutral-500',
  ok: 'bg-emerald-400',
  hit: 'bg-emerald-400',
  warn: 'bg-amber-400',
  error: 'bg-red-400',
};

function lanesOf(spans: Span[]) {
  return (['sync', 'async', 'ghost'] as const)
    .map((lane) => ({
      lane,
      items: spans.map((s, i) => ({ s, i })).filter((x) => x.s.lane === lane),
    }))
    .filter((l) => l.items.length > 0);
}

const laneTotal = (items: { s: Span; i: number }[], visible: number) =>
  items.filter((x) => x.i < visible).reduce((a, x) => a + x.s.ms, 0);

export function Trace({
  rect,
  spans,
  visible,
  caption,
  scenarioKey,
}: {
  rect: Rect;
  spans: Span[]; // all spans of the scenario, in order
  visible: number; // how many have happened so far
  caption: string;
  scenarioKey: string;
}) {
  const LABEL_W = 112;
  const TOTAL_W = 70;
  const GAP = 4;
  const MIN_W = 74;
  const trackW = rect.w - 24 - LABEL_W - TOTAL_W;

  return (
    <div
      className="absolute flex flex-col rounded-2xl border border-white/[0.06] bg-[#0b0b0b] px-3 py-2.5"
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
    >
      <div className="mb-2.5 flex items-center gap-2">
        <span className="rounded-md bg-orange-500/10 px-1.5 py-0.5 font-mono text-[9.5px] font-bold tracking-wider text-orange-300 uppercase">
          Trace
        </span>
        <div className="relative h-[18px] min-w-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={caption}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 truncate text-[13px] font-medium text-neutral-100"
            >
              {caption}
            </motion.span>
          </AnimatePresence>
        </div>
        <span className="font-mono text-[9px] text-neutral-600">bar width ≈ √time</span>
      </div>

      <div className="flex flex-col gap-2">
        {lanesOf(spans).map(({ lane, items }) => {
          const sumSqrt = items.reduce((a, x) => a + Math.sqrt(x.s.ms), 0);
          const free = trackW - items.length * MIN_W - (items.length - 1) * GAP;
          const total = laneTotal(items, visible);
          const ghost = lane === 'ghost';
          return (
            <div key={lane} className="flex items-center">
              <div
                style={{ width: LABEL_W }}
                className="font-mono text-[9.5px] tracking-wider text-neutral-500 uppercase"
              >
                {LANE_LABEL[lane]}
              </div>
              <div className="flex" style={{ width: trackW, gap: GAP }}>
                {items.map(({ s, i }) => {
                  const w = MIN_W + (Math.sqrt(s.ms) / sumSqrt) * free;
                  const shown = i < visible;
                  return (
                    <motion.div
                      key={`${scenarioKey}-${i}`}
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: shown ? w : 0, opacity: shown ? 1 : 0 }}
                      transition={{ duration: 0.45, ease: 'easeOut' }}
                      className={cn(
                        'flex h-6 shrink-0 items-center justify-between overflow-hidden rounded-md border px-1.5 font-mono text-[9.5px] whitespace-nowrap',
                        ghost
                          ? 'border-dashed border-white/15 text-neutral-500'
                          : SPAN_CLASS[s.tone ?? 'neutral'],
                      )}
                    >
                      <span className="truncate">{s.label}</span>
                      <span className="ml-1 font-semibold">{formatMs(s.ms)}</span>
                    </motion.div>
                  );
                })}
              </div>
              <div
                style={{ width: TOTAL_W }}
                className={cn(
                  'text-right font-mono text-[11.5px] font-bold',
                  ghost ? 'text-neutral-500' : 'text-neutral-100',
                )}
              >
                {total ? formatMs(total) : '—'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Small version for the portrait layout: one thin segmented bar per lane. */
export function MiniTrace({
  rect,
  spans,
  visible,
}: {
  rect: Rect;
  spans: Span[];
  visible: number;
}) {
  return (
    <div
      className="absolute flex flex-col justify-center gap-2 rounded-xl border border-white/[0.06] bg-[#0b0b0b] px-2.5"
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
    >
      {lanesOf(spans).map(({ lane, items }) => {
        const total = laneTotal(items, visible);
        return (
          <div key={lane}>
            <div className="flex justify-between font-mono text-[10px]">
              <span className="tracking-wider text-neutral-500 uppercase">{LANE_LABEL[lane]}</span>
              <span
                className={lane === 'ghost' ? 'text-neutral-500' : 'font-bold text-neutral-100'}
              >
                {total ? formatMs(total) : '—'}
              </span>
            </div>
            <div className="mt-1 flex h-1.5 gap-0.5">
              {items.map(({ s, i }) => (
                <motion.div
                  key={i}
                  style={{ flexGrow: Math.sqrt(s.ms), flexBasis: 0 }}
                  initial={false}
                  animate={{ opacity: i < visible ? 1 : 0.12 }}
                  className={cn(
                    'h-full rounded-full',
                    lane === 'ghost' ? 'bg-neutral-600' : BAR_CLASS[s.tone ?? 'neutral'],
                  )}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
