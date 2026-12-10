'use client';

import { cn } from '@/utils/cn';
import { Bike, Check, Loader2, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import type { Rect } from '../shared/diagram';
import { PhoneFrame, Row, ScreenHeader } from '../shared/phone-frame';
import type { PhoneView } from './scenarios';

const CART = [
  { name: 'Chicken Biryani', qty: 2, price: 398, thumb: 'from-orange-400 to-amber-700' },
  { name: 'Boondi Raita', qty: 1, price: 40, thumb: 'from-stone-200 to-stone-400' },
  { name: 'Gulab Jamun', qty: 2, price: 48, thumb: 'from-rose-400 to-red-800' },
];

const MENU = [
  { name: 'Chicken Biryani', price: 199, veg: false, thumb: 'from-orange-400 to-amber-700' },
  { name: 'Mutton Biryani', price: 289, veg: false, thumb: 'from-amber-500 to-red-800' },
  { name: 'Veg Dum Biryani', price: 169, veg: true, thumb: 'from-yellow-300 to-lime-700' },
  { name: 'Boondi Raita', price: 40, veg: true, thumb: 'from-stone-200 to-stone-400' },
];

export default function PhoneMockup({
  rect,
  view,
  push,
}: {
  rect: Rect;
  view: PhoneView;
  push: boolean;
}) {
  const screenKey = view === 'placing' ? 'checkout' : view;

  return (
    <PhoneFrame rect={rect}>
      <div className="relative min-h-0 flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={screenKey}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0"
          >
            {screenKey === 'checkout' && <CheckoutScreen placing={view === 'placing'} />}
            {screenKey === 'placed' && <PlacedScreen />}
            {screenKey === 'failed' && <FailedScreen />}
            {screenKey === 'menu-loading' && <MenuScreen loading />}
            {screenKey === 'menu' && <MenuScreen />}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>{push && <PushBanner />}</AnimatePresence>
    </PhoneFrame>
  );
}

function CheckoutScreen({ placing }: { placing: boolean }) {
  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title="Checkout" sub="Biryani House · 2.1 km" />

      <div className="mx-3 flex flex-col gap-2 rounded-xl bg-white/[0.04] p-2">
        {CART.map((item) => (
          <div key={item.name} className="flex items-center gap-2">
            <div className={cn('size-7 shrink-0 rounded-md bg-linear-to-br', item.thumb)} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[9.5px] font-semibold text-neutral-200">
                {item.name}
              </div>
              <div className="text-[8px] text-neutral-500">Qty {item.qty}</div>
            </div>
            <div className="text-[9.5px] font-semibold">₹{item.price}</div>
          </div>
        ))}
      </div>

      <div className="mx-3 mt-2 flex flex-col gap-1 rounded-xl bg-white/[0.04] p-2 text-[8.5px] text-neutral-400">
        <Row l="Item total" r="₹486" />
        <Row l="Delivery fee" r={<span className="font-semibold text-emerald-400">FREE</span>} />
        <Row
          className="mt-0.5 border-t border-dashed border-white/10 pt-1 text-[10px] font-bold text-white"
          l="To pay"
          r="₹486"
        />
      </div>

      <div className="mx-3 mt-2 flex items-center gap-1.5 rounded-xl bg-white/[0.04] px-2 py-1.5">
        <span className="rounded bg-emerald-500/15 px-1 py-px text-[7.5px] font-bold text-emerald-300">
          UPI
        </span>
        <span className="text-[8.5px] text-neutral-400">Pay via ••••@okbank</span>
      </div>

      <div className="flex-1" />

      <div className="relative mx-3 mb-3">
        {!placing && (
          <motion.span
            className="absolute inset-0 rounded-xl border-2 border-orange-400"
            animate={{ scale: [1, 1.08], opacity: [0.7, 0] }}
            transition={{ repeat: Infinity, duration: 1.2, ease: 'easeOut' }}
          />
        )}
        <div
          className={cn(
            'relative flex h-9 items-center justify-center gap-1.5 rounded-xl text-[11px] font-bold text-black transition-colors',
            placing ? 'bg-orange-500/60' : 'bg-orange-500',
          )}
        >
          {placing ? (
            <>
              <Loader2 className="size-3 animate-spin" /> Placing order…
            </>
          ) : (
            'Place Order · ₹486'
          )}
        </div>
      </div>
    </div>
  );
}

function PlacedScreen() {
  return (
    <div className="flex h-full flex-col items-center px-3 pt-2">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 16 }}
        className="flex size-11 items-center justify-center rounded-full bg-emerald-500/15"
      >
        <Check className="size-6 text-emerald-400" strokeWidth={3} />
      </motion.div>
      <div className="mt-2 text-[13px] font-bold">Order placed!</div>
      <div className="text-[8.5px] text-neutral-400">#8812 · arriving in 28 min</div>

      <MiniMap />

      <div className="mt-2 flex w-full flex-col gap-1 rounded-xl bg-white/[0.04] p-2 text-[8.5px] text-neutral-400">
        <Row l="Paid via UPI" r={<span className="font-semibold text-emerald-400">₹486 ✓</span>} />
        <Row l="Server reply" r={<span className="font-mono text-neutral-200">167 ms</span>} />
      </div>
    </div>
  );
}

function MiniMap() {
  return (
    <svg viewBox="0 0 170 100" className="mt-3 h-[94px] w-full rounded-xl bg-[#151515]">
      {/* streets */}
      <g stroke="#232323" strokeWidth="7" strokeLinecap="round">
        <path d="M0 50 H170" />
        <path d="M0 20 H170" />
        <path d="M0 80 H170" />
        <path d="M20 0 V100" />
        <path d="M90 0 V100" />
        <path d="M150 0 V100" />
      </g>
      {/* route */}
      <path
        d="M20 80 V50 H90 V20 H150"
        fill="none"
        stroke="#f97316"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      {/* restaurant + home pins */}
      <circle cx="20" cy="80" r="5" fill="#f97316" />
      <circle cx="150" cy="20" r="5" fill="#34d399" />
      <circle cx="150" cy="20" r="2" fill="#0f0f0f" />
      {/* rider */}
      <motion.circle
        cx={20}
        cy={80}
        r="4"
        fill="#fff"
        stroke="#f97316"
        strokeWidth="2"
        animate={{ cx: [20, 20, 90, 90, 150], cy: [80, 50, 50, 20, 20] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
      />
    </svg>
  );
}

function FailedScreen() {
  return (
    <div className="flex h-full flex-col items-center px-3 pt-4 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 16 }}
        className="flex size-11 items-center justify-center rounded-full bg-red-500/15"
      >
        <X className="size-6 text-red-400" strokeWidth={3} />
      </motion.div>
      <div className="mt-2 text-[13px] font-bold">Payment failed</div>
      <div className="mt-1 px-2 text-[9px] leading-snug text-neutral-400">
        Your bank declined the UPI request. No money was deducted.
      </div>

      <div className="mt-3 flex w-full flex-col gap-1 rounded-xl bg-white/[0.04] p-2 text-left text-[8.5px] text-neutral-400">
        <Row l="Order #8812" r={<span className="font-semibold text-red-400">Cancelled</span>} />
        <Row l="Amount charged" r={<span className="font-semibold text-emerald-400">₹0</span>} />
      </div>

      <div className="flex-1" />
      <div className="mb-3 flex h-9 w-full items-center justify-center rounded-xl border border-red-400/60 text-[11px] font-bold text-red-300">
        Retry payment
      </div>
    </div>
  );
}

function MenuScreen({ loading = false }: { loading?: boolean }) {
  return (
    <div className="flex h-full flex-col">
      <ScreenHeader
        title="Biryani House"
        sub="Indiranagar · 2.1 km"
        right={<Search className="size-3.5 text-neutral-400" />}
      />

      {loading ? (
        <div className="flex flex-col gap-2.5 px-3">
          <div className="h-[70px] animate-pulse rounded-xl bg-white/[0.06]" />
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-4 w-12 animate-pulse rounded-full bg-white/[0.06]" />
            ))}
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="size-9 animate-pulse rounded-lg bg-white/[0.06]" />
              <div className="flex flex-1 flex-col gap-1">
                <div className="h-2 w-3/4 animate-pulse rounded bg-white/[0.06]" />
                <div className="h-1.5 w-1/3 animate-pulse rounded bg-white/[0.04]" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5 px-3">
          <div className="relative h-[70px] rounded-xl bg-linear-to-br from-orange-500/80 to-rose-700/70 p-2">
            <div className="absolute top-1.5 right-1.5 rounded-full bg-black/55 px-1.5 py-0.5 font-mono text-[7px] font-semibold text-emerald-300">
              ⚡ cache · 4 ms
            </div>
            <div className="absolute bottom-2 left-2">
              <div className="text-[12px] font-bold">Biryani House</div>
              <div className="text-[8.5px] text-white/80">4.5 ★ · 25–30 min · ₹250 for one</div>
            </div>
          </div>
          <div className="flex gap-1.5 text-[8px] font-semibold">
            <span className="rounded-full bg-white px-2 py-0.5 text-black">Biryani</span>
            <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-neutral-300">
              Starters
            </span>
            <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-neutral-300">
              Desserts
            </span>
          </div>
          {MENU.map((item, i) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 * i }}
              className="flex items-center gap-2"
            >
              <div className={cn('size-8 shrink-0 rounded-lg bg-linear-to-br', item.thumb)} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span
                    className={cn(
                      'flex size-2 items-center justify-center rounded-[2px] border',
                      item.veg ? 'border-emerald-500' : 'border-red-500',
                    )}
                  >
                    <span
                      className={cn(
                        'size-[3px] rounded-full',
                        item.veg ? 'bg-emerald-500' : 'bg-red-500',
                      )}
                    />
                  </span>
                  <span className="truncate text-[9.5px] font-semibold text-neutral-200">
                    {item.name}
                  </span>
                </div>
                <div className="text-[8.5px] text-neutral-400">₹{item.price}</div>
              </div>
              <span className="rounded-md border border-emerald-500/50 px-2 py-0.5 text-[8px] font-bold text-emerald-300">
                ADD
              </span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function PushBanner() {
  return (
    <motion.div
      initial={{ y: -70, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -70, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="absolute top-7 right-2 left-2 z-20 flex items-start gap-2 rounded-2xl border border-white/10 bg-neutral-800/95 p-2 shadow-xl shadow-black/60"
    >
      <div className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-orange-500">
        <Bike className="size-3.5 text-black" strokeWidth={2.5} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <span className="text-[9.5px] font-bold">Rider assigned</span>
          <span className="text-[7.5px] text-neutral-500">now</span>
        </div>
        <div className="text-[8px] leading-snug text-neutral-300">
          Your rider is heading to Biryani House
        </div>
      </div>
    </motion.div>
  );
}
