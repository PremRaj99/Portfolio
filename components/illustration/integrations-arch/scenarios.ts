// Story data for the Integrations illustration:
// "Booking a movie seat": Redis seat lock, Razorpay / Stripe payment, signed webhook,
// emailed ticket and a GA4 purchase event.

import type { Note, Tone } from '../shared/diagram';
import type { LogLine, TimedLog } from '../shared/event-log';

export type NodeId =
  | 'phone'
  | 'api'
  | 'redis'
  | 'razorpay'
  | 'stripe'
  | 'webhook'
  | 'email'
  | 'analytics';
export type ServiceId = Exclude<NodeId, 'phone'>;
export type Provider = 'razorpay' | 'stripe';

export type PhoneView = 'seats' | 'pay' | 'paying' | 'expired' | 'ticket';
/** Seat F7, as the customer sees it. */
export type SeatState = 'selected' | 'held' | 'booked' | 'released' | 'taken';
/** The `seat:F7` key in Redis. */
export type LockState = 'none' | 'held' | 'booked' | 'expired' | 'other';
export type Funnel = [number, number, number, number]; // viewed, picked seat, payment, booked

export type Step = {
  dur: number;
  caption: string;
  hop?: NodeId[];
  payload?: string;
  payloadTone?: Tone;
  active?: NodeId[];
  notes?: Partial<Record<ServiceId, Note>>;
  phone?: PhoneView;
  seat?: SeatState;
  lock?: LockState;
  /** Run the hold timer down to 0:00 during this step. */
  ttlFast?: boolean;
  webhook?: boolean;
  email?: boolean;
  funnelAdd?: Funnel;
  log?: LogLine;
};

export type ScenarioId = 'razorpay' | 'stripe' | 'timeout';
export type Scenario = {
  id: ScenarioId;
  label: string;
  short: string;
  provider: Provider;
  /** Providers that play no part in this scenario. */
  idle: Provider[];
  steps: Step[];
};

export const HOLD_SECONDS = 300;

export const WEBHOOK_EVENT: Record<Provider, { event: string; sig: string; meta: string }> = {
  razorpay: { event: 'payment.captured', sig: 'x-razorpay-signature', meta: 'notes' },
  stripe: { event: 'payment_intent.succeeded', sig: 'stripe-signature', meta: 'metadata' },
};

// --- Steps every scenario starts with: pick a seat, lock it, block a second buyer ---
const OPENING: Step[] = [
  {
    dur: 1300,
    caption: 'Customer picks seat F7, 9:30 PM show',
    phone: 'seats',
    seat: 'selected',
    funnelAdd: [1, 1, 0, 0],
  },
  {
    dur: 1000,
    caption: 'App asks the API to hold seat F7',
    hop: ['phone', 'api'],
    payload: 'POST /holds F7',
    active: ['api'],
    notes: { api: { text: 'hold request · user 91', tone: 'warn' } },
    log: { event: 'hold.requested', detail: 'seat F7 · user 91' },
  },
  {
    dur: 1100,
    caption: 'Redis locks F7 for 5 min (SET NX EX)',
    hop: ['api', 'redis'],
    payload: 'SET seat:F7 NX EX 300',
    active: ['redis'],
    lock: 'held',
    seat: 'held',
    notes: { redis: { text: 'locked for user 91', tone: 'warn' } },
    log: { event: 'seat.locked', detail: 'F7 · expires in 300 s', tone: 'warn' },
  },
  {
    dur: 1200,
    caption: 'Another user tries F7: blocked ✕',
    hop: ['api', 'redis'],
    payload: 'user 2 → F7?',
    payloadTone: 'error',
    active: ['redis'],
    notes: { redis: { text: 'NX ✕ already held', tone: 'error' } },
    log: { event: 'seat.lock.denied', detail: 'F7 · user 2 must pick another', tone: 'error' },
  },
  {
    dur: 1200,
    caption: 'Seat held: payment sheet opens',
    hop: ['redis', 'api', 'phone'],
    payload: '200 · held 5:00',
    payloadTone: 'ok',
    active: ['phone'],
    phone: 'pay',
    funnelAdd: [0, 0, 1, 0],
    notes: {
      api: { text: 'hold ✓ · order_Nx81', tone: 'ok' },
      redis: { text: 'F7 held for user 91', tone: 'warn' },
    },
  },
];

function paidFlow(p: Provider): Step[] {
  const rz = p === 'razorpay';
  const name = rz ? 'Razorpay' : 'Stripe';
  const { event } = WEBHOOK_EVENT[p];
  return [
    ...OPENING,
    {
      dur: 1400,
      caption: rz ? 'Pays ₹450 by UPI via Razorpay' : 'Pays ₹450 by card via Stripe',
      hop: ['phone', p],
      payload: rz ? 'UPI · ₹450' : 'card •••• 4242',
      active: [p],
      phone: 'paying',
      notes: {
        [p]: rz
          ? { text: 'UPI collect · waiting for PIN', tone: 'warn' }
          : { text: '3-D Secure · OTP check', tone: 'warn' },
      },
      log: {
        event: rz ? 'payment.created' : 'payment_intent.created',
        detail: `₹450 · order_Nx81 · ${name}`,
      },
    },
    {
      dur: 1200,
      caption: `${name} webhook: payment ${rz ? 'captured' : 'succeeded'}`,
      hop: [p, 'webhook'],
      payload: event,
      payloadTone: 'ok',
      active: ['webhook'],
      webhook: true,
      notes: {
        [p]: { text: '✓ captured ₹450', tone: 'ok' },
        webhook: { text: 'signature ✓ · first delivery', tone: 'ok' },
      },
      log: { event: `webhook ${event}`, detail: 'signature verified', tone: 'ok' },
    },
    {
      dur: 1000,
      caption: 'Webhook turns the hold into a booking',
      hop: ['webhook', 'redis'],
      payload: 'F7 → BOOKED',
      payloadTone: 'ok',
      active: ['redis'],
      lock: 'booked',
      seat: 'booked',
      notes: { redis: { text: 'hold → booked, TTL removed', tone: 'ok' } },
      log: { event: 'seat.booked', detail: 'F7 · booking GX-48213', tone: 'ok' },
    },
    {
      dur: 1100,
      caption: 'Ticket with QR code is emailed',
      hop: ['webhook', 'email'],
      payload: 'send ticket',
      active: ['email'],
      email: true,
      notes: { email: { text: 'delivered · ticket GX-48213', tone: 'ok' } },
      log: { event: 'email.sent', detail: 'ticket GX-48213 → user 91', tone: 'ok' },
    },
    {
      dur: 1000,
      caption: 'GA4 logs the purchase in the funnel',
      hop: ['webhook', 'analytics'],
      payload: 'purchase ₹450',
      active: ['analytics'],
      funnelAdd: [0, 0, 0, 1],
      notes: { analytics: { text: 'purchase · value ₹450', tone: 'ok' } },
      log: { event: 'ga4 purchase', detail: 'value 450 INR · seat F7' },
    },
    {
      dur: 1200,
      caption: 'App shows the ticket, ready to scan',
      hop: ['webhook', 'api', 'phone'],
      payload: 'booking confirmed',
      payloadTone: 'ok',
      active: ['phone'],
      phone: 'ticket',
      notes: { api: { text: 'booking GX-48213 ✓', tone: 'ok' } },
    },
    { dur: 3000, caption: 'Lock, pay, confirm, email, track ✓' },
  ];
}

export const SCENARIOS: Record<ScenarioId, Scenario> = {
  razorpay: {
    id: 'razorpay',
    label: 'UPI · Razorpay',
    short: 'Razorpay',
    provider: 'razorpay',
    idle: ['stripe'],
    steps: paidFlow('razorpay'),
  },
  stripe: {
    id: 'stripe',
    label: 'Card · Stripe',
    short: 'Stripe',
    provider: 'stripe',
    idle: ['razorpay'],
    steps: paidFlow('stripe'),
  },
  timeout: {
    id: 'timeout',
    label: 'User walks away',
    short: 'Walks away',
    provider: 'razorpay',
    idle: ['razorpay', 'stripe'],
    steps: [
      ...OPENING,
      {
        dur: 2600,
        caption: 'Customer leaves the payment screen…',
        active: ['redis'],
        ttlFast: true,
        notes: { redis: { text: 'hold timer running out…', tone: 'warn' } },
      },
      {
        dur: 1400,
        caption: 'TTL hits 0:00: Redis frees F7 itself',
        active: ['redis'],
        lock: 'expired',
        seat: 'released',
        phone: 'expired',
        notes: {
          redis: { text: 'key expired → F7 is free', tone: 'neutral' },
          api: { text: 'order_Nx81 expired · ₹0', tone: 'neutral' },
        },
        log: { event: 'seat.released', detail: 'F7 · hold expired, no payment' },
      },
      {
        dur: 1200,
        caption: 'Another user can now book F7',
        hop: ['api', 'redis'],
        payload: 'user 2 → F7 ✓',
        payloadTone: 'ok',
        active: ['redis'],
        lock: 'other',
        seat: 'taken',
        notes: { redis: { text: 'locked for user 2', tone: 'warn' } },
        log: { event: 'seat.locked', detail: 'F7 · user 2', tone: 'warn' },
      },
      { dur: 3000, caption: 'No stuck seats, and nobody is charged' },
    ],
  },
};

export const SCENARIO_ORDER: ScenarioId[] = ['razorpay', 'stripe', 'timeout'];

// --- Snapshot: everything that is true at a given step (effects accumulate) ---

const BASE_NOTES: Record<ServiceId, Note> = {
  api: { text: 'waiting for requests' },
  redis: { text: 'seat locks · 214 keys' },
  razorpay: { text: 'idle' },
  stripe: { text: 'idle' },
  webhook: { text: 'listening' },
  email: { text: 'idle' },
  analytics: { text: 'collecting events' },
};

export const BASE_FUNNEL: Funnel = [1240, 612, 318, 287];

const LOG_START = (21 * 3600 + 4 * 60 + 7) * 1000; // 21:04:07.000

export type Snapshot = {
  step: Step;
  notes: Record<ServiceId, Note>;
  phone: PhoneView;
  seat: SeatState;
  lock: LockState;
  /** Seconds left on the hold when this step began, or null when there is no hold. */
  ttl: number | null;
  ttlFast: boolean;
  webhook: boolean;
  email: boolean;
  funnel: Funnel;
  log: TimedLog[]; // newest first
};

export function snapshotAt(scenario: Scenario, idx: number): Snapshot {
  const snap: Snapshot = {
    step: scenario.steps[idx],
    notes: { ...BASE_NOTES },
    phone: 'seats',
    seat: 'selected',
    lock: 'none',
    ttl: null,
    ttlFast: false,
    webhook: false,
    email: false,
    funnel: [...BASE_FUNNEL],
    log: [],
  };
  let clock = LOG_START;
  let heldSince: number | null = null;

  for (let i = 0; i <= idx; i++) {
    const s = scenario.steps[i];
    if (s.notes) Object.assign(snap.notes, s.notes);
    if (s.phone) snap.phone = s.phone;
    if (s.seat) snap.seat = s.seat;
    if (s.lock) {
      if (s.lock === 'held' && snap.lock !== 'held') heldSince = clock;
      snap.lock = s.lock;
    }
    if (s.webhook) snap.webhook = true;
    if (s.email) snap.email = true;
    if (s.funnelAdd) snap.funnel = snap.funnel.map((v, k) => v + s.funnelAdd![k]) as Funnel;
    if (s.log) snap.log = [{ ...s.log, at: clock + 120, key: `${i}` }, ...snap.log];
    if (i === idx) {
      snap.ttlFast = !!s.ttlFast;
      snap.ttl =
        snap.lock === 'held' && heldSince !== null
          ? Math.max(0, HOLD_SECONDS - Math.floor((clock - heldSince) / 1000))
          : null;
    }
    clock += s.dur;
  }
  return snap;
}
