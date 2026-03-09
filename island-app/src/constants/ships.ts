import { Ship } from '../types';

export const DEFAULT_SHIPS: Ship[] = [
  {
    id: 'ship-1',
    name: 'The Drifter',
    emoji: '⛵',
    unlocked: true,
    expedition: null,
  },
  {
    id: 'ship-2',
    name: 'Sea Serpent',
    emoji: '🚢',
    unlocked: false,
    expedition: null,
  },
  {
    id: 'ship-3',
    name: 'Golden Wave',
    emoji: '🛳️',
    unlocked: false,
    expedition: null,
  },
];

export interface ExpeditionOption {
  id: string;
  name: string;
  durationMs: number;
  cost: number;
  minReward: number;
  maxReward: number;
  rareItemChance: number; // 0-1
  rareItems: string[]; // item IDs
}

export const EXPEDITION_OPTIONS: ExpeditionOption[] = [
  {
    id: 'exp-quick',
    name: 'Quick Sail',
    durationMs: 1 * 60 * 60 * 1000, // 1 hour
    cost: 20,
    minReward: 30,
    maxReward: 60,
    rareItemChance: 0.05,
    rareItems: ['acc-sunglasses', 'hair-blonde'],
  },
  {
    id: 'exp-medium',
    name: 'Island Hop',
    durationMs: 4 * 60 * 60 * 1000, // 4 hours
    cost: 50,
    minReward: 80,
    maxReward: 150,
    rareItemChance: 0.15,
    rareItems: ['hat-straw', 'bld-palm', 'bld-flowers'],
  },
  {
    id: 'exp-long',
    name: 'Deep Voyage',
    durationMs: 8 * 60 * 60 * 1000, // 8 hours
    cost: 100,
    minReward: 180,
    maxReward: 350,
    rareItemChance: 0.25,
    rareItems: ['hat-captain', 'acc-parrot', 'bld-lighthouse'],
  },
];

export const SHIP_UNLOCK_PRICES: Record<string, number> = {
  'ship-2': 300,
  'ship-3': 800,
};
