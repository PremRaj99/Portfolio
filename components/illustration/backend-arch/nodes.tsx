'use client';

import { cn } from '@/utils/cn';
import { UtensilsCrossed } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import type { NodeMeta, Rect, Tone } from '../shared/diagram';
import { CardHeader, MiniTileFrame, NodeFrame, NoteLine } from '../shared/diagram';
import type { DbRow, ServiceId, Snapshot } from './scenarios';
import {
  ApiGatewayLogo,
  KafkaLogo,
  NotificationLogo,
  OrderLogo,
  PaymentLogo,
  PostgresLogo,
  RedisLogo,
} from './svgs';

export const NODE_META: Record<ServiceId, NodeMeta> = {
  gateway: {
    title: 'API Gateway',
    short: 'Gateway',
    tech: 'Auth · Rate limit',
    color: '#a78bfa',
    icon: (c) => <ApiGatewayLogo className={c} />,
  },
  menu: {
    title: 'Menu Service',
    short: 'Menu',
    tech: 'Node.js · REST',
    color: '#fbbf24',
    icon: (c) => <UtensilsCrossed className={cn(c, 'text-neutral-300')} strokeWidth={1.75} />,
  },
  order: {
    title: 'Order Service',
    short: 'Order',
    tech: 'Node.js · gRPC',
    color: '#22d3ee',
    icon: (c) => <OrderLogo className={c} />,
  },
  payment: {
    title: 'Payment Service',
    short: 'Payment',
    tech: 'UPI · Cards',
    color: '#818cf8',
    icon: (c) => <PaymentLogo className={c} />,
  },
  notify: {
    title: 'Notification',
    short: 'Notify',
    tech: 'Worker · FCM push',
    color: '#f472b6',
    icon: (c) => <NotificationLogo className={c} />,
  },
  redis: {
    title: 'Redis',
    short: 'Redis',
    tech: 'Cache · Sessions',
    color: '#f87171',
    icon: (c) => <RedisLogo className={c} />,
  },
  postgres: {
    title: 'PostgreSQL',
    short: 'Postgres',
    tech: 'Orders DB · ACID',
    color: '#38bdf8',
    icon: (c) => <PostgresLogo className={c} />,
  },
  kafka: {
    title: 'Kafka',
    short: 'Kafka',
    tech: 'Event bus',
    color: '#e5e5e5',
    icon: (c) => <KafkaLogo className={c} />,
  },
};

// --- Full-size cards (full + portrait layouts) ---

export function ServiceCard({
  id,
  rect,
  snap,
  active,
}: {
  id: ServiceId;
  rect: Rect;
  snap: Snapshot;
  active: boolean;
}) {
  const meta = NODE_META[id];
  const note = snap.notes[id];
  const dimmed = id === 'postgres' && snap.dbSkipped;

  return (
    <NodeFrame
      rect={rect}
      color={meta.color}
      active={active}
      dimmed={dimmed}
      className="flex flex-col p-2.5"
    >
      <CardHeader meta={meta} note={note} active={active} />
      <NoteLine note={note} className="mt-1.5" />
      {id === 'gateway' && <RateBar rate={snap.rate} />}
      {id === 'redis' && <RedisKeys hit={snap.redisHit} rate={snap.rate} />}
      {id === 'postgres' && <OrdersTable db={snap.db} />}
      {id === 'kafka' && <EventLane events={snap.kafkaEvents} />}
    </NodeFrame>
  );
}

function RateBar({ rate }: { rate: number }) {
  return (
    <div className="mt-auto">
      <div className="mb-1 flex justify-between font-mono text-[9px] text-neutral-500">
        <span>rate limit</span>
        <span>{rate}/100</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          className="h-full rounded-full bg-neutral-300/70"
          initial={false}
          animate={{ width: `${rate}%` }}
        />
      </div>
    </div>
  );
}

function RedisKeys({ hit, rate }: { hit: boolean; rate: number }) {
  const rows = [
    { k: 'session:u91', v: 'TTL 29m', hot: false },
    { k: 'menu:42', v: hit ? 'HIT · 24 items' : '24 items', hot: hit },
    { k: 'rate:u91', v: `${rate}/100`, hot: false },
  ];
  return (
    <div className="mt-1.5 flex flex-col gap-0.5 font-mono text-[9.5px]">
      {rows.map((r) => (
        <motion.div
          key={r.k}
          initial={false}
          animate={{
            backgroundColor: r.hot ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.025)',
          }}
          className="flex justify-between rounded px-1.5 py-px"
        >
          <span className={r.hot ? 'text-neutral-200' : 'text-neutral-400'}>{r.k}</span>
          <span className={r.hot ? 'font-semibold text-neutral-200' : 'text-neutral-500'}>
            {r.v}
          </span>
        </motion.div>
      ))}
    </div>
  );
}

const DB_ROWS = [
  { id: 8810, item: 'Masala Dosa ×1', status: 'DELIVERED' },
  { id: 8811, item: 'Paneer Roll ×2', status: 'ON THE WAY' },
];

const NEW_ROW: Record<Exclude<DbRow, 'none'>, { status: string; cls: string }> = {
  pending: { status: 'PENDING', cls: 'bg-white/[0.06] text-neutral-200' },
  paid: { status: 'PAID', cls: 'bg-white/[0.06] text-neutral-200' },
  rollback: { status: 'ROLLBACK', cls: 'bg-white/[0.06] text-neutral-200 line-through' },
};

function OrdersTable({ db }: { db: DbRow }) {
  const grid = 'grid grid-cols-[34px_1fr_auto] gap-x-2 rounded px-1.5 py-px';
  return (
    <div className="mt-1.5 flex flex-col gap-0.5 font-mono text-[9.5px]">
      <div className={cn(grid, 'text-[8.5px] tracking-wider text-neutral-600 uppercase')}>
        <span>id</span>
        <span>item</span>
        <span>status</span>
      </div>
      {DB_ROWS.map((r) => (
        <div key={r.id} className={cn(grid, 'text-neutral-500')}>
          <span>{r.id}</span>
          <span className="truncate">{r.item}</span>
          <span>{r.status}</span>
        </div>
      ))}
      <AnimatePresence>
        {db !== 'none' && (
          <motion.div
            key="new-row"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className={cn(grid, 'font-semibold', NEW_ROW[db].cls)}
          >
            <span>8812</span>
            <span className="truncate">Biryani ×2 …</span>
            <span>{NEW_ROW[db].status}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function EventLane({ events }: { events: string[] }) {
  const old = ['order.picked', 'order.delivered'];
  return (
    <div className="mt-1.5 flex gap-1 overflow-hidden font-mono text-[9px]">
      <AnimatePresence initial={false}>
        {events.map((e, i) => (
          <motion.span
            key={`${e}-${events.length - i}`}
            layout
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            className="shrink-0 rounded border border-white/40 bg-white/[0.06] px-1.5 py-0.5 text-neutral-200"
          >
            {e}
          </motion.span>
        ))}
        {old.map((e) => (
          <motion.span
            key={e}
            layout
            className="shrink-0 rounded border border-white/10 px-1.5 py-0.5 text-neutral-500"
          >
            {e}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}

// --- Mini tiles (compact layout) ---

const DB_CHIP: Record<DbRow, { text: string; tone: Tone }> = {
  none: { text: '8,811 rows', tone: 'neutral' },
  pending: { text: 'PENDING', tone: 'warn' },
  paid: { text: 'PAID', tone: 'ok' },
  rollback: { text: 'ROLLBACK', tone: 'error' },
};

export function MiniTile({
  id,
  rect,
  snap,
  active,
}: {
  id: ServiceId;
  rect: Rect;
  snap: Snapshot;
  active: boolean;
}) {
  const meta = NODE_META[id];
  const note = snap.notes[id];
  const dimmed = id === 'postgres' && snap.dbSkipped;

  let chip: { text: string; tone: Tone } | null = null;
  if (id === 'gateway') chip = { text: `${snap.rate}/100`, tone: 'neutral' };
  if (id === 'redis')
    chip = snap.redisHit ? { text: 'HIT ⚡', tone: 'hit' } : { text: 'cache', tone: 'neutral' };
  if (id === 'postgres')
    chip = snap.dbSkipped ? { text: 'skipped', tone: 'neutral' } : DB_CHIP[snap.db];
  if (id === 'kafka')
    chip = snap.kafkaEvents[0]
      ? { text: snap.kafkaEvents[0], tone: 'ok' }
      : { text: 'orders', tone: 'neutral' };

  return (
    <MiniTileFrame
      meta={meta}
      rect={rect}
      note={note}
      active={active}
      dimmed={dimmed}
      chip={chip}
    />
  );
}
