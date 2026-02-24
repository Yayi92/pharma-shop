/**
 * PharmaShop - Category Card Component
 */

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Category } from '@/types';
import { lightTheme } from '@/constants/Colors';
import { borderRadius, spacing, typography, shadows } from '@/constants/Theme';

interface CategoryCardProps {
    category: Category;
    size?: 'sm' | 'md' | 'lg';
    onPress?: () => void;
}

const { width: screenWidth } = Dimensions.get('window');

export function CategoryCard({ category, size = 'md', onPress }: CategoryCardProps) {
    const handlePress = () => {
        if (onPress) {
            onPress();
        } else {
            router.push(`/catalog?category=${category.slug}`);
        }
    };

    const getCardSize = () => {
        switch (size) {
            case 'sm':
                return { width: 80, height: 90 };
            case 'lg':
                return { width: (screenWidth - spacing.base * 3) / 2, height: 140 };
            default:
                return { width: 100, height: 110 };
        }
    };

    const cardSize = getCardSize();

    return (
        <TouchableOpacity
            style={[styles.container, cardSize]}
            onPress={handlePress}
            activeOpacity={0.8}
        >
            <View
                style={[
                    styles.iconContainer,
                    { backgroundColor: `${category.color}15` },
                ]}
            >
                <MaterialCommunityIcons
                    name={category.icon as any}
                    size={size === 'lg' ? 36 : size === 'sm' ? 24 : 28}
                    color={category.color}
                />
            </View>

            <Text
                style={[
                    styles.name,
                    size === 'sm' && styles.nameSmall,
                    size === 'lg' && styles.nameLarge,
                ]}
                numberOfLines={2}
            >
                {category.name}
            </Text>

            {size === 'lg' && category.productCount && (
                <Text style={styles.productCount}>
                    {category.productCount} products
                </Text>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#FFFFFF',
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.md,
        marginBottom: spacing.md,
        ...shadows.sm,
    },
    iconContainer: {
        width: 52,
        height: 52,
        borderRadius: borderRadius.base,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    name: {
        fontSize: typography.fontSize.xs,
        fontWeight: typography.fontWeight.medium,
        color: lightTheme.text,
        textAlign: 'center',
        lineHeight: 14,
    },
    nameSmall: {
        fontSize: 10,
    },
    nameLarge: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
    },
    productCount: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.textSecondary,
        marginTop: 2,
    },
});

export default CategoryCard;
