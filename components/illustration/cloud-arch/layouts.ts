import type { Rect } from '../shared/diagram';
import type { StageMode, StageSize } from '../shared/use-scaled-stage';
import type { NodeId } from './scenarios';

export type CloudLayout = {
  nodes: Record<NodeId, Rect>;
  log?: Rect;
  caption?: Rect;
};

export const STAGE_SIZES: Record<StageMode, StageSize> = {
  full: { w: 960, h: 590 },
  compact: { w: 420, h: 284 },
  portrait: { w: 420, h: 712 },
};

// Compact: the top-right corner stays clear for the card's "Expand" button.
export const LAYOUTS: Record<StageMode, CloudLayout> = {
  full: {
    nodes: {
      terminal: { x: 24, y: 24, w: 256, h: 176 },
      ci: { x: 24, y: 216, w: 256, h: 208 },
      cluster: { x: 312, y: 24, w: 392, h: 288 },
      users: { x: 312, y: 328, w: 392, h: 96 },
      monitor: { x: 736, y: 24, w: 200, h: 400 },
    },
    log: { x: 24, y: 440, w: 912, h: 136 },
  },
  compact: {
    nodes: {
      terminal: { x: 10, y: 14, w: 66, h: 58 },
      ci: { x: 10, y: 84, w: 66, h: 58 },
      users: { x: 10, y: 154, w: 66, h: 58 },
      cluster: { x: 90, y: 14, w: 200, h: 198 },
      monitor: { x: 304, y: 52, w: 108, h: 160 },
    },
    caption: { x: 10, y: 226, w: 402, h: 46 },
  },
  portrait: {
    nodes: {
      terminal: { x: 10, y: 96, w: 197, h: 186 },
      ci: { x: 213, y: 96, w: 197, h: 186 },
      cluster: { x: 10, y: 294, w: 400, h: 236 },
      users: { x: 10, y: 542, w: 197, h: 74 },
      monitor: { x: 213, y: 542, w: 197, h: 162 },
    },
    caption: { x: 10, y: 10, w: 400, h: 76 },
    log: { x: 10, y: 626, w: 197, h: 78 },
  },
};

// Every wire in the system. A packet hop must follow one of these (either direction).
export const EDGES: [NodeId, NodeId][] = [
  ['terminal', 'ci'],
  ['ci', 'cluster'],
  ['users', 'cluster'],
  ['cluster', 'monitor'],
];
