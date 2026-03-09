import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useGame } from '../../src/stores/GameContext';
import { CreditsBadge } from '../../src/components/CreditsBadge';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../src/constants/theme';

function StatCard({ emoji, label, value }: { emoji: string; label: string; value: string | number }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function StatsScreen() {
  const { habits, stats, credits, isLoaded } = useGame();

  if (!isLoaded) return null;

  // Per-habit streaks
  const maxStreak = habits.reduce((max, h) => Math.max(max, h.currentStreak), 0);
  const totalStreaks = habits.reduce((sum, h) => sum + h.currentStreak, 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>📊 Stats</Text>
          <CreditsBadge />
        </View>

        {/* Overview stats */}
        <View style={styles.grid}>
          <StatCard emoji="✅" label="Habits Completed" value={stats.totalHabitsCompleted} />
          <StatCard emoji="🪙" label="Credits Earned" value={stats.totalCreditsEarned} />
          <StatCard emoji="💸" label="Credits Spent" value={stats.totalCreditsSpent} />
          <StatCard emoji="💰" label="Current Balance" value={credits.balance} />
          <StatCard emoji="🔥" label="Best Streak" value={`${maxStreak} days`} />
          <StatCard emoji="📋" label="Active Habits" value={habits.length} />
        </View>

        {/* Per-habit streaks */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Streaks</Text>
          {habits.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No habits to track yet.</Text>
            </View>
          ) : (
            habits.map(h => (
              <View key={h.id} style={styles.streakRow}>
                <View style={styles.streakLeft}>
                  <Text style={styles.streakEmoji}>{h.emoji}</Text>
                  <Text style={styles.streakName}>{h.name}</Text>
                </View>
                <View style={styles.streakRight}>
                  <Text style={styles.streakCount}>🔥 {h.currentStreak}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          {credits.transactions.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No transactions yet.</Text>
            </View>
          ) : (
            credits.transactions.slice(0, 20).map(tx => (
              <View key={tx.id} style={styles.txRow}>
                <Text style={styles.txDesc} numberOfLines={1}>{tx.description}</Text>
                <Text
                  style={[
                    styles.txAmount,
                    { color: tx.amount > 0 ? COLORS.palm : COLORS.coral },
                  ]}
                >
                  {tx.amount > 0 ? '+' : ''}{tx.amount} 🪙
                </Text>
              </View>
            ))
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  statCard: {
    width: '47%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  statEmoji: {
    fontSize: 28,
    marginBottom: SPACING.xs,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
    textAlign: 'center',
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
  },
  streakRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.xs,
    ...SHADOWS.small,
  },
  streakLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  streakEmoji: {
    fontSize: 20,
    marginRight: SPACING.sm,
  },
  streakName: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.text,
  },
  streakRight: {},
  streakCount: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.coral,
  },
  txRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.xs,
    ...SHADOWS.small,
  },
  txDesc: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
    marginRight: SPACING.sm,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '700',
  },
});
