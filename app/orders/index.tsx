/**
 * PharmaShop - Orders Screen
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    FlatList,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';

type OrderStatus = 'pending' | 'processing' | 'delivered' | 'cancelled';

interface Order {
    id: string;
    orderNumber: string;
    date: string;
    status: OrderStatus;
    total: number;
    itemCount: number;
}

const mockOrders: Order[] = [
    { id: '1', orderNumber: 'ORD-2026-001', date: '2026-02-24', status: 'pending', total: 45.99, itemCount: 3 },
    { id: '2', orderNumber: 'ORD-2026-002', date: '2026-02-23', status: 'pending', total: 23.50, itemCount: 1 },
    { id: '3', orderNumber: 'ORD-2026-003', date: '2026-02-22', status: 'processing', total: 89.00, itemCount: 5 },
    { id: '4', orderNumber: 'ORD-2026-004', date: '2026-02-20', status: 'delivered', total: 34.75, itemCount: 2 },
    { id: '5', orderNumber: 'ORD-2026-005', date: '2026-02-18', status: 'delivered', total: 120.00, itemCount: 6 },
    { id: '6', orderNumber: 'ORD-2026-006', date: '2026-02-15', status: 'cancelled', total: 15.99, itemCount: 1 },
];

const statusConfig: Record<OrderStatus, { label: string; color: string; icon: string }> = {
    pending: { label: 'Pending', color: '#D97706', icon: 'clock-outline' },
    processing: { label: 'Processing', color: '#2563EB', icon: 'package-variant' },
    delivered: { label: 'Delivered', color: '#16A34A', icon: 'check-circle-outline' },
    cancelled: { label: 'Cancelled', color: '#EF4444', icon: 'close-circle-outline' },
};

const tabs: { key: OrderStatus | 'all'; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'processing', label: 'Processing' },
    { key: 'delivered', label: 'Delivered' },
    { key: 'cancelled', label: 'Cancelled' },
];

export default function OrdersScreen() {
    const { status } = useLocalSearchParams<{ status?: string }>();
    const [activeTab, setActiveTab] = useState<OrderStatus | 'all'>(
        (status as OrderStatus) || 'all'
    );

    const filteredOrders = activeTab === 'all'
        ? mockOrders
        : mockOrders.filter(o => o.status === activeTab);

    const renderOrder = ({ item }: { item: Order }) => {
        const config = statusConfig[item.status];
        return (
            <TouchableOpacity
                style={styles.orderCard}
                onPress={() => router.push(`/orders/${item.id}` as any)}
            >
                <View style={styles.orderHeader}>
                    <Text style={styles.orderNumber}>{item.orderNumber}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: `${config.color}15` }]}>
                        <MaterialCommunityIcons name={config.icon as any} size={14} color={config.color} />
                        <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
                    </View>
                </View>
                <Text style={styles.orderDate}>{item.date}</Text>
                <View style={styles.orderFooter}>
                    <Text style={styles.orderItems}>{item.itemCount} item{item.itemCount !== 1 ? 's' : ''}</Text>
                    <Text style={styles.orderTotal}>${item.total.toFixed(2)}</Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <>
            <Stack.Screen options={{ title: 'My Orders', headerBackTitle: 'Back' }} />
            <View style={styles.container}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.tabsContainer}
                >
                    {tabs.map(tab => (
                        <TouchableOpacity
                            key={tab.key}
                            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
                            onPress={() => setActiveTab(tab.key)}
                        >
                            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                                {tab.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {filteredOrders.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons name="clipboard-text-outline" size={80} color={lightTheme.textMuted} />
                        <Text style={styles.emptyTitle}>No orders found</Text>
                        <Text style={styles.emptySubtitle}>You don't have any {activeTab !== 'all' ? activeTab : ''} orders yet</Text>
                    </View>
                ) : (
                    <FlatList
                        data={filteredOrders}
                        renderItem={renderOrder}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                    />
                )}
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: lightTheme.background,
    },
    tabsContainer: {
        paddingHorizontal: spacing.base,
        paddingVertical: spacing.md,
    },
    tab: {
        paddingHorizontal: spacing.base,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        marginRight: spacing.sm,
        backgroundColor: lightTheme.surface,
        borderWidth: 1,
        borderColor: lightTheme.border,
    },
    tabActive: {
        backgroundColor: lightTheme.primary,
        borderColor: lightTheme.primary,
    },
    tabText: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.medium,
        color: lightTheme.textSecondary,
    },
    tabTextActive: {
        color: '#FFFFFF',
    },
    listContent: {
        padding: spacing.base,
        paddingBottom: spacing['3xl'],
    },
    orderCard: {
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.base,
        marginBottom: spacing.md,
        ...shadows.sm,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    orderNumber: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.sm,
        paddingVertical: 4,
        borderRadius: borderRadius.full,
    },
    statusText: {
        fontSize: typography.fontSize.xs,
        fontWeight: typography.fontWeight.medium,
        marginLeft: 4,
    },
    orderDate: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
        marginTop: spacing.xs,
    },
    orderFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: spacing.md,
        paddingTop: spacing.md,
        borderTopWidth: 1,
        borderTopColor: lightTheme.divider,
    },
    orderItems: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
    },
    orderTotal: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.primary,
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
});
