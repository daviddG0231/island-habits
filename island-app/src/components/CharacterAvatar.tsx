import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CharacterState } from '../types';
import { SHOP_ITEMS } from '../constants/shopItems';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';

interface Props {
  character: CharacterState;
  size?: number;
}

export function CharacterAvatar({ character, size = 120 }: Props) {
  const hatItem = character.equipped.hat ? SHOP_ITEMS.find(i => i.id === character.equipped.hat) : null;
  const outfitItem = character.equipped.outfit ? SHOP_ITEMS.find(i => i.id === character.equipped.outfit) : null;
  const accessoryItem = character.equipped.accessory ? SHOP_ITEMS.find(i => i.id === character.equipped.accessory) : null;

  const hairColors: Record<string, string> = {
    'hair-blonde': '#F4D03F',
    'hair-blue': '#5DADE2',
  };
  const hairColor = character.equipped.hairColor
    ? hairColors[character.equipped.hairColor] || '#8B4513'
    : '#8B4513';

  const headSize = size * 0.45;
  const bodySize = size * 0.35;
  const emojiSize = size * 0.22;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Hair */}
      <View
        style={[
          styles.hair,
          {
            width: headSize + 8,
            height: headSize * 0.5,
            backgroundColor: hairColor,
            top: size * 0.05,
            borderTopLeftRadius: headSize / 2,
            borderTopRightRadius: headSize / 2,
          },
        ]}
      />

      {/* Head */}
      <View
        style={[
          styles.head,
          {
            width: headSize,
            height: headSize,
            borderRadius: headSize / 2,
            backgroundColor: character.skinColor,
            top: size * 0.12,
          },
        ]}
      >
        {/* Eyes */}
        <View style={styles.eyes}>
          <View style={[styles.eye, { width: 6, height: 6 }]} />
          <View style={[styles.eye, { width: 6, height: 6 }]} />
        </View>
        {/* Mouth */}
        <View style={styles.mouth} />
      </View>

      {/* Hat */}
      {hatItem && (
        <View style={[styles.hat, { top: size * 0.01 }]}>
          <Text style={{ fontSize: emojiSize }}>{hatItem.emoji}</Text>
        </View>
      )}

      {/* Body */}
      <View
        style={[
          styles.body,
          {
            width: bodySize,
            height: bodySize,
            borderRadius: bodySize * 0.3,
            backgroundColor: outfitItem ? COLORS.ocean : COLORS.coral,
            bottom: size * 0.08,
          },
        ]}
      >
        {outfitItem && (
          <Text style={{ fontSize: emojiSize * 0.8 }}>{outfitItem.emoji}</Text>
        )}
      </View>

      {/* Accessory */}
      {accessoryItem && (
        <View style={[styles.accessory, { right: size * 0.02, bottom: size * 0.15 }]}>
          <Text style={{ fontSize: emojiSize * 0.85 }}>{accessoryItem.emoji}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  hair: {
    position: 'absolute',
    alignSelf: 'center',
  },
  head: {
    position: 'absolute',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  eyes: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 4,
  },
  eye: {
    backgroundColor: COLORS.text,
    borderRadius: 3,
  },
  mouth: {
    width: 10,
    height: 5,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
    backgroundColor: COLORS.coralDark,
  },
  hat: {
    position: 'absolute',
    alignSelf: 'center',
    zIndex: 10,
  },
  body: {
    position: 'absolute',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  accessory: {
    position: 'absolute',
    zIndex: 5,
  },
});
