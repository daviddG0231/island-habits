import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Modal,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useGame } from '../../src/stores/GameContext';
import { CreditsBadge } from '../../src/components/CreditsBadge';
import { HabitCard } from '../../src/components/HabitCard';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../src/constants/theme';
import { Habit, HabitFrequency } from '../../src/types';

const EMOJI_OPTIONS = ['💪', '📚', '🏃', '💧', '🧘', '🎨', '✍️', '🌿', '🎵', '🧹', '💤', '🍎'];

export default function HabitsScreen() {
  const { habits, addHabit, editHabit, deleteHabit, completeHabit, isHabitCompletedToday, isLoaded } = useGame();

  const [showModal, setShowModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('💪');
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [reward, setReward] = useState('10');

  const openAdd = () => {
    setEditingHabit(null);
    setName('');
    setEmoji('💪');
    setFrequency('daily');
    setReward('10');
    setShowModal(true);
  };

  const openEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setName(habit.name);
    setEmoji(habit.emoji);
    setFrequency(habit.frequency);
    setReward(habit.creditReward.toString());
    setShowModal(true);
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Please enter a habit name');
      return;
    }
    const creditReward = parseInt(reward) || 10;

    if (editingHabit) {
      editHabit(editingHabit.id, { name: name.trim(), emoji, frequency, creditReward });
    } else {
      addHabit(name.trim(), emoji, frequency, creditReward);
    }
    setShowModal(false);
  };

  const handleDelete = (habit: Habit) => {
    Alert.alert('Delete Habit', `Delete "${habit.name}"?`, [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteHabit(habit.id) },
    ]);
  };

  if (!isLoaded) return null;

  const completedToday = habits.filter(h => isHabitCompletedToday(h.id)).length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>📋 Habits</Text>
          <CreditsBadge />
        </View>

        {/* Progress */}
        <View style={styles.progressCard}>
          <Text style={styles.progressText}>
            Today: {completedToday}/{habits.length} completed
          </Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: habits.length > 0 ? `${(completedToday / habits.length) * 100}%` : '0%' },
              ]}
            />
          </View>
        </View>

        {/* Habits list */}
        <View style={styles.section}>
          {habits.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyEmoji}>📋</Text>
              <Text style={styles.emptyTitle}>No habits yet</Text>
              <Text style={styles.emptyText}>
                Add your first habit to start earning credits!
              </Text>
            </View>
          ) : (
            habits.map(h => (
              <HabitCard
                key={h.id}
                habit={h}
                isCompleted={isHabitCompletedToday(h.id)}
                onComplete={() => completeHabit(h.id)}
                onPress={() =>
                  Alert.alert(h.emoji + ' ' + h.name, `Streak: ${h.currentStreak} days\nReward: 🪙 ${h.creditReward}`, [
                    { text: 'Edit', onPress: () => openEdit(h) },
                    { text: 'Delete', style: 'destructive', onPress: () => handleDelete(h) },
                    { text: 'Close' },
                  ])
                }
              />
            ))
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={openAdd}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Add/Edit Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingHabit ? 'Edit Habit' : 'New Habit'}
            </Text>

            {/* Name */}
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g., Morning workout"
              placeholderTextColor={COLORS.textLight}
            />

            {/* Emoji */}
            <Text style={styles.label}>Icon</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.emojiRow}>
              {EMOJI_OPTIONS.map(e => (
                <TouchableOpacity
                  key={e}
                  style={[styles.emojiBtn, emoji === e && styles.emojiBtnSelected]}
                  onPress={() => setEmoji(e)}
                >
                  <Text style={styles.emojiBtnText}>{e}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Frequency */}
            <Text style={styles.label}>Frequency</Text>
            <View style={styles.freqRow}>
              {(['daily', 'weekly', 'custom'] as HabitFrequency[]).map(f => (
                <TouchableOpacity
                  key={f}
                  style={[styles.freqBtn, frequency === f && styles.freqBtnSelected]}
                  onPress={() => setFrequency(f)}
                >
                  <Text style={[styles.freqBtnText, frequency === f && styles.freqBtnTextSelected]}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Credit reward */}
            <Text style={styles.label}>Credit Reward 🪙</Text>
            <TextInput
              style={styles.input}
              value={reward}
              onChangeText={setReward}
              keyboardType="numeric"
              placeholder="10"
              placeholderTextColor={COLORS.textLight}
            />

            {/* Buttons */}
            <View style={styles.btnRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>
                  {editingHabit ? 'Save' : 'Add Habit'}
                </Text>
              </TouchableOpacity>
            </View>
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
  progressCard: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.small,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  progressBar: {
    height: 10,
    backgroundColor: COLORS.border,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.palm,
    borderRadius: 5,
  },
  section: {
    paddingHorizontal: SPACING.lg,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.xl,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: SPACING.sm,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: SPACING.lg,
    bottom: SPACING.lg + 10,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.ocean,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.medium,
  },
  fabText: {
    fontSize: 28,
    color: COLORS.white,
    fontWeight: '300',
    marginTop: -2,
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
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    marginTop: SPACING.md,
  },
  input: {
    backgroundColor: COLORS.sandLight,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    fontSize: 16,
    color: COLORS.text,
  },
  emojiRow: {
    flexDirection: 'row',
    marginBottom: SPACING.xs,
  },
  emojiBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.sandLight,
    marginRight: SPACING.sm,
  },
  emojiBtnSelected: {
    backgroundColor: COLORS.oceanLight,
    borderWidth: 2,
    borderColor: COLORS.ocean,
  },
  emojiBtnText: {
    fontSize: 22,
  },
  freqRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  freqBtn: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.sandLight,
    alignItems: 'center',
  },
  freqBtnSelected: {
    backgroundColor: COLORS.ocean,
  },
  freqBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  freqBtnTextSelected: {
    color: COLORS.white,
  },
  btnRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.sandLight,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.ocean,
    alignItems: 'center',
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
});
