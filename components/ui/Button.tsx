/**
 * PharmaShop - Reusable Button Component
 */

import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator,
    ViewStyle,
    TextStyle,
} from 'react-native';
import { lightTheme } from '@/constants/Colors';
import { borderRadius, spacing, typography, sizes } from '@/constants/Theme';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    loading?: boolean;
    fullWidth?: boolean;
    icon?: React.ReactNode;
    style?: ViewStyle;
    textStyle?: TextStyle;
}

export function Button({
    title,
    onPress,
    variant = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    fullWidth = false,
    icon,
    style,
    textStyle,
}: ButtonProps) {
    const getButtonStyles = (): ViewStyle => {
        const baseStyle: ViewStyle = {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: borderRadius.base,
            paddingHorizontal: spacing.lg,
            height: sizes.button[size],
            ...(fullWidth && { width: '100%' }),
        };

        switch (variant) {
            case 'primary':
                return {
                    ...baseStyle,
                    backgroundColor: disabled ? '#9CA3AF' : lightTheme.primary,
                };
            case 'secondary':
                return {
                    ...baseStyle,
                    backgroundColor: disabled ? '#E5E7EB' : lightTheme.secondary,
                };
            case 'outline':
                return {
                    ...baseStyle,
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderColor: disabled ? '#9CA3AF' : lightTheme.primary,
                };
            case 'ghost':
                return {
                    ...baseStyle,
                    backgroundColor: 'transparent',
                };
            case 'danger':
                return {
                    ...baseStyle,
                    backgroundColor: disabled ? '#FCA5A5' : lightTheme.error,
                };
            default:
                return baseStyle;
        }
    };

    const getTextStyles = (): TextStyle => {
        const baseText: TextStyle = {
            fontWeight: typography.fontWeight.semibold,
            fontSize: size === 'sm' ? typography.fontSize.sm : size === 'lg' ? typography.fontSize.md : typography.fontSize.base,
        };

        switch (variant) {
            case 'primary':
            case 'secondary':
            case 'danger':
                return { ...baseText, color: '#FFFFFF' };
            case 'outline':
                return { ...baseText, color: disabled ? '#9CA3AF' : lightTheme.primary };
            case 'ghost':
                return { ...baseText, color: disabled ? '#9CA3AF' : lightTheme.primary };
            default:
                return baseText;
        }
    };

    return (
        <TouchableOpacity
            style={[getButtonStyles(), style]}
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.8}
        >
            {loading ? (
                <ActivityIndicator
                    size="small"
                    color={variant === 'outline' || variant === 'ghost' ? lightTheme.primary : '#FFFFFF'}
                />
            ) : (
                <>
                    {icon && <>{icon}</>}
                    <Text style={[getTextStyles(), icon ? { marginLeft: spacing.sm } : undefined, textStyle]}>
                        {title}
                    </Text>
                </>
            )}
        </TouchableOpacity>
    );
}

export default Button;
