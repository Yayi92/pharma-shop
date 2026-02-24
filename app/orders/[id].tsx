/**
 * PharmaShop - Order Details Screen
 */

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';

interface TimelineStep {
    title: string;
    description: string;
    time: string;
    completed: boolean;
    icon: string;
}

const orderTimeline: TimelineStep[] = [
    { title: 'Order Placed', description: 'Your order has been confirmed', time: '10:30 AM', completed: true, icon: 'check-circle' },
    { title: 'Payment Confirmed', description: 'Payment received via EcoCash', time: '10:31 AM', completed: true, icon: 'credit-card-check' },
    { title: 'Processing', description: 'Your order is being prepared', time: '11:00 AM', completed: true, icon: 'package-variant' },
    { title: 'Out for Delivery', description: 'Your order is on the way', time: '', completed: false, icon: 'truck-delivery' },
    { title: 'Delivered', description: 'Order delivered successfully', time: '', completed: false, icon: 'home-check' },
];

const orderItems = [
    { name: 'Paracetamol 500mg', qty: 2, price: 4.50 },
    { name: 'Vitamin C 1000mg', qty: 1, price: 12.99 },
    { name: 'Amoxicillin 250mg', qty: 1, price: 8.50 },
];

export default function OrderDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();

    return (
        <>
            <Stack.Screen options={{ title: `Order #ORD-2026-${String(id).padStart(3, '0')}`, headerBackTitle: 'Orders' }} />
            <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Status Banner */}
                <View style={styles.statusBanner}>
                    <MaterialCommunityIcons name="package-variant" size={32} color="#2563EB" />
                    <View style={styles.statusInfo}>
                        <Text style={styles.statusTitle}>Processing</Text>
                        <Text style={styles.statusSubtitle}>Estimated delivery: Feb 26, 2026</Text>
                    </View>
                </View>

                {/* Timeline */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Timeline</Text>
                    <View style={styles.timeline}>
                        {orderTimeline.map((step, index) => (
                            <View key={index} style={styles.timelineStep}>
                                <View style={styles.timelineLeft}>
                                    <View style={[
                                        styles.timelineDot,
                                        step.completed && styles.timelineDotCompleted,
                                    ]}>
                                        <MaterialCommunityIcons
                                            name={step.icon as any}
                                            size={16}
                                            color={step.completed ? '#FFFFFF' : lightTheme.textMuted}
                                        />
                                    </View>
                                    {index < orderTimeline.length - 1 && (
                                        <View style={[
                                            styles.timelineLine,
                                            step.completed && styles.timelineLineCompleted,
                                        ]} />
                                    )}
                                </View>
                                <View style={styles.timelineContent}>
                                    <Text style={[styles.timelineTitle, !step.completed && styles.timelineTitlePending]}>
                                        {step.title}
                                    </Text>
                                    <Text style={styles.timelineDescription}>{step.description}</Text>
                                    {step.time ? <Text style={styles.timelineTime}>{step.time}</Text> : null}
                                </View>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Items */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Items</Text>
                    <View style={styles.itemsCard}>
                        {orderItems.map((item, index) => (
                            <View key={index} style={[styles.item, index < orderItems.length - 1 && styles.itemBorder]}>
                                <View style={styles.itemInfo}>
                                    <Text style={styles.itemName}>{item.name}</Text>
                                    <Text style={styles.itemQty}>x{item.qty}</Text>
                                </View>
                                <Text style={styles.itemPrice}>${(item.price * item.qty).toFixed(2)}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Summary */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Payment Summary</Text>
                    <View style={styles.summaryCard}>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Subtotal</Text>
                            <Text style={styles.summaryValue}>$30.49</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Delivery</Text>
                            <Text style={styles.summaryValue}>$5.00</Text>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.summaryRow}>
                            <Text style={styles.totalLabel}>Total</Text>
                            <Text style={styles.totalValue}>$35.49</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: lightTheme.background,
    },
    content: {
        padding: spacing.base,
        paddingBottom: spacing['3xl'],
    },
    statusBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#DBEAFE',
        borderRadius: borderRadius.lg,
        padding: spacing.base,
        marginBottom: spacing.lg,
    },
    statusInfo: {
        marginLeft: spacing.md,
    },
    statusTitle: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: '#1E40AF',
    },
    statusSubtitle: {
        fontSize: typography.fontSize.sm,
        color: '#3B82F6',
        marginTop: 2,
    },
    section: {
        marginBottom: spacing.xl,
    },
    sectionTitle: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
        marginBottom: spacing.md,
    },
    timeline: {},
    timelineStep: {
        flexDirection: 'row',
    },
    timelineLeft: {
        alignItems: 'center',
        width: 36,
    },
    timelineDot: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: lightTheme.surfaceVariant,
        justifyContent: 'center',
        alignItems: 'center',
    },
    timelineDotCompleted: {
        backgroundColor: lightTheme.primary,
    },
    timelineLine: {
        width: 2,
        flex: 1,
        backgroundColor: lightTheme.border,
        marginVertical: 4,
    },
    timelineLineCompleted: {
        backgroundColor: lightTheme.primary,
    },
    timelineContent: {
        flex: 1,
        marginLeft: spacing.md,
        paddingBottom: spacing.lg,
    },
    timelineTitle: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.text,
    },
    timelineTitlePending: {
        color: lightTheme.textMuted,
    },
    timelineDescription: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
        marginTop: 2,
    },
    timelineTime: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.textMuted,
        marginTop: 4,
    },
    itemsCard: {
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.base,
        ...shadows.sm,
    },
    item: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: spacing.sm,
    },
    itemBorder: {
        borderBottomWidth: 1,
        borderBottomColor: lightTheme.divider,
    },
    itemInfo: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    itemName: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.text,
        flex: 1,
    },
    itemQty: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
        marginLeft: spacing.sm,
    },
    itemPrice: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.text,
        marginLeft: spacing.md,
    },
    summaryCard: {
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.base,
        ...shadows.sm,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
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
});
