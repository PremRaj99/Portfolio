// Story data for the Cloud & DevOps illustration:
// "From git push to live, without downtime" — canary deploys, autoscaling for a sale,
// and an automatic rollback when a release goes bad.

import type { Note, Tone } from '../shared/diagram';
import type { LogLine, TimedLog } from '../shared/event-log';

export type NodeId = 'terminal' | 'ci' | 'cluster' | 'users' | 'monitor';
export type Version = 'v1.4' | 'v1.5';
export type PodState = 'ready' | 'starting' | 'failing' | 'terminating';
export type Pod = { id: string; v: Version; s: PodState; cpu: number };
export type TermLine = { text: string; kind: 'cmd' | 'out' | 'ok' | 'err' };
export type Metrics = { rps: number; p95: number; err: number };

export type Step = {
  dur: number;
  caption: string;
  hop?: NodeId[];
  payload?: string;
  payloadTone?: Tone;
  active?: NodeId[];
  notes?: Partial<Record<NodeId, Note>>;
  term?: TermLine[];
  /** Pipeline progress: how many CI steps are done, and whether the next one is running. */
  ci?: { done: number; running?: boolean };
  image?: string;
  pods?: Pod[];
  /** Load balancer split: % of traffic on v1.4 and on v1.5. */
  split?: [number, number];
  live?: Version;
  metrics?: Partial<Metrics>;
  log?: LogLine;
};

export type ScenarioId = 'deploy' | 'spike' | 'rollback';
export type Scenario = {
  id: ScenarioId;
  label: string;
  short: string;
  /** The pipeline plays no part (traffic spike). */
  ciIdle?: boolean;
  steps: Step[];
};

export const CI_STEPS: [string, string][] = [
  ['checkout', '2s'],
  ['install deps', '12s'],
  ['lint', '4s'],
  ['test 148/148', '31s'],
  ['docker build', '48s'],
  ['push to ECR', '9s'],
];

export const VERSION_HEX: Record<Version, string> = { 'v1.4': '#38bdf8', 'v1.5': '#a78bfa' };

const pod = (id: string, v: Version, s: PodState = 'ready', cpu = 36): Pod => ({ id, v, s, cpu });
const STABLE: Pod[] = [pod('a1', 'v1.4'), pod('b2', 'v1.4'), pod('c3', 'v1.4')];

const cmd = (text: string): TermLine => ({ text, kind: 'cmd' });
const out = (text: string): TermLine => ({ text, kind: 'out' });

// --- Deploy: canary rollout ---
const DEPLOY: Step[] = [
  {
    dur: 1300,
    caption: 'Developer pushes a fix to main',
    active: ['terminal'],
    term: [
      cmd('git commit -m "fix: checkout button"'),
      out('[main a3f9c1] 1 file changed'),
      cmd('git push origin main'),
    ],
  },
  {
    dur: 1100,
    caption: 'GitHub Actions starts the pipeline',
    hop: ['terminal', 'ci'],
    payload: 'push a3f9c1',
    active: ['ci'],
    ci: { done: 2, running: true },
    term: [out('main → main · pipeline #412 queued')],
    notes: { ci: { text: 'run #412 · building…', tone: 'warn' } },
    log: { event: 'pipeline.started', detail: 'run #412 · commit a3f9c1' },
  },
  {
    dur: 1300,
    caption: 'Lint passes, 148/148 tests pass',
    active: ['ci'],
    ci: { done: 4, running: true },
    log: { event: 'tests.passed', detail: '148/148 in 31 s', tone: 'ok' },
  },
  {
    dur: 1300,
    caption: 'Docker image built and pushed to ECR',
    active: ['ci'],
    ci: { done: 6 },
    image: 'shop:v1.5',
    notes: { ci: { text: '✓ shop:v1.5 · 84 MB', tone: 'ok' } },
    log: { event: 'image.pushed', detail: 'shop:v1.5 · 84 MB → ECR', tone: 'ok' },
  },
  {
    dur: 1300,
    caption: 'Canary: 1 new pod takes 10% of traffic',
    hop: ['ci', 'cluster'],
    payload: 'deploy shop:v1.5',
    active: ['cluster'],
    pods: [...STABLE, pod('d4', 'v1.5', 'starting', 0)],
    split: [90, 10],
    notes: { cluster: { text: 'canary · 10% on v1.5', tone: 'warn' } },
    log: { event: 'canary.started', detail: 'v1.5 · 10% of traffic', tone: 'warn' },
  },
  {
    dur: 1300,
    caption: 'Canary is healthy: no extra errors',
    hop: ['cluster', 'monitor'],
    payload: 'metrics ✓',
    payloadTone: 'ok',
    active: ['monitor'],
    pods: [...STABLE, pod('d4', 'v1.5')],
    notes: { monitor: { text: 'canary errors 0.1% ✓', tone: 'ok' } },
    log: { event: 'canary.healthy', detail: 'errors 0.1% · p95 181 ms', tone: 'ok' },
  },
  {
    dur: 1300,
    caption: 'Traffic shifts: 50% on the new version',
    active: ['cluster'],
    pods: [
      pod('a1', 'v1.4'),
      pod('b2', 'v1.4'),
      pod('c3', 'v1.4', 'terminating', 8),
      pod('d4', 'v1.5'),
      pod('e5', 'v1.5', 'starting', 0),
    ],
    split: [50, 50],
    notes: { cluster: { text: 'rolling · 50% on v1.5', tone: 'warn' } },
    log: { event: 'rollout.progress', detail: '50% of traffic → v1.5' },
  },
  {
    dur: 1300,
    caption: 'All traffic on v1.5, old pods drained',
    hop: ['cluster', 'users'],
    payload: 'v1.5 live',
    payloadTone: 'ok',
    active: ['users'],
    pods: [pod('d4', 'v1.5'), pod('e5', 'v1.5'), pod('f6', 'v1.5')],
    split: [0, 100],
    live: 'v1.5',
    term: [{ text: '✓ v1.5 deployed to production', kind: 'ok' }],
    notes: {
      cluster: { text: '3/3 pods on v1.5', tone: 'ok' },
      users: { text: 'v1.5 · 200 OK · 178 ms', tone: 'ok' },
    },
    log: { event: 'rollout.complete', detail: 'v1.5 on 3/3 pods · 0 errors', tone: 'ok' },
  },
  { dur: 3000, caption: 'Shipped with zero downtime' },
];

// --- Traffic spike: autoscaling ---
const hot = (cpu: number) => STABLE.map((p) => ({ ...p, cpu }));
const extra = (s: PodState, cpu: number) =>
  ['d4', 'e5', 'f6', 'g7', 'h8'].map((id) => pod(id, 'v1.4', s, cpu));

const SPIKE: Step[] = [
  {
    dur: 1200,
    caption: 'A big sale starts at 8 PM…',
    active: ['users'],
    notes: { users: { text: '420 req/s · 180 ms', tone: 'ok' } },
  },
  {
    dur: 1300,
    caption: 'Traffic jumps 25× in one minute',
    hop: ['users', 'cluster'],
    payload: '10.5k req/s',
    payloadTone: 'warn',
    active: ['cluster'],
    pods: hot(94),
    metrics: { rps: 10500, p95: 460, err: 0.3 },
    notes: {
      cluster: { text: 'CPU 94% on 3 pods', tone: 'error' },
      users: { text: '10.5k req/s · 460 ms', tone: 'warn' },
    },
    log: { event: 'alert.cpu_high', detail: 'CPU 94% > 70% target', tone: 'error' },
  },
  {
    dur: 1300,
    caption: 'Prometheus spots the CPU spike',
    hop: ['cluster', 'monitor'],
    payload: 'CPU 94%',
    payloadTone: 'error',
    active: ['monitor'],
    term: [cmd('kubectl get hpa shop'), out('shop  cpu 94%/70%  replicas 3 → 8')],
    notes: { monitor: { text: 'p95 460 ms ↑ · CPU 94%', tone: 'warn' } },
  },
  {
    dur: 1300,
    caption: 'Autoscaler adds pods: 3 → 8',
    hop: ['monitor', 'cluster'],
    payload: 'scale out → 8',
    active: ['cluster'],
    pods: [...hot(90), ...extra('starting', 0)],
    notes: { cluster: { text: 'HPA scaling 3 → 8', tone: 'warn' } },
    log: { event: 'hpa.scale_up', detail: 'replicas 3 → 8', tone: 'warn' },
  },
  {
    dur: 1400,
    caption: 'New pods ready: load spreads out',
    active: ['cluster'],
    pods: [...hot(52), ...extra('ready', 52)],
    metrics: { p95: 190, err: 0.1 },
    notes: {
      cluster: { text: '8 pods · CPU 52%', tone: 'ok' },
      monitor: { text: 'p95 190 ms · errors 0.1%', tone: 'ok' },
    },
    log: { event: 'pods.ready', detail: '8/8 ready · CPU 52%', tone: 'ok' },
  },
  {
    dur: 1300,
    caption: 'Shoppers keep checking out, no slowdown',
    hop: ['cluster', 'users'],
    payload: '200 OK · 190 ms',
    payloadTone: 'ok',
    active: ['users'],
    notes: { users: { text: '10.5k req/s · 190 ms', tone: 'ok' } },
  },
  {
    dur: 1400,
    caption: 'Sale ends: back to 3 pods, lower bill',
    active: ['cluster'],
    pods: [...hot(30), ...extra('terminating', 4)],
    metrics: { rps: 600, p95: 172 },
    notes: {
      cluster: { text: 'HPA scaling 8 → 3', tone: 'neutral' },
      users: { text: '600 req/s · 172 ms', tone: 'ok' },
    },
    log: { event: 'hpa.scale_down', detail: 'replicas 8 → 3 · saves cost' },
  },
  {
    dur: 2800,
    caption: 'Extra servers only while you need them',
    pods: hot(30),
    notes: { cluster: { text: '3/3 pods · CPU 30%', tone: 'ok' } },
  },
];

// --- Bad release: automatic rollback ---
const ROLLBACK: Step[] = [
  {
    dur: 1200,
    caption: 'Developer pushes a new feature',
    active: ['terminal'],
    term: [cmd('git commit -m "feat: new pricing engine"'), cmd('git push origin main')],
  },
  {
    dur: 1300,
    caption: 'Pipeline passes, image shop:v1.5 built',
    hop: ['terminal', 'ci'],
    payload: 'push 9b2e77',
    active: ['ci'],
    ci: { done: 6 },
    image: 'shop:v1.5',
    notes: { ci: { text: '✓ shop:v1.5 · 85 MB', tone: 'ok' } },
    log: { event: 'image.pushed', detail: 'shop:v1.5 · tests 148/148', tone: 'ok' },
  },
  {
    dur: 1300,
    caption: 'Canary: 1 new pod takes 10% of traffic',
    hop: ['ci', 'cluster'],
    payload: 'deploy shop:v1.5',
    active: ['cluster'],
    pods: [...STABLE, pod('d4', 'v1.5')],
    split: [90, 10],
    notes: { cluster: { text: 'canary · 10% on v1.5', tone: 'warn' } },
    log: { event: 'canary.started', detail: 'v1.5 · 10% of traffic', tone: 'warn' },
  },
  {
    dur: 1400,
    caption: 'Errors spike on the canary ✕',
    hop: ['cluster', 'monitor'],
    payload: '500 errors ↑',
    payloadTone: 'error',
    active: ['monitor'],
    pods: [...STABLE, pod('d4', 'v1.5', 'failing', 71)],
    metrics: { err: 6.2, p95: 240 },
    notes: {
      monitor: { text: 'errors 6.2% on v1.5 ✕', tone: 'error' },
      cluster: { text: 'v1.5 pod returns 500s', tone: 'error' },
      users: { text: 'some checkouts fail · 500', tone: 'error' },
    },
    log: { event: 'alert.error_rate', detail: '6.2% > 1% on v1.5', tone: 'error' },
  },
  {
    dur: 1300,
    caption: 'Automatic rollback: canary removed',
    hop: ['monitor', 'cluster'],
    payload: 'auto-rollback',
    payloadTone: 'error',
    active: ['cluster'],
    pods: [...STABLE, pod('d4', 'v1.5', 'terminating', 0)],
    split: [100, 0],
    notes: { cluster: { text: 'rolled back to v1.4', tone: 'ok' } },
    log: { event: 'rollback', detail: 'v1.5 → v1.4 · canary removed', tone: 'warn' },
  },
  {
    dur: 1300,
    caption: 'Errors back to normal within seconds',
    hop: ['cluster', 'users'],
    payload: '200 OK',
    payloadTone: 'ok',
    active: ['users'],
    pods: STABLE,
    metrics: { err: 0.1, p95: 182 },
    term: [
      { text: '✕ v1.5 rolled back: errors 6.2%', kind: 'err' },
      out('alert #231 · fix it and push again'),
    ],
    notes: {
      users: { text: 'v1.4 · 200 OK · 182 ms', tone: 'ok' },
      monitor: { text: 'errors 0.1% ✓', tone: 'ok' },
    },
    log: { event: 'incident.resolved', detail: 'only 10% of users affected', tone: 'ok' },
  },
  { dur: 3000, caption: 'Only 10% of users saw errors, briefly' },
];

export const SCENARIOS: Record<ScenarioId, Scenario> = {
  deploy: { id: 'deploy', label: 'Deploy update', short: 'Deploy', steps: DEPLOY },
  spike: {
    id: 'spike',
    label: 'Sale traffic spike',
    short: 'Spike',
    ciIdle: true,
    steps: SPIKE,
  },
  rollback: { id: 'rollback', label: 'Bad release', short: 'Bad release', steps: ROLLBACK },
};

export const SCENARIO_ORDER: ScenarioId[] = ['deploy', 'spike', 'rollback'];

// --- Snapshot: everything that is true at a given step (effects accumulate) ---

const BASE_NOTES: Record<NodeId, Note> = {
  terminal: { text: '~/shop · main' },
  ci: { text: 'idle · last run #411 ✓' },
  cluster: { text: '3/3 pods · v1.4', tone: 'ok' },
  users: { text: 'v1.4 · 200 OK · 180 ms', tone: 'ok' },
  monitor: { text: 'all green · errors 0.1%', tone: 'ok' },
};

const BASE_TERM: TermLine[] = [cmd('git pull'), out('Already up to date.')];
const BASE_METRICS: Metrics = { rps: 420, p95: 180, err: 0.1 };
const SERIES_LEN = 28;
const LOG_START = (20 * 3600 + 2 * 60 + 14) * 1000; // 20:02:14.000

export type Series = Record<keyof Metrics, number[]>;

export type Snapshot = {
  step: Step;
  notes: Record<NodeId, Note>;
  term: TermLine[];
  ciDone: number;
  ciRunning: boolean;
  image: string | null;
  pods: Pod[];
  split: [number, number];
  live: Version;
  metrics: Metrics;
  series: Series;
  log: TimedLog[]; // newest first
};

/** Small deterministic wobble so the charts look alive but never change between renders. */
const wobble = (k: number) => Math.sin(k * 12.9898) * 0.5 + Math.sin(k * 4.1414) * 0.5;

function jitter(m: Metrics, k: number): Metrics {
  return {
    rps: m.rps * (1 + 0.04 * wobble(k)),
    p95: m.p95 * (1 + 0.05 * wobble(k + 7)),
    err: Math.max(0, m.err + 0.03 * wobble(k + 13)),
  };
}

export function snapshotAt(scenario: Scenario, idx: number): Snapshot {
  const snap: Snapshot = {
    step: scenario.steps[idx],
    notes: { ...BASE_NOTES },
    term: [...BASE_TERM],
    ciDone: 0,
    ciRunning: false,
    image: null,
    pods: STABLE,
    split: [100, 0],
    live: 'v1.4',
    metrics: { ...BASE_METRICS },
    series: { rps: [], p95: [], err: [] },
    log: [],
  };

  const points: Metrics[] = [];
  let k = 0;
  for (let i = 0; i < SERIES_LEN; i++) points.push(jitter(BASE_METRICS, k++));

  let clock = LOG_START;
  for (let i = 0; i <= idx; i++) {
    const s = scenario.steps[i];
    if (s.notes) Object.assign(snap.notes, s.notes);
    if (s.term) snap.term = [...snap.term, ...s.term];
    if (s.ci) {
      snap.ciDone = s.ci.done;
      snap.ciRunning = !!s.ci.running;
    }
    if (s.image) snap.image = s.image;
    if (s.pods) snap.pods = s.pods;
    if (s.split) snap.split = s.split;
    if (s.live) snap.live = s.live;
    if (s.log) snap.log = [{ ...s.log, at: clock + 180, key: `${i}` }, ...snap.log];

    // Charts: ease three points toward this step's target.
    const from = snap.metrics;
    const to = { ...from, ...s.metrics };
    for (let p = 1; p <= 3; p++) {
      const t = p / 3;
      points.push(
        jitter(
          {
            rps: from.rps + (to.rps - from.rps) * t,
            p95: from.p95 + (to.p95 - from.p95) * t,
            err: from.err + (to.err - from.err) * t,
          },
          k++,
        ),
      );
    }
    snap.metrics = to;
    clock += s.dur;
  }

  const recent = points.slice(-SERIES_LEN);
  snap.series = {
    rps: recent.map((p) => p.rps),
    p95: recent.map((p) => p.p95),
    err: recent.map((p) => p.err),
  };
  return snap;
}
