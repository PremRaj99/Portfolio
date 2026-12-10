'use client';

import { cn } from '@/utils/cn';
import { Check, Clock, CreditCard, Loader2, Lock } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { SiRazorpay, SiStripe } from 'react-icons/si';

import type { Rect } from '../shared/diagram';
import { PhoneFrame, Row, ScreenHeader } from '../shared/phone-frame';
import { Countdown, QrCode } from './bits';
import type { PhoneView, Provider, SeatState } from './scenarios';

const ROWS = ['D', 'E', 'F', 'G', 'H'];
const TAKEN = new Set([
  'D2',
  'D3',
  'D6',
  'E4',
  'E5',
  'F2',
  'F3',
  'F8',
  'G5',
  'G6',
  'H1',
  'H7',
  'H8',
]);

export const PROVIDER_UI: Record<
  Provider,
  { name: string; color: string; icon: (cls: string) => ReactNode }
> = {
  razorpay: {
    name: 'Razorpay',
    color: '#3395FF',
    icon: (c) => <SiRazorpay className={cn(c, 'text-[#3395FF]')} />,
  },
  stripe: {
    name: 'Stripe',
    color: '#635BFF',
    icon: (c) => <SiStripe className={cn(c, 'text-[#635BFF]')} />,
  },
};

export default function BookingPhone({
  rect,
  view,
  seat,
  provider,
  ttl,
  ttlFast,
  fastMs,
}: {
  rect: Rect;
  view: PhoneView;
  seat: SeatState;
  provider: Provider;
  ttl: number | null;
  ttlFast: boolean;
  fastMs: number;
}) {
  const sheet = view === 'pay' || view === 'paying' || view === 'expired';

  return (
    <PhoneFrame rect={rect}>
      <div className="relative min-h-0 flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view === 'ticket' ? 'ticket' : 'seats'}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0"
          >
            {view === 'ticket' ? <TicketScreen provider={provider} /> : <SeatsScreen seat={seat} />}
          </motion.div>
        </AnimatePresence>

        <AnimatePresence>
          {sheet && (
            <motion.div
              key="sheet"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 bg-black/55"
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-white/10 bg-[#171717] px-3 pt-2 pb-3"
              >
                <div className="mx-auto mb-2 h-1 w-8 rounded-full bg-white/20" />
                {view === 'expired' ? (
                  <ExpiredSheet />
                ) : (
                  <PaySheet
                    provider={provider}
                    paying={view === 'paying'}
                    ttl={ttl}
                    fastMs={ttlFast ? fastMs : undefined}
                  />
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PhoneFrame>
  );
}

// --- Seat map ---

function SeatsScreen({ seat }: { seat: SeatState }) {
  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title="Starfall" sub="Galaxy Cinemas · Audi 3" />

      <div className="flex gap-1.5 px-3 text-[8px] font-semibold">
        <span className="rounded-md border border-white/10 px-1.5 py-0.5 text-neutral-400">
          6:15 PM
        </span>
        <span className="rounded-md border border-orange-400/70 bg-orange-400/10 px-1.5 py-0.5 text-orange-300">
          9:30 PM
        </span>
        <span className="rounded-md border border-white/10 px-1.5 py-0.5 text-neutral-400">
          11:45 PM
        </span>
      </div>

      <svg viewBox="0 0 160 22" className="mx-auto mt-2 h-[22px] w-[160px]">
        <path
          d="M8 14 Q80 0 152 14"
          fill="none"
          stroke="#fb923c"
          strokeOpacity="0.6"
          strokeWidth="2"
        />
        <text x="80" y="20" textAnchor="middle" fontSize="5.5" fill="#737373" letterSpacing="1.5">
          SCREEN THIS WAY
        </text>
      </svg>

      <div className="mt-1.5 flex flex-col items-center gap-[4px]">
        {ROWS.map((row) => (
          <div key={row} className="flex items-center gap-[3px]">
            <span className="w-2.5 text-[7px] font-semibold text-neutral-600">{row}</span>
            {Array.from({ length: 8 }).map((_, i) => {
              const id = `${row}${i + 1}`;
              return (
                <div key={id} className={cn('flex', i === 4 && 'ml-[6px]')}>
                  {id === 'F7' ? <MySeat state={seat} /> : <Seat taken={TAKEN.has(id)} />}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="mt-2.5 flex justify-center gap-2.5 text-[7px] text-neutral-500">
        <span className="flex items-center gap-1">
          <span className="size-2 rounded-[2px] border border-white/30" /> Free
        </span>
        <span className="flex items-center gap-1">
          <span className="size-2 rounded-[2px] bg-white/20" /> Taken
        </span>
        <span className="flex items-center gap-1">
          <span className="size-2 rounded-[2px] bg-amber-400" /> Yours
        </span>
      </div>

      <div className="flex-1" />

      <div className="mx-3 mb-3 flex items-center justify-between rounded-xl bg-white/[0.04] px-2.5 py-2">
        <div>
          <div className="text-[10px] font-bold">Seat F7 · ₹450</div>
          <div className="text-[7.5px] text-neutral-500">Tonight, 9:30 PM</div>
        </div>
        <div className="rounded-lg bg-orange-500 px-2.5 py-1.5 text-[9px] font-bold text-black">
          Book seat
        </div>
      </div>
    </div>
  );
}

const seatShape = 'size-[15px] rounded-t-[5px] rounded-b-[2px]';

function Seat({ taken }: { taken: boolean }) {
  return <div className={cn(seatShape, taken ? 'bg-white/20' : 'border border-white/25')} />;
}

function MySeat({ state }: { state: SeatState }) {
  if (state === 'released') return <Seat taken={false} />;
  if (state === 'taken') return <Seat taken />;
  return (
    <div className="relative">
      {state === 'selected' && (
        <motion.span
          className={cn(seatShape, 'absolute inset-0 border-2 border-orange-400')}
          animate={{ scale: [1, 1.6], opacity: [0.8, 0] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      <motion.div
        initial={false}
        animate={{
          backgroundColor:
            state === 'selected'
              ? 'rgba(251, 146, 60, 0.3)'
              : state === 'held'
                ? '#fbbf24'
                : '#34d399',
        }}
        className={cn(
          seatShape,
          'relative flex items-center justify-center',
          state === 'selected' && 'border border-orange-400',
        )}
      >
        {state === 'held' && <Lock className="size-2 text-black" strokeWidth={3} />}
        {state === 'booked' && <Check className="size-2.5 text-black" strokeWidth={3.5} />}
      </motion.div>
    </div>
  );
}

// --- Payment sheets ---

function PaySheet({
  provider,
  paying,
  ttl,
  fastMs,
}: {
  provider: Provider;
  paying: boolean;
  ttl: number | null;
  fastMs?: number;
}) {
  const ui = PROVIDER_UI[provider];
  const rz = provider === 'razorpay';

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5">
        {ui.icon('size-3.5')}
        <span className="text-[10px] font-bold">{ui.name}</span>
        {ttl !== null && (
          <span className="ml-auto flex items-center gap-1 rounded-full bg-amber-400/15 px-1.5 py-0.5 font-mono text-[8px] font-semibold text-amber-300">
            <Clock className="size-2.5" /> held <Countdown from={ttl} fastMs={fastMs} />
          </span>
        )}
      </div>

      <div>
        <div className="text-[18px] leading-none font-bold">₹450</div>
        <div className="mt-0.5 text-[8px] text-neutral-500">Starfall · Seat F7 · 9:30 PM</div>
      </div>

      {rz ? (
        <div className="flex flex-col gap-1 text-[9px]">
          {['UPI · any UPI app', 'Cards', 'Netbanking'].map((m, i) => (
            <div
              key={m}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-2 py-1.5',
                i === 0 ? 'bg-[#3395FF]/15 text-white' : 'bg-white/[0.04] text-neutral-400',
              )}
            >
              <span
                className={cn(
                  'flex size-2.5 items-center justify-center rounded-full border',
                  i === 0 ? 'border-[#3395FF]' : 'border-white/25',
                )}
              >
                {i === 0 && <span className="size-1 rounded-full bg-[#3395FF]" />}
              </span>
              {m}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          <div className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1">
            <div className="text-[7px] text-neutral-500">Card number</div>
            <div className="flex items-center justify-between font-mono text-[9.5px]">
              4242 4242 4242 4242 <CreditCard className="size-3 text-neutral-400" />
            </div>
          </div>
          <div className="flex gap-1 font-mono text-[9px]">
            <div className="flex-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1">
              12 / 28
            </div>
            <div className="flex-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1">
              CVC •••
            </div>
          </div>
        </div>
      )}

      <div
        className="flex h-8 items-center justify-center gap-1.5 rounded-xl text-[10px] font-bold text-white transition-opacity"
        style={{ backgroundColor: ui.color, opacity: paying ? 0.7 : 1 }}
      >
        {paying ? (
          <>
            <Loader2 className="size-3 animate-spin" />
            {rz ? 'Approve in your UPI app…' : 'Verifying 3-D Secure…'}
          </>
        ) : (
          'Pay ₹450'
        )}
      </div>
      <div className="text-center text-[7px] text-neutral-500">🔒 Secured by {ui.name}</div>
    </div>
  );
}

function ExpiredSheet() {
  return (
    <div className="flex flex-col items-center gap-1.5 text-center">
      <div className="flex size-9 items-center justify-center rounded-full bg-amber-400/15">
        <Clock className="size-5 text-amber-300" />
      </div>
      <div className="text-[12px] font-bold">Seat hold expired</div>
      <div className="px-1 text-[8.5px] leading-snug text-neutral-400">
        Seat F7 was released for others. You were not charged.
      </div>
      <div className="w-full rounded-lg bg-white/[0.04] px-2 py-1.5 text-[8.5px] text-neutral-400">
        <Row l="Amount charged" r={<span className="font-semibold text-emerald-400">₹0</span>} />
      </div>
      <div className="flex h-8 w-full items-center justify-center rounded-xl border border-white/20 text-[10px] font-bold">
        Choose seats again
      </div>
    </div>
  );
}

// --- Ticket ---

function TicketScreen({ provider }: { provider: Provider }) {
  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title="Your ticket" sub="Booking GX-48213" />
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 20 }}
        className="mx-3 overflow-hidden rounded-2xl bg-[#1a1a1a]"
      >
        <div className="h-[58px] bg-linear-to-br from-violet-600 to-rose-500 p-2">
          <div className="text-[13px] font-bold">Starfall</div>
          <div className="text-[8px] text-white/80">UA · 2h 14m · English</div>
        </div>
        <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 p-2.5">
          {[
            ['Date', 'Tonight'],
            ['Time', '9:30 PM'],
            ['Seat', 'F7'],
            ['Screen', 'Audi 3'],
          ].map(([k, v]) => (
            <div key={k}>
              <div className="text-[6.5px] tracking-wider text-neutral-500 uppercase">{k}</div>
              <div className="text-[10px] font-bold">{v}</div>
            </div>
          ))}
        </div>
        <div className="relative h-2">
          <span className="absolute top-1/2 -left-1.5 size-3 -translate-y-1/2 rounded-full bg-[#0f0f0f]" />
          <span className="absolute top-1/2 -right-1.5 size-3 -translate-y-1/2 rounded-full bg-[#0f0f0f]" />
          <span className="absolute inset-x-3 top-1/2 border-t border-dashed border-white/15" />
        </div>
        <div className="flex flex-col items-center gap-1 p-2.5">
          <QrCode size={72} className="rounded" />
          <span className="font-mono text-[8px] text-neutral-400">GX-48213</span>
        </div>
      </motion.div>
      <div className="mt-2 text-center text-[8.5px] font-semibold text-emerald-400">
        ✓ Paid ₹450 via {PROVIDER_UI[provider].name}
      </div>
      <div className="text-center text-[7.5px] text-neutral-500">A copy was sent to your email</div>
    </div>
  );
}
