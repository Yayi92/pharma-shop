/**
 * PharmaShop - Product Detail Screen
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    Dimensions,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';

import { lightTheme, categoryColors } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';
import { products } from '@/data/mockData';
import { Button } from '@/components/ui/Button';
import { useCart } from '@/context/CartContext';

const { width: screenWidth } = Dimensions.get('window');

export default function ProductDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { addToCart, isInCart, getItemQuantity, updateQuantity } = useCart();

    const product = products.find(p => p.id === id);
    const [quantity, setQuantity] = useState(1);

    if (!product) {
        return (
            <View style={styles.errorContainer}>
                <MaterialCommunityIcons name="alert-circle-outline" size={64} color={lightTheme.error} />
                <Text style={styles.errorText}>Product not found</Text>
                <Button title="Go Back" onPress={() => router.back()} variant="outline" />
            </View>
        );
    }

    const handleAddToCart = () => {
        if (product.requiresPrescription) {
            Alert.alert(
                'Prescription Required',
                'This medication requires a valid prescription. Would you like to upload one?',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Upload', onPress: () => router.push('/prescription/upload') },
                ]
            );
            return;
        }
        addToCart(product, quantity);
        Alert.alert('Added to Cart', `${product.name} added to your cart!`);
    };

    const currentQuantity = getItemQuantity(product.id);
    const inCart = isInCart(product.id);
    const discountPercentage = product.discountPrice
        ? Math.round((1 - product.discountPrice / product.price) * 100)
        : 0;

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Product Image */}
                <View style={styles.imageContainer}>
                    <Image
                        source={{ uri: product.images[0] }}
                        style={styles.image}
                        resizeMode="cover"
                    />
                    {product.requiresPrescription && (
                        <View style={styles.prescriptionBadge}>
                            <MaterialCommunityIcons name="prescription" size={16} color="#FFFFFF" />
                            <Text style={styles.prescriptionText}>Prescription Required</Text>
                        </View>
                    )}
                    {discountPercentage > 0 && (
                        <View style={styles.discountBadge}>
                            <Text style={styles.discountText}>-{discountPercentage}%</Text>
                        </View>
                    )}
                </View>

                {/* Product Info */}
                <View style={styles.content}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.categoryBadge}>
                            <Text style={styles.categoryText}>
                                {product.category.charAt(0).toUpperCase() + product.category.slice(1)}
                            </Text>
                        </View>
                        {product.rating && (
                            <View style={styles.ratingContainer}>
                                <MaterialCommunityIcons name="star" size={18} color="#F59E0B" />
                                <Text style={styles.rating}>{product.rating.toFixed(1)}</Text>
                                <Text style={styles.reviewCount}>({product.reviewCount} reviews)</Text>
                            </View>
                        )}
                    </View>

                    <Text style={styles.name}>{product.name}</Text>

                    {product.dosage && (
                        <Text style={styles.dosage}>{product.dosage}</Text>
                    )}

                    {product.manufacturer && (
                        <Text style={styles.manufacturer}>by {product.manufacturer}</Text>
                    )}

                    {/* Price */}
                    <View style={styles.priceContainer}>
                        {product.discountPrice ? (
                            <>
                                <Text style={styles.discountedPrice}>
                                    ${product.discountPrice.toFixed(2)}
                                </Text>
                                <Text style={styles.originalPrice}>
                                    ${product.price.toFixed(2)}
                                </Text>
                            </>
                        ) : (
                            <Text style={styles.price}>${product.price.toFixed(2)}</Text>
                        )}
                    </View>

                    {/* Stock Status */}
                    <View style={styles.stockContainer}>
                        <MaterialCommunityIcons
                            name={product.inStock ? 'check-circle' : 'close-circle'}
                            size={18}
                            color={product.inStock ? lightTheme.success : lightTheme.error}
                        />
                        <Text style={[
                            styles.stockText,
                            { color: product.inStock ? lightTheme.success : lightTheme.error }
                        ]}>
                            {product.inStock ? `In Stock (${product.stockQuantity} available)` : 'Out of Stock'}
                        </Text>
                    </View>

                    {/* Description */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Description</Text>
                        <Text style={styles.description}>{product.description}</Text>
                    </View>

                    {/* Directions */}
                    {product.directions && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Directions for Use</Text>
                            <Text style={styles.description}>{product.directions}</Text>
                        </View>
                    )}

                    {/* Active Ingredients */}
                    {product.activeIngredients && product.activeIngredients.length > 0 && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Active Ingredients</Text>
                            <View style={styles.tagContainer}>
                                {product.activeIngredients.map((ingredient, index) => (
                                    <View key={index} style={styles.tag}>
                                        <Text style={styles.tagText}>{ingredient}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Warnings */}
                    {product.warnings && product.warnings.length > 0 && (
                        <View style={[styles.section, styles.warningSection]}>
                            <View style={styles.warningHeader}>
                                <MaterialCommunityIcons name="alert" size={20} color="#F59E0B" />
                                <Text style={styles.warningTitle}>Warnings</Text>
                            </View>
                            {product.warnings.map((warning, index) => (
                                <Text key={index} style={styles.warningText}>• {warning}</Text>
                            ))}
                        </View>
                    )}

                    {/* Quantity Selector */}
                    {product.inStock && !product.requiresPrescription && (
                        <View style={styles.quantitySection}>
                            <Text style={styles.sectionTitle}>Quantity</Text>
                            <View style={styles.quantityContainer}>
                                <TouchableOpacity
                                    style={styles.quantityButton}
                                    onPress={() => setQuantity(Math.max(1, quantity - 1))}
                                >
                                    <MaterialCommunityIcons name="minus" size={24} color={lightTheme.primary} />
                                </TouchableOpacity>
                                <Text style={styles.quantityText}>{quantity}</Text>
                                <TouchableOpacity
                                    style={styles.quantityButton}
                                    onPress={() => setQuantity(quantity + 1)}
                                >
                                    <MaterialCommunityIcons name="plus" size={24} color={lightTheme.primary} />
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Bottom Action Bar */}
            <View style={styles.actionBar}>
                <TouchableOpacity style={styles.wishlistButton}>
                    <MaterialCommunityIcons name="heart-outline" size={24} color={lightTheme.primary} />
                </TouchableOpacity>
                <Button
                    title={inCart ? `In Cart (${currentQuantity})` : 'Add to Cart'}
                    onPress={inCart ? () => router.push('/(tabs)/cart') : handleAddToCart}
                    disabled={!product.inStock}
                    style={styles.addToCartButton}
                    icon={
                        <MaterialCommunityIcons
                            name={inCart ? 'cart-check' : 'cart-plus'}
                            size={20}
                            color="#FFFFFF"
                        />
                    }
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: lightTheme.background,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
    },
    errorText: {
        fontSize: typography.fontSize.lg,
        color: lightTheme.text,
        marginVertical: spacing.md,
    },
    imageContainer: {
        width: screenWidth,
        height: screenWidth * 0.8,
        backgroundColor: lightTheme.surfaceVariant,
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    prescriptionBadge: {
        position: 'absolute',
        top: spacing.md,
        left: spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: categoryColors.prescription,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
    },
    prescriptionText: {
        color: '#FFFFFF',
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
        marginLeft: spacing.xs,
    },
    discountBadge: {
        position: 'absolute',
        top: spacing.md,
        right: spacing.md,
        backgroundColor: lightTheme.error,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
    },
    discountText: {
        color: '#FFFFFF',
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.bold,
    },
    content: {
        padding: spacing.lg,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    categoryBadge: {
        backgroundColor: `${lightTheme.primary}15`,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.full,
    },
    categoryText: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.primary,
        fontWeight: typography.fontWeight.semibold,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rating: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
        marginLeft: spacing.xs,
    },
    reviewCount: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
        marginLeft: spacing.xs,
    },
    name: {
        fontSize: typography.fontSize.xl,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
        lineHeight: 28,
    },
    dosage: {
        fontSize: typography.fontSize.base,
        color: lightTheme.textSecondary,
        marginTop: spacing.xs,
    },
    manufacturer: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textMuted,
        marginTop: spacing.xs,
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: spacing.lg,
    },
    price: {
        fontSize: typography.fontSize['2xl'],
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.primary,
    },
    discountedPrice: {
        fontSize: typography.fontSize['2xl'],
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.error,
    },
    originalPrice: {
        fontSize: typography.fontSize.md,
        color: lightTheme.textMuted,
        textDecorationLine: 'line-through',
        marginLeft: spacing.md,
    },
    stockContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: spacing.md,
    },
    stockText: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.medium,
        marginLeft: spacing.xs,
    },
    section: {
        marginTop: spacing.xl,
    },
    sectionTitle: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
        marginBottom: spacing.sm,
    },
    description: {
        fontSize: typography.fontSize.base,
        color: lightTheme.textSecondary,
        lineHeight: 22,
    },
    tagContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    tag: {
        backgroundColor: lightTheme.surfaceVariant,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        marginRight: spacing.sm,
        marginBottom: spacing.sm,
    },
    tagText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.text,
    },
    warningSection: {
        backgroundColor: '#FEF3C7',
        padding: spacing.md,
        borderRadius: borderRadius.lg,
    },
    warningHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    warningTitle: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: '#92400E',
        marginLeft: spacing.sm,
    },
    warningText: {
        fontSize: typography.fontSize.sm,
        color: '#92400E',
        lineHeight: 20,
        marginTop: spacing.xs,
    },
    quantitySection: {
        marginTop: spacing.xl,
    },
    quantityContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: lightTheme.surfaceVariant,
        borderRadius: borderRadius.lg,
        alignSelf: 'flex-start',
        padding: spacing.xs,
    },
    quantityButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.md,
    },
    quantityText: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
        minWidth: 48,
        textAlign: 'center',
    },
    actionBar: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.base,
        backgroundColor: lightTheme.surface,
        borderTopWidth: 1,
        borderTopColor: lightTheme.border,
        ...shadows.lg,
    },
    wishlistButton: {
        width: 52,
        height: 52,
        borderRadius: borderRadius.lg,
        backgroundColor: `${lightTheme.primary}15`,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.md,
    },
    addToCartButton: {
        flex: 1,
    },
});
