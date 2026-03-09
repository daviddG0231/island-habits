export const COLORS = {
  // Primary palette
  ocean: '#4EADC5',
  oceanLight: '#A8DAE8',
  oceanDark: '#2E8BA5',
  
  // Sand / warm
  sand: '#F5E6D0',
  sandLight: '#FFF5E8',
  sandDark: '#D4B896',
  
  // Greens
  palm: '#6BBF7A',
  palmLight: '#A8E6B0',
  palmDark: '#4A9F5A',
  
  // Coral / accent
  coral: '#F08080',
  coralLight: '#FFB0B0',
  coralDark: '#D06060',
  
  // Neutrals
  white: '#FFFFFF',
  background: '#F0F7FA',
  card: '#FFFFFF',
  text: '#2C3E50',
  textSecondary: '#7F8C8D',
  textLight: '#BDC3C7',
  border: '#E8EEF0',
  
  // Functional
  success: '#6BBF7A',
  warning: '#F0C060',
  danger: '#F08080',
  credits: '#F0C060',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const FONTS = {
  regular: { fontSize: 16, color: COLORS.text },
  small: { fontSize: 14, color: COLORS.textSecondary },
  title: { fontSize: 24, fontWeight: '700' as const, color: COLORS.text },
  subtitle: { fontSize: 18, fontWeight: '600' as const, color: COLORS.text },
  caption: { fontSize: 12, color: COLORS.textSecondary },
};

export const SHADOWS = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
};
