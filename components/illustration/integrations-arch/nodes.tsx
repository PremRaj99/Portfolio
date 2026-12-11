'use client';

import { cn } from '@/utils/cn';
import { Mail, Webhook } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { FaNodeJs } from 'react-icons/fa';
import { SiGoogleanalytics, SiRazorpay, SiRedis, SiStripe } from 'react-icons/si';

import type { NodeMeta, Rect, Tone } from '../shared/diagram';
import { CardHeader, MiniTileFrame, NodeFrame, NoteLine } from '../shared/diagram';
import { Countdown, QrCode } from './bits';
import type { Funnel, LockState, Provider, Scenario, ServiceId, Snapshot } from './scenarios';
import { BASE_FUNNEL, WEBHOOK_EVENT } from './scenarios';

export const NODE_META: Record<ServiceId, NodeMeta> = {
  api: {
    title: 'Booking API',
    short: 'API',
    tech: 'Next.js routes · Node',
    color: '#fb923c',
    icon: (c) => <FaNodeJs className={cn(c, 'text-emerald-400')} />,
  },
  redis: {
    title: 'Redis',
    short: 'Redis',
    tech: 'Seat locks · TTL',
    color: '#f87171',
    icon: (c) => <SiRedis className={cn(c, 'text-red-500')} />,
  },
  razorpay: {
    title: 'Razorpay',
    short: 'Razorpay',
    tech: 'UPI · Cards · India',
    color: '#3395FF',
    icon: (c) => <SiRazorpay className={cn(c, 'text-[#3395FF]')} />,
  },
  stripe: {
    title: 'Stripe',
    short: 'Stripe',
    tech: 'Cards · Global',
    color: '#635BFF',
    icon: (c) => <SiStripe className={cn(c, 'text-[#635BFF]')} />,
  },
  webhook: {
    title: 'Webhook handler',
    short: 'Webhook',
    tech: 'POST /api/webhooks',
    color: '#a78bfa',
    icon: (c) => <Webhook className={cn(c, 'text-neutral-300')} strokeWidth={1.75} />,
  },
  email: {
    title: 'Email',
    short: 'Email',
    tech: 'Resend · transactional',
    color: '#38bdf8',
    icon: (c) => <Mail className={cn(c, 'text-neutral-300')} strokeWidth={1.75} />,
  },
  analytics: {
    title: 'Google Analytics 4',
    short: 'GA4',
    tech: 'Funnel · events',
    color: '#fbbf24',
    icon: (c) => <SiGoogleanalytics className={cn(c, 'text-amber-400')} />,
  },
};

type CardProps = {
  id: ServiceId;
  rect: Rect;
  snap: Snapshot;
  scenario: Scenario;
  active: boolean;
  fastMs: number;
};

const isDimmed = (id: ServiceId, scenario: Scenario) =>
  (id === 'razorpay' || id === 'stripe') && scenario.idle.includes(id);

// --- Full-size cards (full + portrait layouts) ---

export function ServiceCard({ id, rect, snap, scenario, active, fastMs }: CardProps) {
  const meta = NODE_META[id];
  const note = snap.notes[id];
  return (
    <NodeFrame
      rect={rect}
      color={meta.color}
      active={active}
      dimmed={isDimmed(id, scenario)}
      className="flex flex-col p-2.5"
    >
      <CardHeader meta={meta} note={note} active={active} />
      <NoteLine note={note} className="mt-1.5" />
      {id === 'api' && <Chips items={['POST /holds', 'POST /bookings']} />}
      {id === 'redis' && (
        <SeatLocks lock={snap.lock} ttl={snap.ttl} fastMs={snap.ttlFast ? fastMs : undefined} />
      )}
      {id === 'razorpay' && <Chips items={['UPI', 'Cards', 'Netbanking']} />}
      {id === 'stripe' && <Chips items={['Cards', 'Apple Pay', '3DS']} />}
      {id === 'webhook' && <WebhookBody provider={scenario.provider} received={snap.webhook} />}
      {id === 'email' && <Inbox sent={snap.email} />}
      {id === 'analytics' && <FunnelBars funnel={snap.funnel} />}
    </NodeFrame>
  );
}

function Chips({ items }: { items: string[] }) {
  return (
    <div className="mt-auto flex flex-wrap gap-1 font-mono text-[9px]">
      {items.map((i) => (
        <span key={i} className="rounded border border-white/10 px-1.5 py-px text-neutral-400">
          {i}
        </span>
      ))}
    </div>
  );
}

function SeatLocks({
  lock,
  ttl,
  fastMs,
}: {
  lock: LockState;
  ttl: number | null;
  fastMs?: number;
}) {
  const f7: Record<LockState, { v: ReactNode; cls: string }> = {
    none: { v: 'free', cls: 'text-neutral-600' },
    held: {
      v: (
        <>
          user 91 · <Countdown from={ttl ?? 300} fastMs={fastMs} />
        </>
      ),
      cls: 'text-neutral-200 font-semibold',
    },
    booked: { v: 'BOOKED ✓', cls: 'text-neutral-200 font-semibold' },
    expired: { v: 'expired → free', cls: 'text-neutral-400 line-through' },
    other: {
      v: (
        <>
          user 2 · <Countdown from={300} />
        </>
      ),
      cls: 'text-neutral-200',
    },
  };
  const hot = lock !== 'none';
  const rowBg: Record<LockState, string> = {
    none: 'rgba(255, 255, 255, 0.025)',
    held: 'rgba(255, 255, 255, 0.07)',
    booked: 'rgba(255, 255, 255, 0.1)',
    expired: 'rgba(255, 255, 255, 0.05)',
    other: 'rgba(255, 255, 255, 0.05)',
  };

  return (
    <div className="mt-1.5 flex flex-col gap-0.5 font-mono text-[9.5px]">
      <div className="flex justify-between rounded bg-white/[0.025] px-1.5 py-px">
        <span className="text-neutral-400">seat:F5</span>
        <span className="text-neutral-500">booked</span>
      </div>
      <motion.div
        initial={false}
        animate={{ backgroundColor: rowBg[lock] }}
        className="flex justify-between rounded px-1.5 py-px"
      >
        <span className={hot ? 'text-neutral-100' : 'text-neutral-400'}>seat:F7</span>
        <span className={f7[lock].cls}>{f7[lock].v}</span>
      </motion.div>
      <div className="flex justify-between rounded bg-white/[0.025] px-1.5 py-px">
        <span className="text-neutral-400">seat:F8</span>
        <span className="text-neutral-500">
          user 77 · <Countdown from={192} />
        </span>
      </div>
    </div>
  );
}

function WebhookBody({ provider, received }: { provider: Provider; received: boolean }) {
  const { event, sig, meta } = WEBHOOK_EVENT[provider];
  return (
    <div className="mt-1.5 flex flex-1 flex-col gap-1.5">
      <AnimatePresence mode="wait" initial={false}>
        {received ? (
          <motion.pre
            key="json"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-md bg-white/[0.04] px-2 py-1 font-mono text-[9px] leading-[13px] whitespace-pre text-neutral-400"
          >
            {'{ '}
            <span>&quot;event&quot;</span>:{' '}
            <span className="text-neutral-200">&quot;{event}&quot;</span>,{'\n  '}
            <span>&quot;amount&quot;</span>: <span className="text-neutral-200">45000</span>,
            {'\n  '}
            <span>&quot;{meta}&quot;</span>: {'{ '}
            <span>&quot;seat&quot;</span>: <span className="text-neutral-200">&quot;F7&quot;</span>
            {' } }'}
          </motion.pre>
        ) : (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-1.5 rounded-md bg-white/[0.03] px-2 py-1.5 font-mono text-[9px] text-neutral-500"
          >
            <span className="size-1.5 rounded-full bg-neutral-300/60" />
            waiting for payment events…
          </motion.div>
        )}
      </AnimatePresence>
      {received && (
        <div className="mt-auto flex gap-1 font-mono text-[8.5px]">
          <span className="truncate rounded border border-white/40 bg-white/[0.06] px-1.5 py-px text-neutral-200">
            {sig} ✓
          </span>
          <span className="shrink-0 rounded border border-white/40 bg-white/[0.06] px-1.5 py-px text-neutral-200">
            idempotent ✓
          </span>
        </div>
      )}
    </div>
  );
}

function Inbox({ sent }: { sent: boolean }) {
  const old = [
    { s: 'Snack combos: 20% off', t: '2d' },
    { s: 'Verify your email', t: '5d' },
  ];
  return (
    <div className="mt-1.5 flex flex-col gap-1 text-[9.5px]">
      <AnimatePresence initial={false}>
        {sent && (
          <motion.div
            key="new"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex flex-col gap-1 overflow-hidden"
          >
            <div className="flex items-center gap-1.5 rounded bg-white/[0.06] px-1.5 py-0.5">
              <span className="size-1.5 shrink-0 rounded-full bg-neutral-300" />
              <span className="truncate font-semibold text-neutral-100">
                Your ticket · Starfall F7
              </span>
              <span className="ml-auto font-mono text-[8px] text-neutral-200">now</span>
            </div>
            <div className="flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] p-1.5">
              <QrCode size={34} className="shrink-0 rounded-sm" />
              <div className="min-w-0 leading-tight">
                <div className="truncate text-[10px] font-bold text-neutral-100">Starfall · F7</div>
                <div className="truncate text-[8.5px] text-neutral-400">9:30 PM · Audi 3</div>
                <div className="font-mono text-[8px] text-neutral-500">GX-48213</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {old.map((m) => (
        <div key={m.s} className="flex items-center gap-1.5 px-1.5 text-neutral-500">
          <span className="size-1.5 shrink-0 rounded-full bg-transparent" />
          <span className="truncate">{m.s}</span>
          <span className="ml-auto font-mono text-[8px]">{m.t}</span>
        </div>
      ))}
    </div>
  );
}

const FUNNEL_LABEL = ['Viewed show', 'Picked seat', 'Reached payment', 'Booked'];
const FUNNEL_BAR = ['bg-neutral-700', 'bg-neutral-600', 'bg-neutral-500', 'bg-neutral-300'];

function FunnelBars({ funnel }: { funnel: Funnel }) {
  return (
    <div className="mt-1.5 flex flex-col gap-1.5">
      {funnel.map((v, i) => {
        const bumped = v > BASE_FUNNEL[i];
        return (
          <div key={FUNNEL_LABEL[i]}>
            <div className="flex justify-between text-[9px]">
              <span className={bumped ? 'text-neutral-200' : 'text-neutral-500'}>
                {FUNNEL_LABEL[i]}
              </span>
              <motion.span
                key={v}
                initial={{ scale: bumped ? 1.35 : 1 }}
                animate={{ scale: 1 }}
                className={cn(
                  'font-mono tabular-nums',
                  bumped ? 'font-semibold text-neutral-200' : 'text-neutral-400',
                )}
              >
                {v.toLocaleString('en-IN')}
              </motion.span>
            </div>
            <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
              <div
                className={cn('h-full rounded-full', FUNNEL_BAR[i])}
                style={{ width: `${(v / funnel[0]) * 100}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// --- Mini tiles (compact layout) ---

export function MiniTile({ id, rect, snap, scenario, active, fastMs }: CardProps) {
  let chip: { text: ReactNode; tone: Tone } | null = null;
  switch (id) {
    case 'api':
      chip =
        snap.phone === 'ticket'
          ? { text: 'booked ✓', tone: 'ok' }
          : snap.lock === 'held'
            ? { text: 'hold ✓', tone: 'warn' }
            : { text: 'REST', tone: 'neutral' };
      break;
    case 'redis':
      chip =
        snap.lock === 'held'
          ? {
              text: <Countdown from={snap.ttl ?? 300} fastMs={snap.ttlFast ? fastMs : undefined} />,
              tone: 'warn',
            }
          : snap.lock === 'booked'
            ? { text: 'BOOKED', tone: 'ok' }
            : snap.lock === 'expired'
              ? { text: 'expired', tone: 'neutral' }
              : snap.lock === 'other'
                ? { text: 'user 2', tone: 'warn' }
                : { text: 'locks', tone: 'neutral' };
      break;
    case 'razorpay':
    case 'stripe':
      chip =
        snap.notes[id].tone === 'ok'
          ? { text: '✓ ₹450', tone: 'ok' }
          : { text: id === 'razorpay' ? 'UPI' : 'cards', tone: 'neutral' };
      break;
    case 'webhook':
      chip = snap.webhook ? { text: 'sig ✓', tone: 'ok' } : { text: 'listening', tone: 'neutral' };
      break;
    case 'email':
      chip = snap.email ? { text: 'ticket sent', tone: 'ok' } : { text: 'idle', tone: 'neutral' };
      break;
    case 'analytics':
      chip = {
        text: `booked ${snap.funnel[3]}`,
        tone: snap.funnel[3] > BASE_FUNNEL[3] ? 'ok' : 'neutral',
      };
      break;
  }

  return (
    <MiniTileFrame
      meta={NODE_META[id]}
      rect={rect}
      note={snap.notes[id]}
      active={active}
      dimmed={isDimmed(id, scenario)}
      chip={chip}
    />
  );
}
