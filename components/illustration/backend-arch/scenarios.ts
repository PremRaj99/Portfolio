// Story data for the Backend Architecture illustration:
// "What happens when you tap Place Order" in a food delivery app.

import type { Note, Tone } from '../shared/diagram';

export type NodeId =
  | 'phone'
  | 'gateway'
  | 'menu'
  | 'order'
  | 'payment'
  | 'notify'
  | 'redis'
  | 'postgres'
  | 'kafka';
export type ServiceId = Exclude<NodeId, 'phone'>;

export type PhoneView = 'checkout' | 'placing' | 'placed' | 'failed' | 'menu-loading' | 'menu';
export type DbRow = 'none' | 'pending' | 'paid' | 'rollback';
export type Lane = 'sync' | 'async' | 'ghost';
export type Span = { label: string; ms: number; lane: Lane; tone?: Tone };

export type Step = {
  dur: number;
  caption: string;
  hop?: NodeId[];
  payload?: string;
  payloadTone?: Tone;
  active?: NodeId[];
  notes?: Partial<Record<ServiceId, Note>>;
  phone?: PhoneView;
  push?: boolean;
  db?: DbRow;
  redisHit?: boolean;
  dbSkipped?: boolean;
  kafkaEvent?: string;
  rate?: number;
  spans?: Span[];
};

export type ScenarioId = 'order' | 'browse' | 'fail';
export type Scenario = { id: ScenarioId; label: string; steps: Step[] };

// --- Shared opening of "place order" and "payment fails" ---
const OPENING: Step[] = [
  {
    dur: 1300,
    caption: 'Customer taps “Place Order” on the cart',
    phone: 'checkout',
  },
  {
    dur: 1000,
    caption: 'Gateway checks the login token & rate limit',
    hop: ['phone', 'gateway'],
    payload: 'POST /orders',
    active: ['gateway'],
    phone: 'placing',
    rate: 43,
    notes: { gateway: { text: 'JWT ✓ · 43/100 per min', tone: 'ok' } },
    spans: [{ label: 'gateway', ms: 4, lane: 'sync' }],
  },
  {
    dur: 1000,
    caption: 'Order service validates the cart & price',
    hop: ['gateway', 'order'],
    payload: '{ user: 91, items: 3 }',
    active: ['order'],
    notes: { order: { text: 'cart valid · ₹486', tone: 'ok' } },
    spans: [{ label: 'order svc', ms: 12, lane: 'sync' }],
  },
  {
    dur: 1000,
    caption: 'Order saved as PENDING inside a transaction',
    hop: ['order', 'postgres'],
    payload: 'INSERT #8812',
    active: ['postgres'],
    db: 'pending',
    notes: {
      order: { text: 'order #8812 created', tone: 'ok' },
      postgres: { text: 'BEGIN · #8812 PENDING', tone: 'warn' },
    },
    spans: [{ label: 'db insert', ms: 6, lane: 'sync' }],
  },
  {
    dur: 1300,
    caption: 'Payment service charges ₹486 via UPI',
    hop: ['postgres', 'order', 'payment'],
    payload: 'charge ₹486',
    active: ['payment'],
    notes: { payment: { text: 'UPI · authorising…', tone: 'warn' } },
  },
];

export const SCENARIOS: Record<ScenarioId, Scenario> = {
  order: {
    id: 'order',
    label: 'Place order',
    steps: [
      ...OPENING,
      {
        dur: 1000,
        caption: 'Payment captured → transaction COMMIT',
        hop: ['payment', 'postgres'],
        payload: 'status = PAID',
        payloadTone: 'ok',
        active: ['postgres'],
        db: 'paid',
        notes: {
          payment: { text: '✓ captured', tone: 'ok' },
          postgres: { text: 'COMMIT · #8812 PAID', tone: 'ok' },
        },
        spans: [
          { label: 'payment', ms: 142, lane: 'sync', tone: 'warn' },
          { label: 'commit', ms: 3, lane: 'sync' },
        ],
      },
      {
        dur: 1300,
        caption: '201 Created: order placed in 167 ms',
        hop: ['postgres', 'order', 'gateway', 'phone'],
        payload: '201 Created',
        payloadTone: 'ok',
        active: ['phone'],
        phone: 'placed',
      },
      {
        dur: 1000,
        caption: 'An order.placed event is published to Kafka',
        hop: ['postgres', 'kafka'],
        payload: 'order.placed',
        active: ['kafka'],
        kafkaEvent: 'order.placed',
        notes: { kafka: { text: 'order.placed · offset 9124', tone: 'ok' } },
        spans: [{ label: 'kafka', ms: 2, lane: 'async' }],
      },
      {
        dur: 1000,
        caption: 'Notification worker assigns a rider',
        hop: ['kafka', 'notify'],
        payload: 'order.placed',
        active: ['notify'],
        notes: { notify: { text: 'rider assigned · push queued', tone: 'ok' } },
        spans: [{ label: 'rider match', ms: 24, lane: 'async' }],
      },
      {
        dur: 1100,
        caption: 'Push notification lands on the phone',
        hop: ['notify', 'phone'],
        payload: 'push 🔔',
        payloadTone: 'ok',
        active: ['phone'],
        push: true,
        spans: [{ label: 'push (FCM)', ms: 80, lane: 'async' }],
      },
      {
        dur: 3000,
        caption: 'Slow work runs in the background, after the reply',
      },
    ],
  },

  browse: {
    id: 'browse',
    label: 'Browse menu',
    steps: [
      { dur: 1000, caption: 'Customer opens a restaurant menu', phone: 'menu-loading' },
      {
        dur: 1000,
        caption: 'Gateway checks the login token & rate limit',
        hop: ['phone', 'gateway'],
        payload: 'GET /menu/42',
        active: ['gateway'],
        rate: 43,
        notes: { gateway: { text: 'JWT ✓ · 43/100 per min', tone: 'ok' } },
        spans: [{ label: 'gateway', ms: 3, lane: 'sync' }],
      },
      {
        dur: 1000,
        caption: 'Menu service asks the Redis cache first',
        hop: ['gateway', 'menu'],
        payload: 'restaurant 42',
        active: ['menu'],
        notes: { menu: { text: 'checking cache…', tone: 'warn' } },
        spans: [{ label: 'menu svc', ms: 1, lane: 'sync' }],
      },
      {
        dur: 1200,
        caption: 'Cache HIT: the database is never touched',
        hop: ['menu', 'redis'],
        payload: 'GET menu:42',
        active: ['redis'],
        redisHit: true,
        dbSkipped: true,
        notes: {
          redis: { text: 'HIT ⚡ 0.4 ms', tone: 'hit' },
          menu: { text: 'served from cache', tone: 'ok' },
          postgres: { text: 'skipped, not needed', tone: 'neutral' },
        },
        spans: [
          { label: 'redis', ms: 0.4, lane: 'sync', tone: 'hit' },
          { label: 'gateway', ms: 3, lane: 'ghost' },
          { label: 'menu svc', ms: 1, lane: 'ghost' },
          { label: 'postgres', ms: 38, lane: 'ghost' },
        ],
      },
      {
        dur: 1300,
        caption: 'Menu appears in 4.4 ms, straight from cache',
        hop: ['redis', 'menu', 'gateway', 'phone'],
        payload: '200 · 24 items',
        payloadTone: 'ok',
        active: ['phone'],
        phone: 'menu',
      },
      { dur: 3000, caption: 'Without the cache: ~42 ms. About 10× faster' },
    ],
  },

  fail: {
    id: 'fail',
    label: 'Payment fails',
    steps: [
      ...OPENING,
      {
        dur: 1100,
        caption: 'The bank declines the payment',
        hop: ['payment', 'order'],
        payload: '✕ declined',
        payloadTone: 'error',
        active: ['order'],
        notes: {
          payment: { text: '✕ bank declined', tone: 'error' },
          order: { text: 'payment failed → rollback', tone: 'error' },
        },
        spans: [{ label: 'payment', ms: 1800, lane: 'sync', tone: 'error' }],
      },
      {
        dur: 1000,
        caption: 'ROLLBACK: no half-saved order is left behind',
        hop: ['order', 'postgres'],
        payload: 'ROLLBACK',
        payloadTone: 'error',
        active: ['postgres'],
        db: 'rollback',
        notes: { postgres: { text: 'ROLLBACK · #8812 removed', tone: 'error' } },
        spans: [{ label: 'rollback', ms: 2, lane: 'sync' }],
      },
      {
        dur: 1300,
        caption: '402: a clear error, and no money is deducted',
        hop: ['postgres', 'order', 'gateway', 'phone'],
        payload: '402 Payment failed',
        payloadTone: 'error',
        active: ['phone'],
        phone: 'failed',
      },
      { dur: 3000, caption: 'The failure is handled safely and the data stays consistent' },
    ],
  },
};

export const SCENARIO_ORDER: ScenarioId[] = ['order', 'browse', 'fail'];

// --- Snapshot: everything that is true at a given step (effects accumulate) ---
const BASE_NOTES: Record<ServiceId, Note> = {
  gateway: { text: 'waiting for requests' },
  menu: { text: 'idle' },
  order: { text: 'idle' },
  payment: { text: 'idle' },
  notify: { text: 'idle' },
  redis: { text: '3 keys · 1.2 MB' },
  postgres: { text: 'orders · 8,811 rows' },
  kafka: { text: 'topic: orders' },
};

export type Snapshot = {
  step: Step;
  notes: Record<ServiceId, Note>;
  phone: PhoneView;
  push: boolean;
  db: DbRow;
  redisHit: boolean;
  dbSkipped: boolean;
  kafkaEvents: string[];
  rate: number;
  spans: Span[];
};

export function snapshotAt(scenario: Scenario, idx: number): Snapshot {
  const snap: Snapshot = {
    step: scenario.steps[idx],
    notes: { ...BASE_NOTES },
    phone: 'checkout',
    push: false,
    db: 'none',
    redisHit: false,
    dbSkipped: false,
    kafkaEvents: [],
    rate: 42,
    spans: [],
  };
  for (let i = 0; i <= idx; i++) {
    const s = scenario.steps[i];
    if (s.notes) Object.assign(snap.notes, s.notes);
    if (s.phone) snap.phone = s.phone;
    if (s.push !== undefined) snap.push = s.push;
    if (s.db) snap.db = s.db;
    if (s.redisHit) snap.redisHit = true;
    if (s.dbSkipped) snap.dbSkipped = true;
    if (s.kafkaEvent) snap.kafkaEvents = [s.kafkaEvent, ...snap.kafkaEvents];
    if (s.rate) snap.rate = s.rate;
    if (s.spans) snap.spans = [...snap.spans, ...s.spans];
  }
  return snap;
}

export function formatMs(ms: number) {
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)} s`;
  return `${Math.round(ms * 10) / 10} ms`;
}
