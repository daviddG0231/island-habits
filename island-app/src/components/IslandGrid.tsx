import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { PlacedItem } from '../types';
import { SHOP_ITEMS } from '../constants/shopItems';
import { COLORS, RADIUS, SPACING, SHADOWS } from '../constants/theme';

const GRID_SIZE = 5;
const SCREEN_WIDTH = Dimensions.get('window').width;
const CELL_SIZE = (SCREEN_WIDTH - SPACING.lg * 2 - SPACING.xs * (GRID_SIZE - 1)) / GRID_SIZE;

interface Props {
  placedItems: PlacedItem[];
  onCellPress: (x: number, y: number, item?: PlacedItem) => void;
  mode: 'view' | 'place';
}

export function IslandGrid({ placedItems, onCellPress, mode }: Props) {
  const getItemAt = (x: number, y: number) =>
    placedItems.find(item => item.gridX === x && item.gridY === y);

  return (
    <View style={styles.grid}>
      {Array.from({ length: GRID_SIZE }).map((_, y) => (
        <View key={y} style={styles.row}>
          {Array.from({ length: GRID_SIZE }).map((_, x) => {
            const placed = getItemAt(x, y);
            const shopItem = placed ? SHOP_ITEMS.find(i => i.id === placed.itemId) : null;

            return (
              <TouchableOpacity
                key={`${x}-${y}`}
                style={[
                  styles.cell,
                  placed && styles.cellOccupied,
                  mode === 'place' && !placed && styles.cellPlaceable,
                ]}
                onPress={() => onCellPress(x, y, placed)}
                activeOpacity={0.7}
              >
                {shopItem ? (
                  <Text style={styles.cellEmoji}>{shopItem.emoji}</Text>
                ) : mode === 'place' ? (
                  <Text style={styles.cellPlus}>+</Text>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    padding: SPACING.sm,
    backgroundColor: COLORS.oceanLight + '40',
    borderRadius: RADIUS.lg,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.sand + '80',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.sandDark + '30',
  },
  cellOccupied: {
    backgroundColor: COLORS.palmLight + '60',
    borderColor: COLORS.palmDark + '40',
  },
  cellPlaceable: {
    backgroundColor: COLORS.white + '60',
    borderColor: COLORS.ocean + '40',
    borderStyle: 'dashed',
  },
  cellEmoji: {
    fontSize: CELL_SIZE * 0.5,
  },
  cellPlus: {
    fontSize: 20,
    color: COLORS.ocean + '80',
    fontWeight: '300',
  },
});
