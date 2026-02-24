/**
 * PharmaShop Theme Configuration
 * Typography, spacing, sizes, and other design tokens
 */

import { Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Typography
export const typography = {
    fontFamily: {
        regular: 'System',
        medium: 'System',
        bold: 'System',
        mono: 'SpaceMono',
    },
    fontSize: {
        xs: 10,
        sm: 12,
        base: 14,
        md: 16,
        lg: 18,
        xl: 20,
        '2xl': 24,
        '3xl': 30,
        '4xl': 36,
        '5xl': 48,
    },
    lineHeight: {
        tight: 1.1,
        normal: 1.4,
        relaxed: 1.6,
        loose: 2,
    },
    fontWeight: {
        regular: '400' as const,
        medium: '500' as const,
        semibold: '600' as const,
        bold: '700' as const,
    },
};

// Spacing scale (4px base)
export const spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    base: 16,
    lg: 20,
    xl: 24,
    '2xl': 32,
    '3xl': 40,
    '4xl': 48,
    '5xl': 64,
};

// Border radius
export const borderRadius = {
    none: 0,
    sm: 4,
    md: 8,
    base: 12,
    lg: 16,
    xl: 24,
    full: 9999,
};

// Shadows
export const shadows = {
    none: {
        shadowColor: 'transparent',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0,
        shadowRadius: 0,
        elevation: 0,
    },
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 5,
    },
    xl: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
};

// Component sizes
export const sizes = {
    icon: {
        xs: 16,
        sm: 20,
        md: 24,
        lg: 32,
        xl: 40,
    },
    button: {
        sm: 36,
        md: 44,
        lg: 52,
    },
    avatar: {
        sm: 32,
        md: 48,
        lg: 64,
        xl: 96,
    },
    input: {
        height: 48,
    },
    card: {
        minHeight: 100,
    },
    tabBar: {
        height: 64,
    },
    header: {
        height: 56,
    },
};

// Screen dimensions
export const screen = {
    width: screenWidth,
    height: screenHeight,
    isSmall: screenWidth < 375,
    isMedium: screenWidth >= 375 && screenWidth < 768,
    isLarge: screenWidth >= 768,
};

// Z-index values
export const zIndex = {
    base: 0,
    dropdown: 10,
    sticky: 20,
    modal: 30,
    overlay: 40,
    toast: 50,
};

// Animation durations
export const animation = {
    fast: 150,
    normal: 250,
    slow: 400,
};

export default {
    typography,
    spacing,
    borderRadius,
    shadows,
    sizes,
    screen,
    zIndex,
    animation,
};
