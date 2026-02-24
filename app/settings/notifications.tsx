/**
 * PharmaShop - Notification Settings Screen
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Switch,
} from 'react-native';
import { Stack } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';

interface SettingItem {
    key: string;
    title: string;
    description: string;
}

const settings: SettingItem[] = [
    { key: 'orderUpdates', title: 'Order Updates', description: 'Get notified about order status changes' },
    { key: 'promotions', title: 'Promotions & Offers', description: 'Receive deals and discount notifications' },
    { key: 'prescriptions', title: 'Prescription Reminders', description: 'Reminders for prescription refills' },
    { key: 'delivery', title: 'Delivery Updates', description: 'Real-time delivery tracking updates' },
    { key: 'newProducts', title: 'New Products', description: 'Be the first to know about new arrivals' },
    { key: 'newsletter', title: 'Newsletter', description: 'Weekly health tips and product updates' },
];

export default function NotificationSettingsScreen() {
    const [toggles, setToggles] = useState<Record<string, boolean>>({
        orderUpdates: true,
        promotions: true,
        prescriptions: true,
        delivery: true,
        newProducts: false,
        newsletter: false,
    });

    const handleToggle = (key: string) => {
        setToggles(prev => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <>
            <Stack.Screen options={{ title: 'Notification Settings', headerBackTitle: 'Profile' }} />
            <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.card}>
                    {settings.map((setting, index) => (
                        <View key={setting.key} style={[styles.row, index < settings.length - 1 && styles.rowBorder]}>
                            <View style={styles.rowInfo}>
                                <Text style={styles.rowTitle}>{setting.title}</Text>
                                <Text style={styles.rowDescription}>{setting.description}</Text>
                            </View>
                            <Switch
                                value={toggles[setting.key]}
                                onValueChange={() => handleToggle(setting.key)}
                                trackColor={{ false: lightTheme.border, true: `${lightTheme.primary}60` }}
                                thumbColor={toggles[setting.key] ? lightTheme.primary : '#f4f3f4'}
                            />
                        </View>
                    ))}
                </View>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: lightTheme.background },
    content: { padding: spacing.base, paddingBottom: spacing['3xl'] },
    card: {
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        ...shadows.sm,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: spacing.base,
    },
    rowBorder: { borderBottomWidth: 1, borderBottomColor: lightTheme.divider },
    rowInfo: { flex: 1, marginRight: spacing.md },
    rowTitle: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.medium, color: lightTheme.text },
    rowDescription: { fontSize: typography.fontSize.sm, color: lightTheme.textSecondary, marginTop: 2 },
});
