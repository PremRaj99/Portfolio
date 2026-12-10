'use client';

import { CircleSlash, CreditCard, Smartphone } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import type { ReactNode } from 'react';
import { useMemo } from 'react';

import { EDGES, LAYOUTS, STAGE_SIZES } from './integrations-arch/layouts';
import { MiniTile, NODE_META, ServiceCard } from './integrations-arch/nodes';
import BookingPhone from './integrations-arch/phone';
import type { NodeId, ScenarioId, ServiceId } from './integrations-arch/scenarios';
import { SCENARIOS, SCENARIO_ORDER, snapshotAt } from './integrations-arch/scenarios';
import { CaptionBox, Packet, TONE_HEX, Wires, hopPoints } from './shared/diagram';
import { EventLog, MiniEventLog } from './shared/event-log';
import ScenarioToolbar from './shared/scenario-toolbar';
import { StageCanvas, useScaledStage } from './shared/use-scaled-stage';
import { useStory } from './shared/use-story';

/**
 * Integrations: "Booking a movie seat".
 * Redis holds the seat with a 5-minute TTL, Razorpay or Stripe takes the payment,
 * a signed webhook confirms it, the ticket is emailed and GA4 records the purchase.
 * Third scenario: the customer walks away, the hold expires and nobody is charged.
 */

const SERVICE_IDS: ServiceId[] = [
  'api',
  'redis',
  'razorpay',
  'stripe',
  'webhook',
  'email',
  'analytics',
];

const SCENARIO_ICON: Record<ScenarioId, (cls: string) => ReactNode> = {
  razorpay: (c) => <Smartphone className={c} />,
  stripe: (c) => <CreditCard className={c} />,
  timeout: (c) => <CircleSlash className={c} />,
};

const OPTIONS = SCENARIO_ORDER.map((id) => ({
  id,
  label: SCENARIOS[id].label,
  shortLabel: SCENARIOS[id].short,
  icon: SCENARIO_ICON[id]('size-3.5'),
}));

export default function IntegrationsIllustration() {
  const { rootRef, areaRef, mode, size, scale, inView, reducedMotion } =
    useScaledStage(STAGE_SIZES);
  const { scenarioId, select, shownIdx } = useStory({
    scenarios: SCENARIOS,
    order: SCENARIO_ORDER,
    mode,
    inView,
    reducedMotion,
  });

  const scenario = SCENARIOS[scenarioId];
  const snap = useMemo(() => snapshotAt(scenario, shownIdx), [scenario, shownIdx]);

  const layout = LAYOUTS[mode];
  const step = snap.step;
  const activeSet = new Set<NodeId>(step.active ?? []);
  // Time the hold timer has to race to 0:00 in the "walks away" scenario.
  const fastMs = step.dur * 0.85;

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
        Animated diagram of a movie ticket booking. Redis holds the chosen seat for five minutes,
        the customer pays with Razorpay or Stripe, a signed webhook confirms the payment and books
        the seat, the ticket is emailed and Google Analytics records the purchase. A third scenario
        shows the hold expiring so the seat is released and nobody is charged.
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

          <BookingPhone
            rect={layout.nodes.phone}
            view={snap.phone}
            seat={snap.seat}
            provider={scenario.provider}
            ttl={snap.ttl}
            ttlFast={snap.ttlFast}
            fastMs={fastMs}
          />

          {SERVICE_IDS.map((id) => {
            const props = {
              id,
              rect: layout.nodes[id],
              snap,
              scenario,
              active: activeSet.has(id),
              fastMs,
            };
            return mode === 'compact' ? (
              <MiniTile key={id} {...props} />
            ) : (
              <ServiceCard key={id} {...props} />
            );
          })}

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

          {mode === 'full' && layout.log && (
            <EventLog
              rect={layout.log}
              log={snap.log}
              caption={step.caption}
              sources="locks · webhooks · email · ga4"
            />
          )}
          {mode === 'portrait' && layout.log && <MiniEventLog rect={layout.log} log={snap.log} />}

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
