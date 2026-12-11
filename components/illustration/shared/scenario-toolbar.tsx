'use client';

import { cn } from '@/utils/cn';
import type { ReactNode } from 'react';

export type ScenarioOption<T extends string> = {
  id: T;
  label: string;
  /** Used in narrow (dense) toolbars so all options fit on one row. */
  shortLabel?: string;
  icon: ReactNode;
};

/**
 * Pill buttons that switch an illustration's scenario.
 * Clicks are stopped here so they don't also open the full-screen view of the card.
 */
export default function ScenarioToolbar<T extends string>({
  options,
  value,
  onChange,
  dense = false,
}: {
  options: ScenarioOption<T>[];
  value: T;
  onChange: (id: T) => void;
  dense?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label="Choose a scenario"
      className={cn(
        'flex flex-wrap items-center justify-center px-2 pt-2 pb-1',
        dense ? 'gap-1.5' : 'gap-2',
      )}
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          aria-label={o.label}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onChange(o.id);
          }}
          className={cn(
            'flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-3.5 text-xs font-medium text-neutral-400 backdrop-blur-md transition-colors duration-200 hover:bg-white/10 hover:text-neutral-200 focus-visible:outline-2 focus-visible:outline-neutral-400',
            dense && 'gap-1 px-3 text-[11.5px]',
            value === o.id && 'border-white/30 bg-white/15 text-white',
          )}
        >
          {o.icon}
          {dense ? (o.shortLabel ?? o.label) : o.label}
        </button>
      ))}
    </div>
  );
}
