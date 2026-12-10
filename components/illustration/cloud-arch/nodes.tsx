'use client';

import { cn } from '@/utils/cn';
import { Box, Check, Circle, Loader2, SquareTerminal, Users } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { SiGithubactions, SiKubernetes, SiPrometheus } from 'react-icons/si';

import type { NodeMeta, Rect, Tone } from '../shared/diagram';
import {
  CardHeader,
  MiniTileFrame,
  NodeFrame,
  NoteLine,
  StatusDot,
  TONE_HEX,
  TONE_TEXT,
} from '../shared/diagram';
import type { Metrics, NodeId, Pod, Scenario, Snapshot, TermLine, Version } from './scenarios';
import { CI_STEPS, VERSION_HEX } from './scenarios';

export const NODE_META: Record<NodeId, NodeMeta> = {
  terminal: {
    title: 'Developer',
    short: 'Developer',
    tech: 'Terminal · zsh',
    color: '#34d399',
    icon: (c) => <SquareTerminal className={cn(c, 'text-emerald-400')} strokeWidth={1.75} />,
  },
  ci: {
    title: 'GitHub Actions',
    short: 'CI/CD',
    tech: 'Pipeline · run #412',
    color: '#60a5fa',
    icon: (c) => <SiGithubactions className={cn(c, 'text-blue-400')} />,
  },
  cluster: {
    title: 'Kubernetes · AWS EKS',
    short: 'Cluster',
    tech: 'ap-south-1 · rolling deploys',
    color: '#818cf8',
    icon: (c) => <SiKubernetes className={cn(c, 'text-indigo-400')} />,
  },
  users: {
    title: 'Customers',
    short: 'Users',
    tech: 'shop.app · live traffic',
    color: '#fb923c',
    icon: (c) => <Users className={cn(c, 'text-orange-400')} strokeWidth={1.75} />,
  },
  monitor: {
    title: 'Prometheus',
    short: 'Monitor',
    tech: 'Grafana · metrics · alerts',
    color: '#f97316',
    icon: (c) => <SiPrometheus className={cn(c, 'text-orange-500')} />,
  },
};

type CardProps = {
  id: NodeId;
  rect: Rect;
  snap: Snapshot;
  scenario: Scenario;
  active: boolean;
};

// --- Formatting & tones for metrics ---

export const fmtMetric: Record<keyof Metrics, (v: number) => string> = {
  rps: (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k/s` : `${Math.round(v)}/s`),
  p95: (v) => `${Math.round(v)} ms`,
  err: (v) => `${v.toFixed(1)}%`,
};

const metricTone: Record<keyof Metrics, (v: number) => Tone> = {
  rps: (v) => (v > 5000 ? 'warn' : 'neutral'),
  p95: (v) => (v > 300 ? 'error' : v > 220 ? 'warn' : 'ok'),
  err: (v) => (v > 1 ? 'error' : 'ok'),
};

const METRIC_LABEL: Record<keyof Metrics, string> = {
  rps: 'Requests / s',
  p95: 'p95 latency',
  err: 'Error rate',
};

const METRIC_SHORT: Record<keyof Metrics, string> = { rps: 'traffic', p95: 'p95', err: 'errors' };

// --- Full-size cards (full + portrait layouts) ---

export function ServiceCard(props: CardProps) {
  switch (props.id) {
    case 'terminal':
      return <TerminalCard {...props} />;
    case 'ci':
      return <CiCard {...props} />;
    case 'cluster':
      return <ClusterCard {...props} />;
    case 'users':
      return <UsersCard {...props} />;
    case 'monitor':
      return <MonitorCard {...props} />;
  }
}

const TERM_CLASS: Record<TermLine['kind'], string> = {
  cmd: 'text-neutral-100',
  out: 'text-neutral-500',
  ok: 'text-emerald-400',
  err: 'text-red-400',
};

function TerminalCard({ rect, snap, scenario, active }: CardProps) {
  const meta = NODE_META.terminal;
  const maxLines = Math.max(3, Math.floor((rect.h - 44) / 15));
  const lines = snap.term.slice(-maxLines);
  const offset = snap.term.length - lines.length;

  return (
    <NodeFrame rect={rect} color={meta.color} active={active} className="flex flex-col">
      <div className="flex items-center gap-1.5 border-b border-white/[0.06] px-2.5 py-1.5">
        <span className="size-[7px] rounded-full bg-[#ff5f57]" />
        <span className="size-[7px] rounded-full bg-[#febc2e]" />
        <span className="size-[7px] rounded-full bg-[#28c840]" />
        <span className="flex-1 text-center font-mono text-[9.5px] text-neutral-500">
          ~/shop — zsh
        </span>
        <StatusDot tone={active ? 'ok' : 'neutral'} active={active} />
      </div>
      {/* Keyed by scenario so a new scenario starts with a fresh terminal. */}
      <div
        key={scenario.id}
        className="flex flex-col gap-[3px] px-2.5 py-2 font-mono text-[10px] leading-[12px]"
      >
        <AnimatePresence initial={false}>
          {lines.map((l, i) => (
            <motion.div
              key={offset + i}
              layout
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              className={cn('truncate', TERM_CLASS[l.kind])}
            >
              {l.kind === 'cmd' && (
                <>
                  <span className="text-emerald-400">➜ </span>
                  <span className="text-sky-400">shop </span>
                </>
              )}
              {l.text}
            </motion.div>
          ))}
        </AnimatePresence>
        <div>
          <span className="text-emerald-400">➜ </span>
          <span className="text-sky-400">shop </span>
          <motion.span
            className="inline-block h-[10px] w-[6px] translate-y-[1px] bg-neutral-300"
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, repeatType: 'reverse' }}
          />
        </div>
      </div>
    </NodeFrame>
  );
}

function CiCard({ rect, snap, scenario, active }: CardProps) {
  const meta = NODE_META.ci;
  const note = snap.notes.ci;
  return (
    <NodeFrame
      rect={rect}
      color={meta.color}
      active={active}
      dimmed={scenario.ciIdle}
      className="flex flex-col p-2.5"
    >
      <CardHeader meta={meta} note={note} active={active} />
      {/* Short cards (mobile full screen) skip the note: the steps and image chip say it. */}
      {rect.h >= 200 && <NoteLine note={note} className="mt-1.5" />}
      <div className="mt-2 flex flex-col gap-[3px] font-mono text-[9.5px]">
        {CI_STEPS.map(([name, dur], i) => {
          const done = i < snap.ciDone;
          const running = snap.ciRunning && i === snap.ciDone;
          return (
            <div key={name} className="flex items-center gap-1.5">
              {done ? (
                <Check className="size-3 text-emerald-400" strokeWidth={3} />
              ) : running ? (
                <Loader2 className="size-3 animate-spin text-amber-300" />
              ) : (
                <Circle className="size-3 text-neutral-700" />
              )}
              <span
                className={
                  done ? 'text-neutral-300' : running ? 'text-amber-200' : 'text-neutral-600'
                }
              >
                {name}
              </span>
              {name === 'docker build' && (done || running) && <DockerLayers done={done} />}
              <span className="ml-auto text-neutral-600">{done ? dur : ''}</span>
            </div>
          );
        })}
      </div>
      <AnimatePresence>
        {snap.image && !scenario.ciIdle && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-auto flex items-center gap-1.5 self-start rounded-md border border-violet-400/40 bg-violet-400/10 px-1.5 py-0.5 font-mono text-[9px] text-violet-200"
          >
            <Box className="size-3" /> {snap.image} → ECR
          </motion.div>
        )}
      </AnimatePresence>
    </NodeFrame>
  );
}

/** Image layers stacking up while `docker build` runs. */
function DockerLayers({ done }: { done: boolean }) {
  return (
    <span className="flex items-end gap-[2px]">
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.span
          key={i}
          className="h-[7px] w-[4px] rounded-[1px] bg-sky-400"
          initial={{ opacity: 0.15 }}
          animate={{ opacity: done ? 0.9 : [0.15, 0.9] }}
          transition={done ? { duration: 0.2 } : { duration: 0.5, delay: i * 0.18 }}
        />
      ))}
    </span>
  );
}

/** Requests per second each pod handles: its version's share of traffic, split across its serving pods. */
function podLoad(snap: Snapshot): Record<string, number> {
  const serving = (p: Pod) => p.s === 'ready' || p.s === 'failing';
  const share: Record<Version, number> = { 'v1.4': snap.split[0], 'v1.5': snap.split[1] };
  const load: Record<string, number> = {};
  for (const p of snap.pods) {
    const peers = snap.pods.filter((q) => q.v === p.v && serving(q)).length;
    load[p.id] = serving(p) && peers ? (snap.metrics.rps * share[p.v]) / 100 / peers : 0;
  }
  return load;
}

function ClusterCard({ rect, snap, active }: CardProps) {
  const meta = NODE_META.cluster;
  const note = snap.notes.cluster;
  const ready = snap.pods.filter((p) => p.s === 'ready').length;
  // Tall enough for two rows of pods with a requests/s line (desktop full screen).
  const load = rect.h >= 260 ? podLoad(snap) : null;
  return (
    <NodeFrame rect={rect} color={meta.color} active={active} className="flex flex-col p-2.5">
      <CardHeader meta={meta} note={note} active={active} />
      <NoteLine note={note} className="mt-1.5" />
      <TrafficBar split={snap.split} className="mt-2" />
      <motion.div layout className="mt-2.5 grid grid-cols-4 gap-1.5">
        <AnimatePresence initial={false} mode="popLayout">
          {snap.pods.map((p) => (
            <PodCard key={p.id} pod={p} rps={load?.[p.id]} />
          ))}
        </AnimatePresence>
      </motion.div>
      <div className="mt-auto flex justify-between pt-1.5 font-mono text-[9px] text-neutral-600">
        <span>
          {ready}/{snap.pods.length} pods ready
        </span>
        <span>HPA min 3 · max 10</span>
      </div>
    </NodeFrame>
  );
}

function TrafficBar({ split, className }: { split: [number, number]; className?: string }) {
  const [a, b] = split;
  return (
    <div className={className}>
      <div className="mb-1 flex justify-between font-mono text-[9px]">
        <span className="text-neutral-500">load balancer</span>
        <span>
          <span style={{ color: VERSION_HEX['v1.4'] }}>v1.4 {a}%</span>
          <span className="text-neutral-600"> · </span>
          <span style={{ color: VERSION_HEX['v1.5'] }}>v1.5 {b}%</span>
        </span>
      </div>
      <div className="flex h-2 overflow-hidden rounded-full bg-white/[0.05]">
        <motion.div
          initial={false}
          animate={{ width: `${a}%` }}
          transition={{ duration: 0.6 }}
          style={{ backgroundColor: VERSION_HEX['v1.4'] }}
          className="h-full opacity-80"
        />
        <motion.div
          initial={false}
          animate={{ width: `${b}%` }}
          transition={{ duration: 0.6 }}
          style={{ backgroundColor: VERSION_HEX['v1.5'] }}
          className="h-full opacity-80"
        />
      </div>
    </div>
  );
}

const POD_STATUS: Record<Pod['s'], { label: string; cls: string; border: string }> = {
  ready: { label: 'Running', cls: 'text-emerald-400', border: 'rgba(255,255,255,0.08)' },
  starting: { label: 'Starting…', cls: 'text-amber-300', border: 'rgba(252,211,77,0.45)' },
  failing: { label: '500 errors', cls: 'text-red-400', border: 'rgba(248,113,113,0.7)' },
  terminating: { label: 'Draining', cls: 'text-neutral-500', border: 'rgba(255,255,255,0.05)' },
};

const cpuColor = (cpu: number) => (cpu > 80 ? '#f87171' : cpu > 60 ? '#fcd34d' : '#34d399');

function VersionChip({ v }: { v: Version }) {
  return (
    <span
      className="rounded px-1 font-mono text-[8.5px] font-bold"
      style={{ color: VERSION_HEX[v], backgroundColor: `${VERSION_HEX[v]}22` }}
    >
      {v}
    </span>
  );
}

function PodCard({ pod, rps }: { pod: Pod; rps?: number }) {
  const st = POD_STATUS[pod.s];
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{
        opacity: pod.s === 'terminating' ? 0.4 : 1,
        scale: 1,
        borderColor: st.border,
        backgroundColor: pod.s === 'failing' ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.03)',
      }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.35 }}
      className={cn(
        'flex flex-col gap-1 rounded-lg border p-1.5',
        pod.s === 'starting' && 'border-dashed',
      )}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[8.5px] text-neutral-400">pod-{pod.id}</span>
        <VersionChip v={pod.v} />
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          className="h-full rounded-full"
          initial={false}
          animate={{ width: `${pod.cpu}%`, backgroundColor: cpuColor(pod.cpu) }}
          transition={{ duration: 0.5 }}
        />
      </div>
      <div className="flex items-center justify-between font-mono text-[8px]">
        <span className={cn('flex items-center gap-0.5', st.cls)}>
          {pod.s === 'starting' && <Loader2 className="size-2 animate-spin" />}
          {st.label}
        </span>
        <span className="text-neutral-600">cpu {pod.cpu}%</span>
      </div>
      {rps !== undefined && (
        <div className="flex items-baseline justify-between border-t border-white/[0.05] pt-1 font-mono">
          <span className="text-[8px] text-neutral-600">traffic</span>
          <span className={cn('text-[10px] font-bold', rps ? 'text-sky-300' : 'text-neutral-600')}>
            {rps ? fmtMetric.rps(rps) : '—'}
          </span>
        </div>
      )}
    </motion.div>
  );
}

function UsersCard({ rect, snap, active }: CardProps) {
  const meta = NODE_META.users;
  const note = snap.notes.users;
  const failing = note.tone === 'error';
  return (
    <NodeFrame rect={rect} color={meta.color} active={active} className="flex flex-col p-2.5">
      <CardHeader meta={meta} note={note} active={active} />
      <NoteLine note={note} className="mt-1.5" />
      {rect.h >= 90 && (
        <div className="mt-auto flex items-center gap-2">
          <span className="font-mono text-[9px] text-neutral-500">live</span>
          <VersionChip v={snap.live} />
          <div className="ml-auto flex gap-[3px]">
            {Array.from({ length: 24 }).map((_, i) => (
              <motion.span
                key={i}
                className="size-[6px] rounded-full"
                animate={{
                  backgroundColor: failing && i % 10 === 3 ? '#f87171' : '#34d399',
                  opacity: [0.35, 1, 0.35],
                }}
                transition={{
                  opacity: {
                    duration: snap.metrics.rps > 5000 ? 0.5 : 1.6,
                    repeat: Infinity,
                    delay: (i % 6) * 0.12,
                  },
                  backgroundColor: { duration: 0.3 },
                }}
              />
            ))}
          </div>
        </div>
      )}
    </NodeFrame>
  );
}

export function Sparkline({
  values,
  width,
  height,
  color,
  min = 0,
}: {
  values: number[];
  width: number;
  height: number;
  color: string;
  min?: number;
}) {
  const max = Math.max(...values, min + 1e-6) * 1.15;
  const lo = Math.min(min, ...values);
  const x = (i: number) => (i / (values.length - 1)) * width;
  const y = (v: number) => height - ((v - lo) / (max - lo)) * (height - 2) - 1;
  const line = values
    .map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)
    .join(' ');
  return (
    <svg width={width} height={height} className="overflow-visible">
      <path d={`${line} L${width} ${height} L0 ${height} Z`} fill={color} fillOpacity={0.12} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
      <circle cx={x(values.length - 1)} cy={y(values[values.length - 1])} r={2.2} fill={color} />
    </svg>
  );
}

function MetricChart({
  k,
  snap,
  width,
  height,
  short = false,
}: {
  k: keyof Metrics;
  snap: Snapshot;
  width: number;
  height: number;
  short?: boolean;
}) {
  const v = snap.metrics[k];
  const tone = metricTone[k](v);
  const color = k === 'rps' ? '#38bdf8' : tone === 'neutral' ? '#a3a3a3' : TONE_HEX[tone];
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[9px] text-neutral-500">
          {short ? METRIC_SHORT[k] : METRIC_LABEL[k]}
        </span>
        <span
          className={cn(
            'font-mono text-[10.5px] font-bold',
            k === 'rps' ? 'text-sky-300' : TONE_TEXT[tone],
          )}
        >
          {fmtMetric[k](v)}
        </span>
      </div>
      <div className="mt-0.5">
        <Sparkline values={snap.series[k]} width={width} height={height} color={color} />
      </div>
    </div>
  );
}

function MonitorCard({ rect, snap, active }: CardProps) {
  const meta = NODE_META.monitor;
  const note = snap.notes.monitor;
  const dense = rect.h < 300;
  const chartW = rect.w - 20;
  const keys: (keyof Metrics)[] = dense ? ['rps', 'err'] : ['rps', 'p95', 'err'];
  return (
    <NodeFrame rect={rect} color={meta.color} active={active} className="flex flex-col p-2.5">
      <CardHeader meta={meta} note={note} active={active} />
      <NoteLine note={note} className="mt-1.5" />
      <div className={cn('flex flex-col', dense ? 'mt-1.5 gap-1.5' : 'mt-2.5 gap-3')}>
        {keys.map((k) => (
          <MetricChart key={k} k={k} snap={snap} width={chartW} height={dense ? 22 : 46} />
        ))}
      </div>
      {!dense && (
        <div className="mt-auto rounded-lg bg-white/[0.03] px-2 py-1.5">
          <div className="font-mono text-[9px] text-neutral-500">Uptime · last 30 days</div>
          <div className="text-[20px] leading-tight font-bold text-emerald-400">99.99%</div>
          <div className="text-[8.5px] text-neutral-500">zero-downtime deploys</div>
        </div>
      )}
    </NodeFrame>
  );
}

// --- Compact layout ---

export function CompactNode(props: CardProps) {
  if (props.id === 'cluster') return <ClusterMini {...props} />;
  if (props.id === 'monitor') return <MonitorMini {...props} />;
  return <MiniTile {...props} />;
}

function MiniTile({ id, rect, snap, scenario, active }: CardProps) {
  let chip: { text: ReactNode; tone: Tone } | null = null;
  if (id === 'terminal') {
    const last = snap.term[snap.term.length - 1];
    const lastCmd = [...snap.term].reverse().find((l) => l.kind === 'cmd');
    chip =
      last.kind === 'ok'
        ? { text: '✓ deployed', tone: 'ok' }
        : last.kind === 'err'
          ? { text: '✕ rolled back', tone: 'error' }
          : { text: lastCmd ? lastCmd.text.split(' ').slice(0, 2).join(' ') : '', tone: 'neutral' };
  }
  if (id === 'ci') {
    chip = scenario.ciIdle
      ? { text: 'idle', tone: 'neutral' }
      : snap.ciDone === CI_STEPS.length
        ? { text: `✓ ${snap.image?.split(':')[1] ?? ''}`, tone: 'ok' }
        : snap.ciDone > 0
          ? { text: `${snap.ciDone}/${CI_STEPS.length} steps`, tone: 'warn' }
          : { text: 'idle', tone: 'neutral' };
  }
  if (id === 'users') {
    chip = { text: fmtMetric.rps(snap.metrics.rps), tone: snap.notes.users.tone ?? 'neutral' };
  }
  return (
    <MiniTileFrame
      meta={NODE_META[id]}
      rect={rect}
      note={snap.notes[id]}
      active={active}
      dimmed={id === 'ci' && scenario.ciIdle}
      chip={chip}
    />
  );
}

const MINI_POD: Record<Pod['s'], string> = {
  ready: 'border-white/10 bg-white/[0.04]',
  starting: 'border-dashed border-amber-300/60 bg-amber-300/5',
  failing: 'border-red-400/70 bg-red-500/15',
  terminating: 'border-white/5 bg-transparent opacity-40',
};

function ClusterMini({ rect, snap, active }: CardProps) {
  const meta = NODE_META.cluster;
  const note = snap.notes.cluster;
  const ready = snap.pods.filter((p) => p.s === 'ready').length;
  return (
    <NodeFrame rect={rect} color={meta.color} active={active} className="flex flex-col p-2">
      <div className="flex items-center gap-1.5">
        {meta.icon('size-4')}
        <span className="text-[11px] font-bold text-neutral-100">Kubernetes</span>
        <span className={cn('ml-auto font-mono text-[9px]', TONE_TEXT[note.tone ?? 'neutral'])}>
          {ready}/{snap.pods.length} ready
        </span>
        <StatusDot tone={note.tone ?? 'neutral'} active={active} />
      </div>
      <TrafficBar split={snap.split} className="mt-2" />
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        <AnimatePresence initial={false} mode="popLayout">
          {snap.pods.map((p) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              className={cn(
                'flex h-[50px] flex-col items-center justify-center gap-1 rounded-md border',
                MINI_POD[p.s],
              )}
            >
              <span className="font-mono text-[10px] font-bold" style={{ color: VERSION_HEX[p.v] }}>
                {p.v}
              </span>
              <span className="h-[3px] w-[70%] overflow-hidden rounded-full bg-white/10">
                <span
                  className="block h-full rounded-full"
                  style={{ width: `${p.cpu}%`, backgroundColor: cpuColor(p.cpu) }}
                />
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="mt-auto flex justify-between font-mono text-[8.5px] text-neutral-600">
        <span>ap-south-1</span>
        <span>autoscale 3–10</span>
      </div>
    </NodeFrame>
  );
}

function MonitorMini({ rect, snap, active }: CardProps) {
  const meta = NODE_META.monitor;
  const note = snap.notes.monitor;
  return (
    <NodeFrame rect={rect} color={meta.color} active={active} className="flex flex-col p-2">
      <div className="flex items-center gap-1.5">
        {meta.icon('size-4')}
        <span className="text-[10.5px] font-bold text-neutral-100">{meta.short}</span>
        <span className="ml-auto">
          <StatusDot tone={note.tone ?? 'neutral'} active={active} />
        </span>
      </div>
      <div className="mt-1.5 flex flex-col gap-1.5">
        {(['rps', 'p95', 'err'] as const).map((k) => (
          <MetricChart key={k} k={k} snap={snap} width={rect.w - 16} height={16} short />
        ))}
      </div>
    </NodeFrame>
  );
}
