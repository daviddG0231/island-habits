import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ship } from '../types';
import { COLORS, RADIUS, SPACING, SHADOWS } from '../constants/theme';

interface Props {
  ship: Ship;
  onSendExpedition: () => void;
  onCollect: () => void;
  onUnlock: () => void;
  unlockPrice?: number;
}

function formatTime(ms: number): string {
  if (ms <= 0) return 'Ready!';
  const hours = Math.floor(ms / 3600000);
  const mins = Math.floor((ms % 3600000) / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  if (hours > 0) return `${hours}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export function ShipCard({ ship, onSendExpedition, onCollect, onUnlock, unlockPrice }: Props) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (!ship.expedition) {
      setRemaining(null);
      return;
    }

    const update = () => {
      const elapsed = Date.now() - new Date(ship.expedition!.departedAt).getTime();
      const left = ship.expedition!.durationMs - elapsed;
      setRemaining(Math.max(0, left));
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [ship.expedition]);

  const isReady = remaining !== null && remaining <= 0;
  const isOnExpedition = remaining !== null && remaining > 0;

  if (!ship.unlocked) {
    return (
      <View style={[styles.container, styles.locked]}>
        <Text style={styles.emoji}>{ship.emoji}</Text>
        <Text style={styles.name}>{ship.name}</Text>
        <Text style={styles.lockText}>🔒 Locked</Text>
        {unlockPrice && (
          <TouchableOpacity style={styles.unlockBtn} onPress={onUnlock}>
            <Text style={styles.unlockBtnText}>Unlock 🪙 {unlockPrice}</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>{ship.emoji}</Text>
      <Text style={styles.name}>{ship.name}</Text>

      {isOnExpedition && (
        <View style={styles.statusRow}>
          <Text style={styles.statusText}>⏳ {formatTime(remaining!)}</Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${((ship.expedition!.durationMs - remaining!) / ship.expedition!.durationMs) * 100}%`,
                },
              ]}
            />
          </View>
        </View>
      )}

      {isReady && (
        <TouchableOpacity style={styles.collectBtn} onPress={onCollect}>
          <Text style={styles.collectBtnText}>🎁 Collect Treasure!</Text>
        </TouchableOpacity>
      )}

      {!ship.expedition && (
        <TouchableOpacity style={styles.sendBtn} onPress={onSendExpedition}>
          <Text style={styles.sendBtnText}>⛵ Send on Expedition</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  locked: {
    opacity: 0.6,
  },
  emoji: {
    fontSize: 40,
    marginBottom: SPACING.xs,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  lockText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  statusRow: {
    width: '100%',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  statusText: {
    fontSize: 14,
    color: COLORS.ocean,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.ocean,
    borderRadius: 4,
  },
  sendBtn: {
    backgroundColor: COLORS.ocean,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    marginTop: SPACING.xs,
  },
  sendBtnText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 14,
  },
  collectBtn: {
    backgroundColor: COLORS.palm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    marginTop: SPACING.xs,
  },
  collectBtnText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 14,
  },
  unlockBtn: {
    backgroundColor: COLORS.credits,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    marginTop: SPACING.sm,
  },
  unlockBtnText: {
    color: COLORS.text,
    fontWeight: '600',
    fontSize: 14,
  },
});
