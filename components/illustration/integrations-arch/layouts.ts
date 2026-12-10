import type { Rect } from '../shared/diagram';
import type { StageMode, StageSize } from '../shared/use-scaled-stage';
import type { NodeId } from './scenarios';

export type IntegrationsLayout = {
  nodes: Record<NodeId, Rect>;
  log?: Rect;
  caption?: Rect;
};

export const STAGE_SIZES: Record<StageMode, StageSize> = {
  full: { w: 960, h: 590 },
  compact: { w: 420, h: 300 },
  portrait: { w: 420, h: 712 },
};

// The phone rect must stay 1:2 (it is drawn at 200×400 and scaled).
// Compact: the top-right corner stays clear for the card's "Expand" button.
export const LAYOUTS: Record<StageMode, IntegrationsLayout> = {
  full: {
    nodes: {
      phone: { x: 24, y: 24, w: 200, h: 400 },
      api: { x: 266, y: 24, w: 178, h: 104 },
      razorpay: { x: 266, y: 164, w: 178, h: 104 },
      stripe: { x: 266, y: 302, w: 178, h: 104 },
      redis: { x: 484, y: 24, w: 208, h: 136 },
      webhook: { x: 484, y: 184, w: 208, h: 152 },
      email: { x: 732, y: 24, w: 204, h: 196 },
      analytics: { x: 732, y: 236, w: 204, h: 170 },
    },
    log: { x: 24, y: 440, w: 912, h: 136 },
  },
  compact: {
    nodes: {
      phone: { x: 10, y: 20, w: 130, h: 260 },
      api: { x: 156, y: 14, w: 72, h: 56 },
      razorpay: { x: 156, y: 100, w: 72, h: 56 },
      stripe: { x: 156, y: 186, w: 72, h: 56 },
      redis: { x: 242, y: 14, w: 66, h: 56 },
      webhook: { x: 242, y: 120, w: 66, h: 56 },
      email: { x: 326, y: 56, w: 86, h: 60 },
      analytics: { x: 326, y: 130, w: 86, h: 60 },
    },
    caption: { x: 150, y: 250, w: 262, h: 44 },
  },
  portrait: {
    nodes: {
      phone: { x: 10, y: 10, w: 130, h: 260 },
      api: { x: 156, y: 108, w: 254, h: 72 },
      razorpay: { x: 10, y: 290, w: 197, h: 84 },
      stripe: { x: 213, y: 290, w: 197, h: 84 },
      redis: { x: 10, y: 386, w: 197, h: 138 },
      webhook: { x: 213, y: 386, w: 197, h: 138 },
      email: { x: 10, y: 536, w: 197, h: 168 },
      analytics: { x: 213, y: 536, w: 197, h: 168 },
    },
    caption: { x: 156, y: 10, w: 254, h: 86 },
    log: { x: 156, y: 192, w: 254, h: 78 },
  },
};

// Every wire in the system. A packet hop must follow one of these (either direction).
export const EDGES: [NodeId, NodeId][] = [
  ['phone', 'api'],
  ['api', 'redis'],
  ['phone', 'razorpay'],
  ['phone', 'stripe'],
  ['razorpay', 'webhook'],
  ['stripe', 'webhook'],
  ['webhook', 'redis'],
  ['webhook', 'api'],
  ['webhook', 'email'],
  ['webhook', 'analytics'],
];
