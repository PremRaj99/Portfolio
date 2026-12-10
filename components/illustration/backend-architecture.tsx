'use client';

import { CircleX, ShoppingBag, Zap } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import type { ReactNode } from 'react';
import { useMemo } from 'react';

import { EDGES, LAYOUTS, STAGE_SIZES } from './backend-arch/layouts';
import { MiniTile, NODE_META, ServiceCard } from './backend-arch/nodes';
import PhoneMockup from './backend-arch/phone';
import type { NodeId, ScenarioId, ServiceId } from './backend-arch/scenarios';
import { SCENARIOS, SCENARIO_ORDER, snapshotAt } from './backend-arch/scenarios';
import { MiniTrace, Trace } from './backend-arch/scene-parts';
import { CaptionBox, Packet, TONE_HEX, Wires, hopPoints } from './shared/diagram';
import ScenarioToolbar from './shared/scenario-toolbar';
import { StageCanvas, useScaledStage } from './shared/use-scaled-stage';
import { useStory } from './shared/use-story';

/**
 * Backend Architecture: "What happens when you tap Place Order" in a food delivery app.
 * A request packet travels phone → gateway → services → databases → events and back,
 * while each part shows what it is doing. Three scenarios: place order, browse (cache hit),
 * payment fails (rollback).
 */

const SERVICE_IDS: ServiceId[] = [
  'gateway',
  'menu',
  'order',
  'payment',
  'notify',
  'redis',
  'postgres',
  'kafka',
];

const SCENARIO_ICON: Record<ScenarioId, (cls: string) => ReactNode> = {
  order: (c) => <ShoppingBag className={c} />,
  browse: (c) => <Zap className={c} />,
  fail: (c) => <CircleX className={c} />,
};

const SHORT_LABEL: Record<ScenarioId, string> = {
  order: 'Order',
  browse: 'Cache hit',
  fail: 'Pay fails',
};

const OPTIONS = SCENARIO_ORDER.map((id) => ({
  id,
  label: SCENARIOS[id].label,
  shortLabel: SHORT_LABEL[id],
  icon: SCENARIO_ICON[id]('size-3.5'),
}));

export default function BackendArchitecture() {
  const { rootRef, areaRef, mode, size, scale, inView, reducedMotion } =
    useScaledStage(STAGE_SIZES);

  const { scenarioId, select, shownIdx, lastIdx } = useStory({
    scenarios: SCENARIOS,
    order: SCENARIO_ORDER,
    mode,
    inView,
    reducedMotion,
  });
  const scenario = SCENARIOS[scenarioId];

  const snap = useMemo(() => snapshotAt(scenario, shownIdx), [scenario, shownIdx]);
  const allSpans = useMemo(() => snapshotAt(scenario, lastIdx).spans, [scenario, lastIdx]);

  const layout = LAYOUTS[mode];
  const step = snap.step;
  const activeSet = new Set<NodeId>(step.active ?? []);

  const hop = !reducedMotion && step.hop ? step.hop : undefined;
  const lastNode = hop?.[hop.length - 1];
  const packetColor = step.payloadTone
    ? TONE_HEX[step.payloadTone]
    : lastNode && lastNode !== 'phone'
      ? NODE_META[lastNode].color
      : '#fb923c';

  return (
    <div ref={rootRef} className="relative flex h-full w-full flex-col select-none">
      <p className="sr-only">
        Animated diagram of a food delivery backend. A Place Order request goes from the phone
        through an API gateway to order and payment services, is saved in PostgreSQL, publishes an
        event to Kafka and triggers a push notification. Other scenarios show a Redis cache hit and
        a failed payment that is rolled back.
      </p>

      {mode !== 'compact' && (
        <ScenarioToolbar
          options={OPTIONS}
          value={scenarioId}
          onChange={select}
          dense={mode === 'portrait'}
        />
      )}

      <div ref={areaRef} className="relative min-h-0 w-full flex-1">
        <StageCanvas size={size} scale={scale}>
          <Wires rects={layout.nodes} edges={EDGES} size={size} hop={hop} color={packetColor} />

          <PhoneMockup rect={layout.nodes.phone} view={snap.phone} push={snap.push} />

          {SERVICE_IDS.map((id) =>
            mode === 'compact' ? (
              <MiniTile
                key={id}
                id={id}
                rect={layout.nodes[id]}
                snap={snap}
                active={activeSet.has(id)}
              />
            ) : (
              <ServiceCard
                key={id}
                id={id}
                rect={layout.nodes[id]}
                snap={snap}
                active={activeSet.has(id)}
              />
            ),
          )}

          <AnimatePresence>
            {hop && step.payload && (
              <Packet
                key={`${scenarioId}-${shownIdx}-${mode}`}
                points={hopPoints(layout.nodes, hop)}
                duration={(step.dur * 0.75) / 1000}
                label={step.payload}
                color={packetColor}
              />
            )}
          </AnimatePresence>

          {mode === 'full' && layout.trace && (
            <Trace
              rect={layout.trace}
              spans={allSpans}
              visible={snap.spans.length}
              caption={step.caption}
              scenarioKey={scenarioId}
            />
          )}

          {mode === 'portrait' && layout.trace && (
            <MiniTrace rect={layout.trace} spans={allSpans} visible={snap.spans.length} />
          )}

          {layout.caption && (
            <CaptionBox
              rect={layout.caption}
              icon={SCENARIO_ICON[scenarioId]('size-3')}
              label={scenario.label}
              caption={step.caption}
              step={shownIdx}
              steps={scenario.steps.length}
              large={mode === 'portrait'}
            />
          )}
        </StageCanvas>
      </div>
    </div>
  );
}
