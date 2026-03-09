import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  Habit,
  CreditsState,
  CharacterState,
  IslandState,
  Ship,
  StatsState,
  InventoryState,
  PlacedItem,
  Transaction,
  Expedition,
  ExpeditionReward,
  CosmeticSlot,
} from '../types';
import { loadData, saveData } from './storage';
import { DEFAULT_SHIPS, EXPEDITION_OPTIONS, SHIP_UNLOCK_PRICES, ExpeditionOption } from '../constants/ships';
import { SHOP_ITEMS } from '../constants/shopItems';

// ─── Defaults ─────────────────────────────────────────────
const defaultCredits: CreditsState = {
  balance: 0,
  totalEarned: 0,
  totalSpent: 0,
  transactions: [],
};

const defaultCharacter: CharacterState = {
  skinColor: '#FDBCB4',
  equipped: { hat: null, outfit: null, accessory: null, hairColor: null },
};

const defaultIsland: IslandState = { placedItems: [] };
const defaultStats: StatsState = { totalHabitsCompleted: 0, totalCreditsEarned: 0, totalCreditsSpent: 0 };
const defaultInventory: InventoryState = { ownedItems: [] };

// ─── Helper ───────────────────────────────────────────────
function uuid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function calculateStreak(completedDates: string[]): number {
  if (completedDates.length === 0) return 0;
  const sorted = [...completedDates].sort().reverse();
  const today = getToday();
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  if (sorted[0] !== today && sorted[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]);
    const curr = new Date(sorted[i]);
    const diff = (prev.getTime() - curr.getTime()) / 86400000;
    if (diff === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

// ─── Context Types ────────────────────────────────────────
interface GameContextType {
  // Loading state
  isLoaded: boolean;

  // Habits
  habits: Habit[];
  addHabit: (name: string, emoji: string, frequency: Habit['frequency'], creditReward: number) => void;
  editHabit: (id: string, updates: Partial<Pick<Habit, 'name' | 'emoji' | 'frequency' | 'creditReward'>>) => void;
  deleteHabit: (id: string) => void;
  completeHabit: (id: string) => void;
  isHabitCompletedToday: (id: string) => boolean;

  // Credits
  credits: CreditsState;

  // Character
  character: CharacterState;
  equipItem: (slot: CosmeticSlot, itemId: string | null) => void;

  // Island
  island: IslandState;
  placeItem: (itemId: string, gridX: number, gridY: number) => void;
  removeIslandItem: (gridX: number, gridY: number) => void;

  // Shop
  purchaseItem: (itemId: string) => boolean;

  // Inventory
  inventory: InventoryState;

  // Ships
  ships: Ship[];
  unlockShip: (shipId: string) => boolean;
  sendExpedition: (shipId: string, optionId: string) => boolean;
  collectExpedition: (shipId: string) => ExpeditionReward | null;

  // Stats
  stats: StatsState;
}

const GameContext = createContext<GameContextType | null>(null);

export function useGame(): GameContextType {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}

// ─── Provider ─────────────────────────────────────────────
export function GameProvider({ children }: { children: React.ReactNode }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [credits, setCredits] = useState<CreditsState>(defaultCredits);
  const [character, setCharacter] = useState<CharacterState>(defaultCharacter);
  const [island, setIsland] = useState<IslandState>(defaultIsland);
  const [ships, setShips] = useState<Ship[]>(DEFAULT_SHIPS);
  const [stats, setStats] = useState<StatsState>(defaultStats);
  const [inventory, setInventory] = useState<InventoryState>(defaultInventory);

  // Refs to always have latest state in callbacks
  const creditsRef = useRef(credits);
  const statsRef = useRef(stats);
  const inventoryRef = useRef(inventory);
  creditsRef.current = credits;
  statsRef.current = stats;
  inventoryRef.current = inventory;

  // ─── Load from storage ───────────────────────────────
  useEffect(() => {
    (async () => {
      const [h, c, ch, isl, sh, st, inv] = await Promise.all([
        loadData<Habit[]>('habits'),
        loadData<CreditsState>('credits'),
        loadData<CharacterState>('character'),
        loadData<IslandState>('island'),
        loadData<Ship[]>('ships'),
        loadData<StatsState>('stats'),
        loadData<InventoryState>('inventory'),
      ]);
      if (h) setHabits(h);
      if (c) setCredits(c);
      if (ch) setCharacter(ch);
      if (isl) setIsland(isl);
      if (sh) setShips(sh);
      if (st) setStats(st);
      if (inv) setInventory(inv);
      setIsLoaded(true);
    })();
  }, []);

  // ─── Auto-save on changes ───────────────────────────
  useEffect(() => { if (isLoaded) saveData('habits', habits); }, [habits, isLoaded]);
  useEffect(() => { if (isLoaded) saveData('credits', credits); }, [credits, isLoaded]);
  useEffect(() => { if (isLoaded) saveData('character', character); }, [character, isLoaded]);
  useEffect(() => { if (isLoaded) saveData('island', island); }, [island, isLoaded]);
  useEffect(() => { if (isLoaded) saveData('ships', ships); }, [ships, isLoaded]);
  useEffect(() => { if (isLoaded) saveData('stats', stats); }, [stats, isLoaded]);
  useEffect(() => { if (isLoaded) saveData('inventory', inventory); }, [inventory, isLoaded]);

  // ─── Habits ──────────────────────────────────────────
  const addHabit = useCallback((name: string, emoji: string, frequency: Habit['frequency'], creditReward: number) => {
    const habit: Habit = {
      id: uuid(),
      name,
      emoji,
      frequency,
      creditReward,
      createdAt: new Date().toISOString(),
      completedDates: [],
      currentStreak: 0,
    };
    setHabits(prev => [...prev, habit]);
  }, []);

  const editHabit = useCallback((id: string, updates: Partial<Pick<Habit, 'name' | 'emoji' | 'frequency' | 'creditReward'>>) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, ...updates } : h));
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  }, []);

  const isHabitCompletedToday = useCallback((id: string): boolean => {
    const habit = habits.find(h => h.id === id);
    if (!habit) return false;
    return habit.completedDates.includes(getToday());
  }, [habits]);

  const completeHabit = useCallback((id: string) => {
    const today = getToday();
    setHabits(prev => {
      const habit = prev.find(h => h.id === id);
      if (!habit || habit.completedDates.includes(today)) return prev;

      const newDates = [...habit.completedDates, today];
      const newStreak = calculateStreak(newDates);
      // 7-day streak bonus: 2x on day 7, then resets
      const isStreakBonus = newStreak > 0 && newStreak % 7 === 0;
      const earned = isStreakBonus ? habit.creditReward * 2 : habit.creditReward;

      // Update credits
      const tx: Transaction = {
        id: uuid(),
        amount: earned,
        description: `${habit.emoji} ${habit.name}${isStreakBonus ? ' (7-day streak bonus!)' : ''}`,
        timestamp: new Date().toISOString(),
        type: 'habit',
      };
      setCredits(c => ({
        balance: c.balance + earned,
        totalEarned: c.totalEarned + earned,
        totalSpent: c.totalSpent,
        transactions: [tx, ...c.transactions].slice(0, 200), // keep last 200
      }));

      // Update stats
      setStats(s => ({
        ...s,
        totalHabitsCompleted: s.totalHabitsCompleted + 1,
        totalCreditsEarned: s.totalCreditsEarned + earned,
      }));

      return prev.map(h =>
        h.id === id
          ? { ...h, completedDates: newDates, currentStreak: newStreak }
          : h
      );
    });
  }, []);

  // ─── Character ───────────────────────────────────────
  const equipItem = useCallback((slot: CosmeticSlot, itemId: string | null) => {
    setCharacter(prev => ({
      ...prev,
      equipped: { ...prev.equipped, [slot]: itemId },
    }));
  }, []);

  // ─── Island ──────────────────────────────────────────
  const placeItem = useCallback((itemId: string, gridX: number, gridY: number) => {
    setIsland(prev => ({
      placedItems: [...prev.placedItems, { itemId, gridX, gridY }],
    }));
  }, []);

  const removeIslandItem = useCallback((gridX: number, gridY: number) => {
    setIsland(prev => ({
      placedItems: prev.placedItems.filter(
        item => !(item.gridX === gridX && item.gridY === gridY)
      ),
    }));
  }, []);

  // ─── Shop ────────────────────────────────────────────
  const purchaseItem = useCallback((itemId: string): boolean => {
    const item = SHOP_ITEMS.find(i => i.id === itemId);
    if (!item) return false;
    if (creditsRef.current.balance < item.price) return false;
    if (inventoryRef.current.ownedItems.includes(itemId)) return false;

    const tx: Transaction = {
      id: uuid(),
      amount: -item.price,
      description: `Purchased ${item.emoji} ${item.name}`,
      timestamp: new Date().toISOString(),
      type: 'purchase',
    };

    setCredits(c => ({
      balance: c.balance - item.price,
      totalEarned: c.totalEarned,
      totalSpent: c.totalSpent + item.price,
      transactions: [tx, ...c.transactions].slice(0, 200),
    }));

    setStats(s => ({ ...s, totalCreditsSpent: s.totalCreditsSpent + item.price }));
    setInventory(inv => ({ ownedItems: [...inv.ownedItems, itemId] }));

    return true;
  }, []);

  // ─── Ships ───────────────────────────────────────────
  const unlockShip = useCallback((shipId: string): boolean => {
    const price = SHIP_UNLOCK_PRICES[shipId];
    if (!price || creditsRef.current.balance < price) return false;

    const tx: Transaction = {
      id: uuid(),
      amount: -price,
      description: `Unlocked ship`,
      timestamp: new Date().toISOString(),
      type: 'purchase',
    };

    setCredits(c => ({
      balance: c.balance - price,
      totalEarned: c.totalEarned,
      totalSpent: c.totalSpent + price,
      transactions: [tx, ...c.transactions].slice(0, 200),
    }));

    setStats(s => ({ ...s, totalCreditsSpent: s.totalCreditsSpent + price }));
    setShips(prev => prev.map(s => s.id === shipId ? { ...s, unlocked: true } : s));

    return true;
  }, []);

  const sendExpedition = useCallback((shipId: string, optionId: string): boolean => {
    const option = EXPEDITION_OPTIONS.find(o => o.id === optionId);
    if (!option || creditsRef.current.balance < option.cost) return false;

    // Calculate reward ahead of time (stored in expedition)
    const rewardCredits = Math.floor(
      option.minReward + Math.random() * (option.maxReward - option.minReward)
    );
    const gotRareItem = Math.random() < option.rareItemChance;
    const rareItemId = gotRareItem
      ? option.rareItems[Math.floor(Math.random() * option.rareItems.length)]
      : undefined;

    const expedition: Expedition = {
      departedAt: new Date().toISOString(),
      durationMs: option.durationMs,
      cost: option.cost,
      reward: { credits: rewardCredits, itemId: rareItemId },
    };

    const tx: Transaction = {
      id: uuid(),
      amount: -option.cost,
      description: `Sent ship on ${option.name}`,
      timestamp: new Date().toISOString(),
      type: 'expedition',
    };

    setCredits(c => ({
      balance: c.balance - option.cost,
      totalEarned: c.totalEarned,
      totalSpent: c.totalSpent + option.cost,
      transactions: [tx, ...c.transactions].slice(0, 200),
    }));

    setStats(s => ({ ...s, totalCreditsSpent: s.totalCreditsSpent + option.cost }));
    setShips(prev => prev.map(s => s.id === shipId ? { ...s, expedition } : s));

    return true;
  }, []);

  const collectExpedition = useCallback((shipId: string): ExpeditionReward | null => {
    const ship = ships.find(s => s.id === shipId);
    if (!ship?.expedition) return null;

    const elapsed = Date.now() - new Date(ship.expedition.departedAt).getTime();
    if (elapsed < ship.expedition.durationMs) return null;

    const reward = ship.expedition.reward;

    const tx: Transaction = {
      id: uuid(),
      amount: reward.credits,
      description: `Ship returned with treasure!${reward.itemId ? ' Found a rare item!' : ''}`,
      timestamp: new Date().toISOString(),
      type: 'expedition',
    };

    setCredits(c => ({
      balance: c.balance + reward.credits,
      totalEarned: c.totalEarned + reward.credits,
      totalSpent: c.totalSpent,
      transactions: [tx, ...c.transactions].slice(0, 200),
    }));

    setStats(s => ({ ...s, totalCreditsEarned: s.totalCreditsEarned + reward.credits }));

    if (reward.itemId && !inventoryRef.current.ownedItems.includes(reward.itemId)) {
      setInventory(inv => ({ ownedItems: [...inv.ownedItems, reward.itemId!] }));
    }

    setShips(prev => prev.map(s => s.id === shipId ? { ...s, expedition: null } : s));

    return reward;
  }, [ships]);

  return (
    <GameContext.Provider
      value={{
        isLoaded,
        habits,
        addHabit,
        editHabit,
        deleteHabit,
        completeHabit,
        isHabitCompletedToday,
        credits,
        character,
        equipItem,
        island,
        placeItem,
        removeIslandItem,
        purchaseItem,
        inventory,
        ships,
        unlockShip,
        sendExpedition,
        collectExpedition,
        stats,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
