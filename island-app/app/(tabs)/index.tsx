import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Alert,
  Modal,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useGame } from '../../src/stores/GameContext';
import { CreditsBadge } from '../../src/components/CreditsBadge';
import { CharacterAvatar } from '../../src/components/CharacterAvatar';
import { IslandGrid } from '../../src/components/IslandGrid';
import { HabitCard } from '../../src/components/HabitCard';
import { ShipCard } from '../../src/components/ShipCard';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../src/constants/theme';
import { SHOP_ITEMS } from '../../src/constants/shopItems';
import { EXPEDITION_OPTIONS } from '../../src/constants/ships';
import { SHIP_UNLOCK_PRICES } from '../../src/constants/ships';

export default function IslandScreen() {
  const {
    habits,
    completeHabit,
    isHabitCompletedToday,
    character,
    island,
    placeItem,
    removeIslandItem,
    inventory,
    ships,
    sendExpedition,
    collectExpedition,
    unlockShip,
    isLoaded,
  } = useGame();

  const [placingMode, setPlacingMode] = useState(false);
  const [expeditionModal, setExpeditionModal] = useState<string | null>(null); // ship ID

  if (!isLoaded) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>🏝️ Loading your island...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Get buildings user owns but hasn't placed
  const ownedBuildings = inventory.ownedItems
    .map(id => SHOP_ITEMS.find(i => i.id === id))
    .filter(i => i?.category === 'building');
  const placedIds = island.placedItems.map(p => p.itemId);
  const unplacedBuildings = ownedBuildings.filter(i => i && !placedIds.includes(i.id));

  const handleCellPress = (x: number, y: number, existing?: any) => {
    if (existing) {
      Alert.alert('Remove?', 'Remove this item from the island?', [
        { text: 'Cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => removeIslandItem(x, y) },
      ]);
      return;
    }

    if (!placingMode) return;

    if (unplacedBuildings.length === 0) {
      Alert.alert('No items', 'Buy buildings from the shop first!');
      return;
    }

    // Show picker
    Alert.alert(
      'Place Item',
      'Choose a building to place:',
      [
        ...unplacedBuildings.slice(0, 5).map(item => ({
          text: `${item!.emoji} ${item!.name}`,
          onPress: () => placeItem(item!.id, x, y),
        })),
        { text: 'Cancel', style: 'cancel' as const },
      ]
    );
  };

  const handleSendExpedition = (shipId: string, optionId: string) => {
    const success = sendExpedition(shipId, optionId);
    if (!success) {
      Alert.alert('Not enough credits', "You don't have enough credits for this expedition.");
    }
    setExpeditionModal(null);
  };

  const handleCollect = (shipId: string) => {
    const reward = collectExpedition(shipId);
    if (reward) {
      const itemName = reward.itemId
        ? SHOP_ITEMS.find(i => i.id === reward.itemId)?.name
        : null;
      Alert.alert(
        '🎁 Treasure!',
        `Your ship returned with 🪙 ${reward.credits} credits!${
          itemName ? `\n\nRare find: ${itemName}!` : ''
        }`
      );
    }
  };

  const todayHabits = habits.slice(0, 5); // Show first 5 on home

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>🏝️ My Island</Text>
          <CreditsBadge />
        </View>

        {/* Character + Island */}
        <View style={styles.islandSection}>
          <View style={styles.avatarRow}>
            <CharacterAvatar character={character} size={80} />
          </View>
          <IslandGrid
            placedItems={island.placedItems}
            onCellPress={handleCellPress}
            mode={placingMode ? 'place' : 'view'}
          />
          <TouchableOpacity
            style={[styles.placeBtn, placingMode && styles.placeBtnActive]}
            onPress={() => setPlacingMode(!placingMode)}
          >
            <Text style={[styles.placeBtnText, placingMode && styles.placeBtnTextActive]}>
              {placingMode ? '✓ Done Placing' : '🏗️ Place Buildings'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Quick Habits */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Habits</Text>
          {todayHabits.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No habits yet. Add some in the Habits tab! 📋</Text>
            </View>
          ) : (
            todayHabits.map(h => (
              <HabitCard
                key={h.id}
                habit={h}
                isCompleted={isHabitCompletedToday(h.id)}
                onComplete={() => completeHabit(h.id)}
              />
            ))
          )}
        </View>

        {/* Ships */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⛵ Ships & Expeditions</Text>
          {ships.map(ship => (
            <ShipCard
              key={ship.id}
              ship={ship}
              onSendExpedition={() => setExpeditionModal(ship.id)}
              onCollect={() => handleCollect(ship.id)}
              onUnlock={() => {
                const success = unlockShip(ship.id);
                if (!success) Alert.alert('Not enough credits!');
              }}
              unlockPrice={SHIP_UNLOCK_PRICES[ship.id]}
            />
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Expedition Modal */}
      <Modal visible={!!expeditionModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choose Expedition</Text>
            {EXPEDITION_OPTIONS.map(opt => (
              <TouchableOpacity
                key={opt.id}
                style={styles.expeditionOption}
                onPress={() => handleSendExpedition(expeditionModal!, opt.id)}
              >
                <View>
                  <Text style={styles.expName}>{opt.name}</Text>
                  <Text style={styles.expMeta}>
                    ⏱️ {opt.durationMs / 3600000}h · 🪙 {opt.cost} cost · 💰 {opt.minReward}-{opt.maxReward} reward
                  </Text>
                  {opt.rareItemChance > 0 && (
                    <Text style={styles.expRare}>
                      ✨ {Math.round(opt.rareItemChance * 100)}% rare item chance
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => setExpeditionModal(null)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: COLORS.textSecondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
  },
  islandSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  avatarRow: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  placeBtn: {
    alignSelf: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    marginTop: SPACING.md,
    ...SHADOWS.small,
  },
  placeBtnActive: {
    backgroundColor: COLORS.palm,
  },
  placeBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  placeBtnTextActive: {
    color: COLORS.white,
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  emptyText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  expeditionOption: {
    backgroundColor: COLORS.sandLight,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
  },
  expName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  expMeta: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  expRare: {
    fontSize: 12,
    color: COLORS.ocean,
    marginTop: 2,
  },
  modalCancel: {
    alignSelf: 'center',
    paddingVertical: SPACING.md,
    marginTop: SPACING.sm,
  },
  modalCancelText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
});
