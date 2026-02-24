/**
 * PharmaShop - Reorder Screen
 */

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';
import { useCart } from '@/context/CartContext';

interface PastItem {
    id: string;
    name: string;
    price: number;
    image: string;
    lastOrdered: string;
}

const pastItems: PastItem[] = [
    { id: '1', name: 'Paracetamol 500mg (20 tabs)', price: 4.50, image: 'https://via.placeholder.com/80', lastOrdered: 'Feb 20, 2026' },
    { id: '2', name: 'Vitamin C 1000mg', price: 12.99, image: 'https://via.placeholder.com/80', lastOrdered: 'Feb 18, 2026' },
    { id: '3', name: 'Amoxicillin 250mg', price: 8.50, image: 'https://via.placeholder.com/80', lastOrdered: 'Feb 15, 2026' },
    { id: '4', name: 'Ibuprofen 400mg (30 tabs)', price: 6.99, image: 'https://via.placeholder.com/80', lastOrdered: 'Feb 10, 2026' },
    { id: '5', name: 'Omeprazole 20mg', price: 9.00, image: 'https://via.placeholder.com/80', lastOrdered: 'Jan 28, 2026' },
];

export default function ReorderScreen() {
    const handleReorder = (item: PastItem) => {
        Alert.alert(
            'Add to Cart',
            `Add ${item.name} to your cart?`,
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Add', onPress: () => Alert.alert('Added!', `${item.name} has been added to your cart.`) },
            ]
        );
    };

    const renderItem = ({ item }: { item: PastItem }) => (
        <View style={styles.card}>
            <View style={styles.imagePlaceholder}>
                <MaterialCommunityIcons name="pill" size={28} color={lightTheme.primary} />
            </View>
            <View style={styles.info}>
                <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.lastOrdered}>Last ordered: {item.lastOrdered}</Text>
                <Text style={styles.price}>${item.price.toFixed(2)}</Text>
            </View>
            <TouchableOpacity style={styles.reorderButton} onPress={() => handleReorder(item)}>
                <MaterialCommunityIcons name="cart-plus" size={20} color="#FFFFFF" />
            </TouchableOpacity>
        </View>
    );

    return (
        <>
            <Stack.Screen options={{ title: 'Reorder', headerBackTitle: 'Home' }} />
            <FlatList
                data={pastItems}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                style={styles.container}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons name="history" size={80} color={lightTheme.textMuted} />
                        <Text style={styles.emptyTitle}>No Previous Orders</Text>
                        <Text style={styles.emptySubtitle}>Your past orders will appear here for easy reordering</Text>
                    </View>
                }
            />
        </>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: lightTheme.background },
    list: { padding: spacing.base, paddingBottom: spacing['3xl'] },
    card: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        marginBottom: spacing.md,
        ...shadows.sm,
    },
    imagePlaceholder: {
        width: 56, height: 56, borderRadius: borderRadius.md,
        backgroundColor: `${lightTheme.primary}10`,
        justifyContent: 'center', alignItems: 'center',
    },
    info: { flex: 1, marginLeft: spacing.md },
    name: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold, color: lightTheme.text },
    lastOrdered: { fontSize: typography.fontSize.xs, color: lightTheme.textSecondary, marginTop: 2 },
    price: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold, color: lightTheme.primary, marginTop: spacing.xs },
    reorderButton: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: lightTheme.primary,
        justifyContent: 'center', alignItems: 'center',
        marginLeft: spacing.sm,
    },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: spacing['3xl'] },
    emptyTitle: { fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.bold, color: lightTheme.text, marginTop: spacing.lg },
    emptySubtitle: { fontSize: typography.fontSize.base, color: lightTheme.textSecondary, marginTop: spacing.sm, textAlign: 'center' },
});
