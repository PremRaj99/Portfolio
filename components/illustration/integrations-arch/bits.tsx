'use client';

import { useEffect, useState } from 'react';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * Hold timer for the Redis seat lock. Ticks once a second from `from`,
 * or races down to 0:00 over `fastMs` (the "walks away" scenario).
 */
export function Countdown({ from, fastMs }: { from: number; fastMs?: number }) {
  const [value, setValue] = useState(from);

  useEffect(() => {
    setValue(from);
    if (fastMs) {
      const start = performance.now();
      let raf = 0;
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / fastMs);
        setValue(Math.round(from * (1 - p * p)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }
    const id = setInterval(() => setValue((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(id);
  }, [from, fastMs]);

  return <span className="tabular-nums">{fmt(value)}</span>;
}

// --- Deterministic fake QR code (just a pattern, encodes nothing) ---

const QR_N = 21;

function finder(x: number, y: number, ox: number, oy: number) {
  const dx = x - ox;
  const dy = y - oy;
  if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return null;
  const ring = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
  return ring !== 2; // 7×7 square, white ring, 3×3 centre
}

const QR_CELLS: boolean[] = (() => {
  let seed = 48213;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const cells: boolean[] = [];
  for (let y = 0; y < QR_N; y++) {
    for (let x = 0; x < QR_N; x++) {
      const f = finder(x, y, 0, 0) ?? finder(x, y, QR_N - 7, 0) ?? finder(x, y, 0, QR_N - 7);
      const nearFinder = (x < 8 && y < 8) || (x >= QR_N - 8 && y < 8) || (x < 8 && y >= QR_N - 8);
      cells.push(f ?? (nearFinder ? false : rand() > 0.52));
    }
  }
  return cells;
})();

export function QrCode({ size, className }: { size: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={`-1 -1 ${QR_N + 2} ${QR_N + 2}`}
      className={className}
      shapeRendering="crispEdges"
    >
      <rect x={-1} y={-1} width={QR_N + 2} height={QR_N + 2} fill="#fff" rx={1} />
      {QR_CELLS.map((on, i) =>
        on ? (
          <rect key={i} x={i % QR_N} y={Math.floor(i / QR_N)} width={1} height={1} fill="#0a0a0a" />
        ) : null,
      )}
    </svg>
  );
}
