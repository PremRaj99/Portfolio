'use client';

import { Rocket, TrendingUp, Undo2 } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import type { ReactNode } from 'react';
import { useMemo } from 'react';

import { EDGES, LAYOUTS, STAGE_SIZES } from './cloud-arch/layouts';
import { CompactNode, NODE_META, ServiceCard } from './cloud-arch/nodes';
import type { NodeId, ScenarioId } from './cloud-arch/scenarios';
import { SCENARIOS, SCENARIO_ORDER, snapshotAt } from './cloud-arch/scenarios';
import { CaptionBox, Packet, TONE_HEX, Wires, hopPoints } from './shared/diagram';
import { EventLog, MiniEventLog } from './shared/event-log';
import ScenarioToolbar from './shared/scenario-toolbar';
import { StageCanvas, useScaledStage } from './shared/use-scaled-stage';
import { useStory } from './shared/use-story';

/**
 * Cloud & DevOps: "From git push to live, without downtime".
 * A commit goes through the CI pipeline into a Docker image, rolls out to Kubernetes as a
 * canary, and monitoring decides whether it stays. Other scenarios: a sale-day traffic spike
 * handled by the autoscaler, and a bad release rolled back automatically.
 */

const NODE_IDS: NodeId[] = ['terminal', 'ci', 'cluster', 'users', 'monitor'];

const SCENARIO_ICON: Record<ScenarioId, (cls: string) => ReactNode> = {
  deploy: (c) => <Rocket className={c} />,
  spike: (c) => <TrendingUp className={c} />,
  rollback: (c) => <Undo2 className={c} />,
};

const OPTIONS = SCENARIO_ORDER.map((id) => ({
  id,
  label: SCENARIOS[id].label,
  shortLabel: SCENARIOS[id].short,
  icon: SCENARIO_ICON[id]('size-3.5'),
}));

export default function CloudAndDevOps() {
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

  const hop = !reducedMotion && step.hop ? step.hop : undefined;
  const lastNode = hop?.[hop.length - 1];
  const packetColor = step.payloadTone
    ? TONE_HEX[step.payloadTone]
    : lastNode
      ? NODE_META[lastNode].color
      : '#fb923c';

  return (
    <div ref={rootRef} className="relative flex h-full w-full flex-col select-none">
      <p className="sr-only">
        Animated diagram of a deployment pipeline. A git push runs tests and builds a Docker image,
        which rolls out to Kubernetes as a canary while monitoring watches error rates. Other
        scenarios show the autoscaler adding pods during a traffic spike and an automatic rollback
        when a release causes errors.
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

          {NODE_IDS.map((id) => {
            const props = {
              id,
              rect: layout.nodes[id],
              snap,
              scenario,
              active: activeSet.has(id),
            };
            return mode === 'compact' ? (
              <CompactNode key={id} {...props} />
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
              sources="ci · k8s · alerts"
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
