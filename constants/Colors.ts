/**
 * PharmaShop Color Palette - Health & Medical Themed
 * Clean, professional, and calming colors appropriate for pharmacy/healthcare
 */

// Primary health colors
export const primaryGreen = '#059669';  // Emerald green - health, wellness
export const primaryBlue = '#0891B2';   // Cyan blue - trust, medical
export const primaryTeal = '#14B8A6';   // Teal - balance, healing

// Accent colors
export const accent = {
  success: '#10B981',    // Green for success states
  warning: '#F59E0B',    // Amber for warnings
  error: '#EF4444',      // Red for errors
  info: '#06B6D4',       // Cyan for info
  prescription: '#8B5CF6', // Purple for prescription items
};

// Neutral colors
export const neutral = {
  white: '#FFFFFF',
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',
  black: '#000000',
};

// Light theme
export const lightTheme = {
  primary: primaryGreen,
  secondary: primaryBlue,
  tertiary: primaryTeal,
  background: '#F0FDF4',         // Soft green tint
  surface: '#FFFFFF',
  surfaceVariant: '#F9FAFB',
  card: '#FFFFFF',
  text: '#111827',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  border: '#E5E7EB',
  divider: '#F3F4F6',
  tint: primaryGreen,
  tabIconDefault: '#9CA3AF',
  tabIconSelected: primaryGreen,
  ...accent,
};

// Dark theme
export const darkTheme = {
  primary: '#34D399',           // Lighter green for dark mode
  secondary: '#22D3EE',          // Lighter cyan for dark mode
  tertiary: '#2DD4BF',           // Lighter teal for dark mode
  background: '#0F172A',         // Dark slate
  surface: '#1E293B',
  surfaceVariant: '#334155',
  card: '#1E293B',
  text: '#F9FAFB',
  textSecondary: '#D1D5DB',
  textMuted: '#9CA3AF',
  border: '#334155',
  divider: '#1E293B',
  tint: '#34D399',
  tabIconDefault: '#6B7280',
  tabIconSelected: '#34D399',
  ...accent,
};

// Category colors for product types
export const categoryColors = {
  prescription: '#8B5CF6',       // Purple
  otc: '#10B981',                // Green
  sundries: '#F59E0B',           // Amber
  baby: '#EC4899',               // Pink
  supplements: '#06B6D4',        // Cyan
  skincare: '#F97316',           // Orange
  firstAid: '#EF4444',           // Red
};

// Status colors
export const statusColors = {
  pending: '#F59E0B',
  approved: '#10B981',
  rejected: '#EF4444',
  processing: '#06B6D4',
  packed: '#8B5CF6',
  delivered: '#059669',
  cancelled: '#6B7280',
};

export default {
  light: lightTheme,
  dark: darkTheme,
};
