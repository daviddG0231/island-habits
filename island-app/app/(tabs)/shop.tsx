import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withSequence } from 'react-native-reanimated';
import { useGame } from '../../src/stores/GameContext';
import { CreditsBadge } from '../../src/components/CreditsBadge';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../src/constants/theme';
import { SHOP_ITEMS } from '../../src/constants/shopItems';
import { ShopCategory } from '../../src/types';

export default function ShopScreen() {
  const { purchaseItem, inventory, credits, isLoaded } = useGame();
  const [activeTab, setActiveTab] = useState<ShopCategory>('cosmetic');

  if (!isLoaded) return null;

  const filteredItems = SHOP_ITEMS.filter(i => i.category === activeTab);

  const handlePurchase = (itemId: string) => {
    const item = SHOP_ITEMS.find(i => i.id === itemId);
    if (!item) return;

    if (inventory.ownedItems.includes(itemId)) {
      Alert.alert('Already Owned', 'You already have this item!');
      return;
    }

    if (credits.balance < item.price) {
      Alert.alert('Not Enough Credits', `You need 🪙 ${item.price - credits.balance} more credits.`);
      return;
    }

    Alert.alert(
      `Buy ${item.emoji} ${item.name}?`,
      `Cost: 🪙 ${item.price}\n\n${item.description}`,
      [
        { text: 'Cancel' },
        {
          text: 'Buy',
          onPress: () => {
            const success = purchaseItem(itemId);
            if (success) {
              Alert.alert('Purchased!', `${item.emoji} ${item.name} is now yours!`);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>🏪 Shop</Text>
          <CreditsBadge />
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'cosmetic' && styles.tabActive]}
            onPress={() => setActiveTab('cosmetic')}
          >
            <Text style={[styles.tabText, activeTab === 'cosmetic' && styles.tabTextActive]}>
              👤 Cosmetics
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'building' && styles.tabActive]}
            onPress={() => setActiveTab('building')}
          >
            <Text style={[styles.tabText, activeTab === 'building' && styles.tabTextActive]}>
              🏠 Buildings
            </Text>
          </TouchableOpacity>
        </View>

        {/* Items Grid */}
        <View style={styles.grid}>
          {filteredItems.map(item => {
            const owned = inventory.ownedItems.includes(item.id);
            const canAfford = credits.balance >= item.price;

            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.itemCard,
                  owned && styles.itemCardOwned,
                  !canAfford && !owned && styles.itemCardUnaffordable,
                ]}
                onPress={() => handlePurchase(item.id)}
                disabled={owned}
                activeOpacity={0.7}
              >
                <Text style={styles.itemEmoji}>{item.emoji}</Text>
                <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                {owned ? (
                  <View style={styles.ownedBadge}>
                    <Text style={styles.ownedText}>Owned ✓</Text>
                  </View>
                ) : (
                  <Text style={[styles.itemPrice, !canAfford && styles.itemPriceRed]}>
                    🪙 {item.price}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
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
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  tabActive: {
    backgroundColor: COLORS.ocean,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  itemCard: {
    width: '47%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  itemCardOwned: {
    backgroundColor: COLORS.palmLight + '40',
    borderWidth: 1.5,
    borderColor: COLORS.palm + '60',
  },
  itemCardUnaffordable: {
    opacity: 0.6,
  },
  itemEmoji: {
    fontSize: 40,
    marginBottom: SPACING.sm,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.credits,
  },
  itemPriceRed: {
    color: COLORS.danger,
  },
  ownedBadge: {
    backgroundColor: COLORS.palm + '20',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  ownedText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.palmDark,
  },
});
