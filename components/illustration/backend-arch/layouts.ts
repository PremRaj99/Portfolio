import type { Rect } from '../shared/diagram';
import type { StageMode, StageSize } from '../shared/use-scaled-stage';
import type { NodeId } from './scenarios';

export type BackendLayout = {
  nodes: Record<NodeId, Rect>;
  trace?: Rect;
  caption?: Rect;
};

export const STAGE_SIZES: Record<StageMode, StageSize> = {
  full: { w: 960, h: 590 },
  compact: { w: 420, h: 300 },
  portrait: { w: 420, h: 712 },
};

// The phone rect must stay 1:2 (it is drawn at 200×400 and scaled).
export const LAYOUTS: Record<StageMode, BackendLayout> = {
  full: {
    nodes: {
      phone: { x: 24, y: 24, w: 200, h: 400 },
      gateway: { x: 270, y: 158, w: 160, h: 108 },
      menu: { x: 468, y: 18, w: 190, h: 84 },
      order: { x: 468, y: 120, w: 190, h: 84 },
      payment: { x: 468, y: 222, w: 190, h: 84 },
      notify: { x: 468, y: 324, w: 190, h: 84 },
      redis: { x: 704, y: 18, w: 232, h: 116 },
      postgres: { x: 704, y: 148, w: 232, h: 150 },
      kafka: { x: 704, y: 312, w: 232, h: 96 },
    },
    trace: { x: 24, y: 448, w: 912, h: 128 },
  },
  compact: {
    nodes: {
      phone: { x: 10, y: 20, w: 130, h: 260 },
      gateway: { x: 158, y: 104, w: 66, h: 62 },
      menu: { x: 240, y: 8, w: 66, h: 54 },
      order: { x: 240, y: 68, w: 66, h: 54 },
      payment: { x: 240, y: 128, w: 66, h: 54 },
      notify: { x: 240, y: 188, w: 66, h: 54 },
      redis: { x: 322, y: 48, w: 90, h: 56 },
      postgres: { x: 322, y: 110, w: 90, h: 56 },
      kafka: { x: 322, y: 172, w: 90, h: 56 },
    },
    caption: { x: 150, y: 250, w: 262, h: 44 },
  },
  portrait: {
    nodes: {
      phone: { x: 10, y: 10, w: 130, h: 260 },
      gateway: { x: 156, y: 108, w: 254, h: 74 },
      menu: { x: 10, y: 290, w: 197, h: 74 },
      order: { x: 213, y: 290, w: 197, h: 74 },
      payment: { x: 10, y: 372, w: 197, h: 74 },
      notify: { x: 213, y: 372, w: 197, h: 74 },
      redis: { x: 10, y: 458, w: 197, h: 108 },
      kafka: { x: 213, y: 458, w: 197, h: 108 },
      postgres: { x: 10, y: 576, w: 400, h: 128 },
    },
    caption: { x: 156, y: 10, w: 254, h: 86 },
    trace: { x: 156, y: 194, w: 254, h: 76 },
  },
};

// Every wire in the system. A packet hop must follow one of these (either direction).
export const EDGES: [NodeId, NodeId][] = [
  ['phone', 'gateway'],
  ['gateway', 'menu'],
  ['gateway', 'order'],
  ['menu', 'redis'],
  ['order', 'postgres'],
  ['order', 'payment'],
  ['payment', 'postgres'],
  ['postgres', 'kafka'],
  ['kafka', 'notify'],
  ['notify', 'phone'],
];
