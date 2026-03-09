// ─── Habits ───────────────────────────────────────────────
export type HabitFrequency = 'daily' | 'weekly' | 'custom';

export interface Habit {
  id: string;
  name: string;
  emoji: string;
  frequency: HabitFrequency;
  creditReward: number;
  createdAt: string; // ISO
  completedDates: string[]; // YYYY-MM-DD
  currentStreak: number;
}

// ─── Credits ──────────────────────────────────────────────
export interface Transaction {
  id: string;
  amount: number; // positive = earned, negative = spent
  description: string;
  timestamp: string; // ISO
  type: 'habit' | 'expedition' | 'purchase';
}

export interface CreditsState {
  balance: number;
  totalEarned: number;
  totalSpent: number;
  transactions: Transaction[];
}

// ─── Character ────────────────────────────────────────────
export interface CharacterState {
  skinColor: string;
  equipped: {
    hat: string | null;
    outfit: string | null;
    accessory: string | null;
    hairColor: string | null;
  };
}

// ─── Island ───────────────────────────────────────────────
export interface PlacedItem {
  itemId: string;
  gridX: number;
  gridY: number;
}

export interface IslandState {
  placedItems: PlacedItem[];
}

// ─── Shop ─────────────────────────────────────────────────
export type ShopCategory = 'cosmetic' | 'building';
export type CosmeticSlot = 'hat' | 'outfit' | 'accessory' | 'hairColor';

export interface ShopItem {
  id: string;
  name: string;
  emoji: string;
  price: number;
  category: ShopCategory;
  cosmeticSlot?: CosmeticSlot; // only for cosmetics
  description: string;
}

// ─── Inventory ────────────────────────────────────────────
export interface InventoryState {
  ownedItems: string[]; // item IDs
}

// ─── Ships & Expeditions ──────────────────────────────────
export interface Ship {
  id: string;
  name: string;
  emoji: string;
  unlocked: boolean;
  expedition: Expedition | null;
}

export interface Expedition {
  departedAt: string; // ISO timestamp
  durationMs: number; // duration in ms
  cost: number;
  reward: ExpeditionReward;
}

export interface ExpeditionReward {
  credits: number;
  itemId?: string; // optional rare item
}

// ─── Stats ────────────────────────────────────────────────
export interface StatsState {
  totalHabitsCompleted: number;
  totalCreditsEarned: number;
  totalCreditsSpent: number;
}
