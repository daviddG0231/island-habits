import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useGame } from '../stores/GameContext';
import { COLORS, RADIUS, SPACING, SHADOWS } from '../constants/theme';

export function CreditsBadge() {
  const { credits } = useGame();

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🪙</Text>
      <Text style={styles.amount}>{credits.balance}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.sandLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.full,
    ...SHADOWS.small,
  },
  icon: {
    fontSize: 18,
    marginRight: SPACING.xs,
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
});
