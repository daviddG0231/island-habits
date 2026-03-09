import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useGame } from '../../src/stores/GameContext';
import { CreditsBadge } from '../../src/components/CreditsBadge';
import { CharacterAvatar } from '../../src/components/CharacterAvatar';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../src/constants/theme';
import { SHOP_ITEMS } from '../../src/constants/shopItems';
import { CosmeticSlot } from '../../src/types';

const SLOT_LABELS: Record<CosmeticSlot, string> = {
  hat: '🎩 Hat',
  outfit: '👕 Outfit',
  accessory: '💎 Accessory',
  hairColor: '💇 Hair Color',
};

export default function CharacterScreen() {
  const { character, equipItem, inventory, isLoaded } = useGame();

  if (!isLoaded) return null;

  const ownedCosmetics = inventory.ownedItems
    .map(id => SHOP_ITEMS.find(i => i.id === id))
    .filter(i => i?.category === 'cosmetic');

  const getItemsForSlot = (slot: CosmeticSlot) =>
    ownedCosmetics.filter(i => i?.cosmeticSlot === slot);

  const handleSlotPress = (slot: CosmeticSlot) => {
    const items = getItemsForSlot(slot);
    if (items.length === 0) {
      Alert.alert('No items', 'Buy cosmetics from the shop first!');
      return;
    }

    const isEquipped = (id: string) => character.equipped[slot] === id;

    Alert.alert(
      SLOT_LABELS[slot],
      'Choose an item to equip:',
      [
        { text: '❌ Unequip', onPress: () => equipItem(slot, null) },
        ...items.map(item => ({
          text: `${item!.emoji} ${item!.name}${isEquipped(item!.id) ? ' (equipped)' : ''}`,
          onPress: () => equipItem(slot, item!.id),
        })),
        { text: 'Cancel', style: 'cancel' as const },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>👤 Character</Text>
          <CreditsBadge />
        </View>

        {/* Avatar Preview */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarBg}>
            <CharacterAvatar character={character} size={160} />
          </View>
        </View>

        {/* Equipment Slots */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Equipment</Text>
          {(Object.keys(SLOT_LABELS) as CosmeticSlot[]).map(slot => {
            const equippedId = character.equipped[slot];
            const equippedItem = equippedId ? SHOP_ITEMS.find(i => i.id === equippedId) : null;
            const availableCount = getItemsForSlot(slot).length;

            return (
              <TouchableOpacity
                key={slot}
                style={styles.slotCard}
                onPress={() => handleSlotPress(slot)}
                activeOpacity={0.7}
              >
                <View style={styles.slotLeft}>
                  <Text style={styles.slotLabel}>{SLOT_LABELS[slot]}</Text>
                  <Text style={styles.slotValue}>
                    {equippedItem
                      ? `${equippedItem.emoji} ${equippedItem.name}`
                      : 'None equipped'}
                  </Text>
                </View>
                <View style={styles.slotRight}>
                  <Text style={styles.slotCount}>{availableCount} owned</Text>
                  <Text style={styles.slotArrow}>›</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Owned Cosmetics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Collection</Text>
          {ownedCosmetics.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                No cosmetics yet. Visit the shop! 🏪
              </Text>
            </View>
          ) : (
            <View style={styles.collectionGrid}>
              {ownedCosmetics.map(item => (
                <View key={item!.id} style={styles.collectionItem}>
                  <Text style={styles.collectionEmoji}>{item!.emoji}</Text>
                  <Text style={styles.collectionName} numberOfLines={1}>
                    {item!.name}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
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
  avatarSection: {
    alignItems: 'center',
    marginVertical: SPACING.lg,
  },
  avatarBg: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: COLORS.sandLight,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.medium,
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
  slotCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...SHADOWS.small,
  },
  slotLeft: {
    flex: 1,
  },
  slotLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  slotValue: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  slotRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  slotCount: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  slotArrow: {
    fontSize: 20,
    color: COLORS.textLight,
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
  collectionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  collectionItem: {
    width: '30%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  collectionEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  collectionName: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
