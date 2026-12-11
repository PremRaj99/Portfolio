'use client';

import { cn } from '@/utils/cn';
import { AnimatePresence, motion } from 'motion/react';

import type { Rect, Tone } from './diagram';
import { TONE_TEXT } from './diagram';

export type LogLine = { event: string; detail: string; tone?: Tone };
/** A log line stamped with a (fake) wall-clock time in ms since midnight. */
export type TimedLog = LogLine & { at: number; key: string };

export function formatClock(ms: number) {
  const pad = (n: number, l = 2) => String(n).padStart(l, '0');
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(ms % 1000, 3)}`;
}

/** Full layout: a live log of what each part of the system did, newest first. */
export function EventLog({
  rect,
  log,
  caption,
  sources,
}: {
  rect: Rect;
  log: TimedLog[];
  caption: string;
  /** Small label on the right, e.g. "locks · webhooks · email". */
  sources: string;
}) {
  return (
    <div
      className="absolute flex flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0b0b0b] px-3 py-2.5"
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
    >
      <div className="mb-2 flex items-center gap-2">
        <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 font-mono text-[9.5px] font-bold tracking-wider text-neutral-200 uppercase">
          Event log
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
        <span className="font-mono text-[9px] text-neutral-600">{sources}</span>
      </div>

      <div className="flex flex-col gap-0.5 font-mono">
        {log.length === 0 && (
          <div className="px-1.5 py-0.5 text-[10px] text-neutral-600">no events yet…</div>
        )}
        <AnimatePresence initial={false}>
          {log.slice(0, 4).map((l, i) => (
            <motion.div
              key={l.key}
              layout
              initial={{ opacity: 0, x: -10, backgroundColor: 'rgba(255, 255, 255, 0.07)' }}
              animate={{
                opacity: i === 0 ? 1 : 0.65,
                x: 0,
                backgroundColor: 'rgba(255, 255, 255, 0)',
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-[92px_210px_1fr] items-center rounded px-1.5 py-[3px]"
            >
              <span className="text-[9.5px] text-neutral-600">{formatClock(l.at)}</span>
              <span
                className={cn(
                  'truncate text-[10.5px] font-semibold',
                  TONE_TEXT[l.tone ?? 'neutral'],
                )}
              >
                {l.event}
              </span>
              <span className="truncate text-[10px] text-neutral-400">{l.detail}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Portrait layout: the last three events, no timestamps. */
export function MiniEventLog({ rect, log }: { rect: Rect; log: TimedLog[] }) {
  return (
    <div
      className="absolute flex flex-col justify-center gap-0.5 overflow-hidden rounded-xl border border-white/[0.06] bg-[#0b0b0b] px-2.5 font-mono"
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
    >
      <div className="mb-0.5 text-[9px] font-bold tracking-wider text-neutral-200 uppercase">
        Event log
      </div>
      {log.length === 0 && <div className="text-[9.5px] text-neutral-600">no events yet…</div>}
      {log.slice(0, 3).map((l, i) => (
        <motion.div
          key={l.key}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: i === 0 ? 1 : 0.6, x: 0 }}
          className="flex gap-1.5 truncate text-[9.5px]"
        >
          <span className={cn('shrink-0 font-semibold', TONE_TEXT[l.tone ?? 'neutral'])}>
            {l.event}
          </span>
          <span className="truncate text-neutral-500">{l.detail}</span>
        </motion.div>
      ))}
    </div>
  );
}
