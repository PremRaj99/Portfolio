'use client';

import { useEffect, useState } from 'react';

import type { StageMode } from './use-scaled-stage';

type StoryScenario = { steps: { dur: number }[] };

/**
 * Plays a scenario step by step.
 *  - pauses while the illustration is off-screen
 *  - small cards (compact mode) move on to the next scenario by themselves
 *  - with reduced motion, shows the second-to-last step (the finished story) as a still frame
 */
export function useStory<Id extends string>({
  scenarios,
  order,
  mode,
  inView,
  reducedMotion,
}: {
  scenarios: Record<Id, StoryScenario>;
  order: Id[];
  mode: StageMode;
  inView: boolean;
  reducedMotion: boolean;
}) {
  const [scenarioId, setScenarioId] = useState<Id>(order[0]);
  const [stepIdx, setStepIdx] = useState(0);

  const steps = scenarios[scenarioId].steps;
  const lastIdx = steps.length - 1;

  useEffect(() => {
    if (!inView || reducedMotion) return;
    const t = setTimeout(() => {
      if (stepIdx < lastIdx) {
        setStepIdx(stepIdx + 1);
        return;
      }
      if (mode === 'compact') {
        setScenarioId(order[(order.indexOf(scenarioId) + 1) % order.length]);
      }
      setStepIdx(0);
    }, steps[stepIdx].dur);
    return () => clearTimeout(t);
  }, [inView, reducedMotion, stepIdx, lastIdx, mode, scenarioId, steps, order]);

  const select = (id: Id) => {
    setScenarioId(id);
    setStepIdx(0);
  };

  return {
    scenarioId,
    select,
    /** The step to draw. */
    shownIdx: reducedMotion ? Math.max(0, lastIdx - 1) : stepIdx,
    lastIdx,
  };
}
