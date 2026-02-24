/**
 * PharmaShop - Product Card Component
 */

import React from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Product } from '@/types';
import { lightTheme, categoryColors } from '@/constants/Colors';
import { borderRadius, spacing, typography, shadows } from '@/constants/Theme';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
    product: Product;
    compact?: boolean;
    onPress?: () => void;
}

const { width: screenWidth } = Dimensions.get('window');
const cardWidth = (screenWidth - spacing.base * 3) / 2;

export function ProductCard({ product, compact = false, onPress }: ProductCardProps) {
    const { addToCart, isInCart } = useCart();

    const handlePress = () => {
        if (onPress) {
            onPress();
        } else {
            router.push(`/product/${product.id}`);
        }
    };

    const handleAddToCart = () => {
        if (!product.requiresPrescription) {
            addToCart(product, 1);
        } else {
            router.push(`/product/${product.id}`);
        }
    };

    const discountPercentage = product.discountPrice
        ? Math.round((1 - product.discountPrice / product.price) * 100)
        : 0;

    return (
        <TouchableOpacity
            style={[styles.container, compact && styles.compactContainer]}
            onPress={handlePress}
            activeOpacity={0.9}
        >
            {/* Prescription Badge */}
            {product.requiresPrescription && (
                <View style={styles.prescriptionBadge}>
                    <MaterialCommunityIcons name="prescription" size={12} color="#FFFFFF" />
                    <Text style={styles.prescriptionText}>Rx</Text>
                </View>
            )}

            {/* Discount Badge */}
            {discountPercentage > 0 && (
                <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>-{discountPercentage}%</Text>
                </View>
            )}

            {/* Product Image */}
            <View style={styles.imageContainer}>
                <Image
                    source={{ uri: product.images[0] }}
                    style={styles.image}
                    resizeMode="cover"
                />
            </View>

            {/* Product Info */}
            <View style={styles.infoContainer}>
                <Text style={styles.name} numberOfLines={2}>
                    {product.name}
                </Text>

                {product.dosage && (
                    <Text style={styles.dosage} numberOfLines={1}>
                        {product.dosage}
                    </Text>
                )}

                <View style={styles.priceRow}>
                    <View>
                        {product.discountPrice ? (
                            <View style={styles.priceContainer}>
                                <Text style={styles.discountedPrice}>
                                    ${product.discountPrice.toFixed(2)}
                                </Text>
                                <Text style={styles.originalPrice}>
                                    ${product.price.toFixed(2)}
                                </Text>
                            </View>
                        ) : (
                            <Text style={styles.price}>${product.price.toFixed(2)}</Text>
                        )}
                    </View>

                    {/* Add to Cart Button */}
                    {!product.requiresPrescription && (
                        <TouchableOpacity
                            style={[
                                styles.addButton,
                                isInCart(product.id) && styles.addButtonActive,
                            ]}
                            onPress={handleAddToCart}
                        >
                            <MaterialCommunityIcons
                                name={isInCart(product.id) ? 'check' : 'plus'}
                                size={18}
                                color="#FFFFFF"
                            />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Stock Status */}
                {!product.inStock && (
                    <View style={styles.outOfStock}>
                        <Text style={styles.outOfStockText}>Out of Stock</Text>
                    </View>
                )}

                {/* Rating */}
                {product.rating && (
                    <View style={styles.ratingContainer}>
                        <MaterialCommunityIcons name="star" size={14} color="#F59E0B" />
                        <Text style={styles.rating}>{product.rating.toFixed(1)}</Text>
                        <Text style={styles.reviewCount}>({product.reviewCount})</Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        width: cardWidth,
        backgroundColor: '#FFFFFF',
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        marginBottom: spacing.base,
        ...shadows.md,
    },
    compactContainer: {
        width: 160,
        marginRight: spacing.md,
    },
    prescriptionBadge: {
        position: 'absolute',
        top: spacing.sm,
        left: spacing.sm,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: categoryColors.prescription,
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: borderRadius.sm,
        zIndex: 10,
    },
    prescriptionText: {
        color: '#FFFFFF',
        fontSize: typography.fontSize.xs,
        fontWeight: typography.fontWeight.bold,
        marginLeft: 2,
    },
    discountBadge: {
        position: 'absolute',
        top: spacing.sm,
        right: spacing.sm,
        backgroundColor: lightTheme.error,
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: borderRadius.sm,
        zIndex: 10,
    },
    discountText: {
        color: '#FFFFFF',
        fontSize: typography.fontSize.xs,
        fontWeight: typography.fontWeight.bold,
    },
    imageContainer: {
        width: '100%',
        height: 120,
        backgroundColor: '#F9FAFB',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    infoContainer: {
        padding: spacing.md,
    },
    name: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.text,
        lineHeight: 18,
        height: 36,
    },
    dosage: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.textSecondary,
        marginTop: 2,
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: spacing.sm,
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    price: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.primary,
    },
    discountedPrice: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.error,
    },
    originalPrice: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.textMuted,
        textDecorationLine: 'line-through',
        marginLeft: spacing.xs,
    },
    addButton: {
        width: 32,
        height: 32,
        borderRadius: borderRadius.full,
        backgroundColor: lightTheme.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    addButtonActive: {
        backgroundColor: lightTheme.success,
    },
    outOfStock: {
        marginTop: spacing.xs,
    },
    outOfStockText: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.error,
        fontWeight: typography.fontWeight.medium,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: spacing.xs,
    },
    rating: {
        fontSize: typography.fontSize.xs,
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.text,
        marginLeft: 2,
    },
    reviewCount: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.textMuted,
        marginLeft: 2,
    },
});

export default ProductCard;
