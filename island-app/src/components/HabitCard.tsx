import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withSequence } from 'react-native-reanimated';
import { Habit } from '../types';
import { COLORS, RADIUS, SPACING, SHADOWS } from '../constants/theme';

interface Props {
  habit: Habit;
  isCompleted: boolean;
  onComplete: () => void;
  onPress?: () => void;
}

export function HabitCard({ habit, isCompleted, onComplete, onPress }: Props) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleComplete = () => {
    if (isCompleted) return;
    scale.value = withSequence(
      withSpring(1.15, { damping: 4 }),
      withSpring(1, { damping: 8 })
    );
    onComplete();
  };

  return (
    <Animated.View style={[styles.container, animatedStyle, isCompleted && styles.completed]}>
      <TouchableOpacity
        style={styles.inner}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={styles.left}>
          <Text style={styles.emoji}>{habit.emoji}</Text>
          <View style={styles.info}>
            <Text style={styles.name}>{habit.name}</Text>
            <Text style={styles.meta}>
              🪙 {habit.creditReward} · 🔥 {habit.currentStreak} day streak
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.checkBtn, isCompleted && styles.checkBtnDone]}
          onPress={handleComplete}
          disabled={isCompleted}
        >
          <Text style={styles.checkText}>{isCompleted ? '✓' : ''}</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
    ...SHADOWS.small,
  },
  completed: {
    opacity: 0.7,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  emoji: {
    fontSize: 28,
    marginRight: SPACING.md,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  meta: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  checkBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2.5,
    borderColor: COLORS.oceanLight,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  checkBtnDone: {
    backgroundColor: COLORS.palm,
    borderColor: COLORS.palm,
  },
  checkText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
  },
});
