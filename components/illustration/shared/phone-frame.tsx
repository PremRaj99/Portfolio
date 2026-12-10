'use client';

import { cn } from '@/utils/cn';
import { ChevronLeft } from 'lucide-react';
import type { ReactNode } from 'react';

import type { Rect } from './diagram';

// Phones are designed at 200×400 and scaled into their layout rect (which must be 1:2).
export const PHONE_W = 200;
export const PHONE_H = 400;

/** Phone hardware: bezel, dynamic island and status bar. Children fill the screen below it. */
export function PhoneFrame({ rect, children }: { rect: Rect; children: ReactNode }) {
  return (
    <div className="absolute" style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}>
      <div
        style={{
          width: PHONE_W,
          height: PHONE_H,
          transform: `scale(${rect.w / PHONE_W})`,
          transformOrigin: 'top left',
        }}
        className="relative rounded-[30px] border border-white/10 bg-black p-[7px] shadow-2xl shadow-black/60"
      >
        {/* Dynamic island */}
        <div className="pointer-events-none absolute top-[12px] left-1/2 z-30 h-[13px] w-[54px] -translate-x-1/2 rounded-full bg-black" />

        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[24px] bg-[#0f0f0f] text-white">
          <StatusBar />
          {children}
        </div>
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <div className="flex h-7 shrink-0 items-center justify-between px-4 pt-1 text-[9px] font-semibold">
      <span>9:41</span>
      <div className="flex items-center gap-1">
        <div className="flex items-end gap-[1.5px]">
          {[3, 4.5, 6, 7.5].map((h) => (
            <span key={h} className="w-[2px] rounded-[1px] bg-white/80" style={{ height: h }} />
          ))}
        </div>
        <div className="ml-0.5 flex h-[7px] w-[14px] items-center rounded-[2px] border border-white/60 p-[1px]">
          <div className="h-full w-[70%] rounded-[1px] bg-white/80" />
        </div>
      </div>
    </div>
  );
}

export function ScreenHeader({
  title,
  sub,
  right,
}: {
  title: string;
  sub?: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-1.5 px-3 pt-1 pb-2">
      <ChevronLeft className="size-3.5 text-neutral-400" />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[12px] leading-tight font-bold">{title}</div>
        {sub && <div className="truncate text-[8.5px] text-neutral-500">{sub}</div>}
      </div>
      {right}
    </div>
  );
}

export function Row({ l, r, className }: { l: ReactNode; r: ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-center justify-between', className)}>
      <span>{l}</span>
      <span>{r}</span>
    </div>
  );
}
