/**
 * PharmaShop - Shopping Cart Screen
 */

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { CartItem } from '@/types';

export default function CartScreen() {
    const { cart, itemCount, updateQuantity, removeFromCart, clearCart } = useCart();
    const { isAuthenticated } = useAuth();

    const handleCheckout = () => {
        if (!isAuthenticated) {
            Alert.alert(
                'Login Required',
                'Please login to proceed with checkout',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Login', onPress: () => router.push('/(auth)/login') },
                ]
            );
            return;
        }

        // Check for prescription items without verified prescription
        const prescriptionItems = cart.items.filter(item => item.product.requiresPrescription);
        if (prescriptionItems.length > 0) {
            Alert.alert(
                'Prescription Required',
                'Some items in your cart require a valid prescription. Please upload your prescription before checkout.',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Upload', onPress: () => router.push('/prescription/upload') },
                ]
            );
            return;
        }

        router.push('/checkout');
    };

    const handleRemoveItem = (productId: string, productName: string) => {
        Alert.alert(
            'Remove Item',
            `Remove ${productName} from cart?`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Remove', style: 'destructive', onPress: () => removeFromCart(productId) },
            ]
        );
    };

    const renderCartItem = (item: CartItem) => {
        const price = item.product.discountPrice || item.product.price;
        const itemTotal = price * item.quantity;

        return (
            <View key={item.product.id} style={styles.cartItem}>
                <Image
                    source={{ uri: item.product.images[0] }}
                    style={styles.itemImage}
                    resizeMode="cover"
                />

                <View style={styles.itemDetails}>
                    <View style={styles.itemHeader}>
                        <Text style={styles.itemName} numberOfLines={2}>
                            {item.product.name}
                        </Text>
                        <TouchableOpacity
                            onPress={() => handleRemoveItem(item.product.id, item.product.name)}
                        >
                            <MaterialCommunityIcons name="close" size={20} color={lightTheme.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    {item.product.requiresPrescription && (
                        <View style={styles.prescriptionBadge}>
                            <MaterialCommunityIcons name="prescription" size={12} color="#FFFFFF" />
                            <Text style={styles.prescriptionText}>Rx Required</Text>
                        </View>
                    )}

                    <View style={styles.itemFooter}>
                        <Text style={styles.itemPrice}>${itemTotal.toFixed(2)}</Text>

                        <View style={styles.quantityContainer}>
                            <TouchableOpacity
                                style={styles.quantityButton}
                                onPress={() => updateQuantity(item.product.id, item.quantity - 1)}
                            >
                                <MaterialCommunityIcons name="minus" size={18} color={lightTheme.primary} />
                            </TouchableOpacity>
                            <Text style={styles.quantityText}>{item.quantity}</Text>
                            <TouchableOpacity
                                style={styles.quantityButton}
                                onPress={() => updateQuantity(item.product.id, item.quantity + 1)}
                            >
                                <MaterialCommunityIcons name="plus" size={18} color={lightTheme.primary} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        );
    };

    if (itemCount === 0) {
        return (
            <View style={styles.emptyContainer}>
                <MaterialCommunityIcons
                    name="cart-outline"
                    size={100}
                    color={lightTheme.textMuted}
                />
                <Text style={styles.emptyTitle}>Your cart is empty</Text>
                <Text style={styles.emptySubtitle}>
                    Add some products to get started
                </Text>
                <Button
                    title="Browse Products"
                    onPress={() => router.push('/(tabs)/catalog')}
                    style={{ marginTop: spacing.xl }}
                />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Cart Items */}
                <View style={styles.cartItems}>
                    {cart.items.map(renderCartItem)}
                </View>

                {/* Promo Code */}
                <View style={styles.promoContainer}>
                    <View style={styles.promoInput}>
                        <MaterialCommunityIcons name="ticket-percent" size={20} color={lightTheme.textSecondary} />
                        <Text style={styles.promoPlaceholder}>Enter promo code</Text>
                    </View>
                    <TouchableOpacity style={styles.promoButton}>
                        <Text style={styles.promoButtonText}>Apply</Text>
                    </TouchableOpacity>
                </View>

                {/* Order Summary */}
                <View style={styles.summaryContainer}>
                    <Text style={styles.summaryTitle}>Order Summary</Text>

                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Subtotal ({itemCount} items)</Text>
                        <Text style={styles.summaryValue}>${cart.subtotal.toFixed(2)}</Text>
                    </View>

                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Delivery Fee</Text>
                        <Text style={styles.summaryValue}>${cart.deliveryFee.toFixed(2)}</Text>
                    </View>

                    {cart.discount > 0 && (
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Discount</Text>
                            <Text style={[styles.summaryValue, { color: lightTheme.success }]}>
                                -${cart.discount.toFixed(2)}
                            </Text>
                        </View>
                    )}

                    <View style={styles.divider} />

                    <View style={styles.summaryRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>${cart.total.toFixed(2)}</Text>
                    </View>
                </View>
            </ScrollView>

            {/* Checkout Button */}
            <View style={styles.checkoutContainer}>
                <View style={styles.checkoutLeft}>
                    <Text style={styles.checkoutLabel}>Total</Text>
                    <Text style={styles.checkoutTotal}>${cart.total.toFixed(2)}</Text>
                </View>
                <Button
                    title="Checkout"
                    onPress={handleCheckout}
                    style={styles.checkoutButton}
                    icon={<MaterialCommunityIcons name="arrow-right" size={20} color="#FFFFFF" />}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: lightTheme.background,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.base,
        paddingBottom: spacing['3xl'],
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
    },
    emptyTitle: {
        fontSize: typography.fontSize.xl,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
        marginTop: spacing.lg,
    },
    emptySubtitle: {
        fontSize: typography.fontSize.base,
        color: lightTheme.textSecondary,
        marginTop: spacing.sm,
    },
    cartItems: {
        marginBottom: spacing.lg,
    },
    cartItem: {
        flexDirection: 'row',
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        marginBottom: spacing.md,
        ...shadows.sm,
    },
    itemImage: {
        width: 80,
        height: 80,
        borderRadius: borderRadius.md,
        backgroundColor: '#F3F4F6',
    },
    itemDetails: {
        flex: 1,
        marginLeft: spacing.md,
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    itemName: {
        flex: 1,
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.text,
        marginRight: spacing.sm,
    },
    prescriptionBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#8B5CF6',
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: borderRadius.sm,
        alignSelf: 'flex-start',
        marginTop: spacing.xs,
    },
    prescriptionText: {
        fontSize: typography.fontSize.xs,
        color: '#FFFFFF',
        marginLeft: 2,
    },
    itemFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: spacing.md,
    },
    itemPrice: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.primary,
    },
    quantityContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: lightTheme.surfaceVariant,
        borderRadius: borderRadius.md,
        paddingHorizontal: spacing.xs,
    },
    quantityButton: {
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
    },
    quantityText: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.text,
        minWidth: 24,
        textAlign: 'center',
    },
    promoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    promoInput: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: lightTheme.surface,
        paddingHorizontal: spacing.base,
        height: 48,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: lightTheme.border,
    },
    promoPlaceholder: {
        flex: 1,
        color: lightTheme.textMuted,
        marginLeft: spacing.sm,
    },
    promoButton: {
        backgroundColor: lightTheme.primary,
        paddingHorizontal: spacing.lg,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: borderRadius.lg,
        marginLeft: spacing.sm,
    },
    promoButtonText: {
        color: '#FFFFFF',
        fontWeight: typography.fontWeight.semibold,
    },
    summaryContainer: {
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        ...shadows.sm,
    },
    summaryTitle: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
        marginBottom: spacing.md,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    summaryLabel: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
    },
    summaryValue: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.medium,
        color: lightTheme.text,
    },
    divider: {
        height: 1,
        backgroundColor: lightTheme.border,
        marginVertical: spacing.md,
    },
    totalLabel: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
    },
    totalValue: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.primary,
    },
    checkoutContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: lightTheme.surface,
        padding: spacing.base,
        paddingBottom: spacing.lg,
        borderTopWidth: 1,
        borderTopColor: lightTheme.border,
        ...shadows.lg,
    },
    checkoutLeft: {},
    checkoutLabel: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
    },
    checkoutTotal: {
        fontSize: typography.fontSize.xl,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
    },
    checkoutButton: {
        flex: 0.6,
        marginLeft: spacing.lg,
    },
});
