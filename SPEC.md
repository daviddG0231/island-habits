# Island Habits — Gamified Habit Tracker

## Overview
A React Native (Expo) iOS app where users track daily habits, earn credits, and build/customize their tropical island + character.

## Tech Stack
- React Native + Expo SDK 52+
- TypeScript
- AsyncStorage for ALL persistence (single user, no backend, no auth)
- Expo Router for navigation
- React Native Reanimated for animations

## Core Features

### 1. Habits System
- Add/edit/delete habits with custom name, icon/emoji, timeframe (daily/weekly/custom), and credit reward (user sets amount)
- Daily checklist — tap to complete, animated checkmark
- 7-day streak = 2x credits on day 7, resets after
- NO penalty for missing habits
- Habits persist across app restarts via AsyncStorage

### 2. Credits System
- Single currency: credits (coins icon)
- Earned by completing habits
- Spent in shop on character cosmetics + island buildings
- Balance shown in header at all times
- All transactions logged and persisted

### 3. Character (Avatar)
- Simple customizable avatar displayed on island
- Unlockable cosmetics in shop: hats, outfits, accessories, hair colors
- Currently worn items saved to AsyncStorage
- Avatar renders on the island home screen

### 4. Island
- Tropical island view (flat/minimal 2D art style, SVG or styled components)
- Grid-based placement of buildings/decorations
- Buyable items from shop: house, dock, garden, lighthouse, market, palm trees, flowers, fountain, bridge, etc.
- Island state (placed items + positions) saved to AsyncStorage
- Island grows/expands as user places more items
- Clean minimal aesthetic — soft colors, rounded shapes

### 5. Ships & Expeditions
- Dock on island allows sending ships on timed expeditions
- User spends credits to send a ship
- Timer counts down (e.g., 1 hour, 4 hours, 8 hours)
- Ship returns with bonus credits or rare cosmetic items
- Uses real time — if app is closed and reopened, timer continues based on timestamp
- Multiple ships unlockable

### 6. Shop
- Two tabs: Character Cosmetics | Island Buildings
- Each item has name, preview image, price in credits
- Purchased items go to inventory
- Can equip cosmetics / place buildings from inventory

### 7. Stats Screen
- Current streak per habit
- Total credits earned all time
- Total habits completed all time
- Credits spent

## Navigation (Tab Bar)
1. 🏝️ Island (home — shows island + character + quick habit checklist)
2. 📋 Habits (full habits manager — add/edit/complete)
3. 🏪 Shop (buy cosmetics + buildings)
4. 👤 Character (avatar customization + equipped items)
5. 📊 Stats

## Persistence Rules
- ALL state saved to AsyncStorage immediately on change
- On app launch, load everything from AsyncStorage
- Use a single JSON structure or multiple keys:
  - @island_habits/habits
  - @island_habits/credits
  - @island_habits/character
  - @island_habits/island
  - @island_habits/ships
  - @island_habits/stats
  - @island_habits/inventory

## Design
- Minimal flat design
- Soft tropical color palette: ocean blue, sandy beige, palm green, coral pink
- Rounded corners, clean typography
- Smooth animations on interactions (habit complete, purchase, ship departure)
- No pixel art — clean modern minimal

## iOS Deployment
- Must work with Expo EAS Build for iOS
- Target: TestFlight distribution
- Bundle ID: com.davidgeorge.islandhabits (or similar)

## DO NOT INCLUDE
- No backend/API
- No authentication
- No social features
- No multiple islands
- No levels/ranks
