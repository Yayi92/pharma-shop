/**
 * PharmaShop - Notifications Screen
 */

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';

interface Notification {
    id: string;
    title: string;
    message: string;
    time: string;
    read: boolean;
    icon: string;
    color: string;
}

const mockNotifications: Notification[] = [
    { id: '1', title: 'Order Shipped', message: 'Your order ORD-2026-003 is on its way!', time: '2h ago', read: false, icon: 'truck-delivery', color: '#2563EB' },
    { id: '2', title: 'Flash Sale!', message: '50% off on vitamins - today only', time: '5h ago', read: false, icon: 'sale', color: '#EF4444' },
    { id: '3', title: 'Prescription Ready', message: 'Your prescription has been verified', time: '1d ago', read: true, icon: 'prescription', color: '#8B5CF6' },
    { id: '4', title: 'Order Delivered', message: 'Your order ORD-2026-004 has been delivered', time: '2d ago', read: true, icon: 'check-circle', color: '#16A34A' },
    { id: '5', title: 'New Products', message: 'Check out our latest health supplements', time: '3d ago', read: true, icon: 'new-box', color: '#D97706' },
];

export default function NotificationsScreen() {
    const renderNotification = ({ item }: { item: Notification }) => (
        <View style={[styles.card, !item.read && styles.cardUnread]}>
            <View style={[styles.iconContainer, { backgroundColor: `${item.color}15` }]}>
                <MaterialCommunityIcons name={item.icon as any} size={22} color={item.color} />
            </View>
            <View style={styles.contentContainer}>
                <View style={styles.header}>
                    <Text style={[styles.title, !item.read && styles.titleUnread]}>{item.title}</Text>
                    {!item.read && <View style={styles.unreadDot} />}
                </View>
                <Text style={styles.message} numberOfLines={2}>{item.message}</Text>
                <Text style={styles.time}>{item.time}</Text>
            </View>
        </View>
    );

    return (
        <>
            <Stack.Screen options={{ title: 'Notifications', headerBackTitle: 'Home' }} />
            <FlatList
                data={mockNotifications}
                renderItem={renderNotification}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                style={styles.container}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons name="bell-off-outline" size={80} color={lightTheme.textMuted} />
                        <Text style={styles.emptyTitle}>No Notifications</Text>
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
        flexDirection: 'row',
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.base,
        marginBottom: spacing.md,
        ...shadows.sm,
    },
    cardUnread: { borderLeftWidth: 3, borderLeftColor: lightTheme.primary },
    iconContainer: {
        width: 44, height: 44, borderRadius: borderRadius.md,
        justifyContent: 'center', alignItems: 'center',
    },
    contentContainer: { flex: 1, marginLeft: spacing.md },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    title: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.medium, color: lightTheme.text },
    titleUnread: { fontWeight: typography.fontWeight.bold },
    unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: lightTheme.primary },
    message: { fontSize: typography.fontSize.sm, color: lightTheme.textSecondary, marginTop: 4, lineHeight: 20 },
    time: { fontSize: typography.fontSize.xs, color: lightTheme.textMuted, marginTop: 6 },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: spacing['3xl'] },
    emptyTitle: { fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.bold, color: lightTheme.text, marginTop: spacing.lg },
});
