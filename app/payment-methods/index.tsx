/**
 * PharmaShop - Payment Methods Screen
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';

interface PaymentMethodItem {
    id: string;
    type: string;
    name: string;
    detail: string;
    icon: string;
    color: string;
    isDefault: boolean;
}

const mockPaymentMethods: PaymentMethodItem[] = [
    { id: '1', type: 'ecocash', name: 'EcoCash', detail: '•••• 7890', icon: 'cellphone', color: '#00A651', isDefault: true },
    { id: '2', type: 'visa', name: 'Visa', detail: '•••• 4242', icon: 'credit-card', color: '#1A1F71', isDefault: false },
];

export default function PaymentMethodsScreen() {
    const [methods, setMethods] = useState(mockPaymentMethods);

    const handleSetDefault = (id: string) => {
        setMethods(prev => prev.map(m => ({ ...m, isDefault: m.id === id })));
    };

    const handleDelete = (id: string) => {
        Alert.alert('Remove Payment Method', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Remove', style: 'destructive', onPress: () => setMethods(prev => prev.filter(m => m.id !== id)) },
        ]);
    };

    return (
        <>
            <Stack.Screen options={{ title: 'Payment Methods', headerBackTitle: 'Profile' }} />
            <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {methods.map(method => (
                    <View key={method.id} style={styles.card}>
                        <View style={[styles.iconContainer, { backgroundColor: `${method.color}15` }]}>
                            <MaterialCommunityIcons name={method.icon as any} size={24} color={method.color} />
                        </View>
                        <View style={styles.info}>
                            <Text style={styles.name}>{method.name}</Text>
                            <Text style={styles.detail}>{method.detail}</Text>
                        </View>
                        <View style={styles.actions}>
                            {method.isDefault ? (
                                <View style={styles.defaultBadge}>
                                    <Text style={styles.defaultText}>Default</Text>
                                </View>
                            ) : (
                                <TouchableOpacity onPress={() => handleSetDefault(method.id)}>
                                    <Text style={styles.setDefaultText}>Set Default</Text>
                                </TouchableOpacity>
                            )}
                            <TouchableOpacity onPress={() => handleDelete(method.id)} style={{ marginLeft: spacing.md }}>
                                <MaterialCommunityIcons name="delete-outline" size={20} color={lightTheme.error} />
                            </TouchableOpacity>
                        </View>
                    </View>
                ))}

                <TouchableOpacity style={styles.addButton}>
                    <MaterialCommunityIcons name="plus" size={22} color={lightTheme.primary} />
                    <Text style={styles.addButtonText}>Add Payment Method</Text>
                </TouchableOpacity>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: lightTheme.background },
    content: { padding: spacing.base, paddingBottom: spacing['3xl'] },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.base,
        marginBottom: spacing.md,
        ...shadows.sm,
    },
    iconContainer: {
        width: 44, height: 44, borderRadius: borderRadius.md,
        justifyContent: 'center', alignItems: 'center',
    },
    info: { flex: 1, marginLeft: spacing.md },
    name: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold, color: lightTheme.text },
    detail: { fontSize: typography.fontSize.sm, color: lightTheme.textSecondary, marginTop: 2 },
    actions: { flexDirection: 'row', alignItems: 'center' },
    defaultBadge: {
        backgroundColor: `${lightTheme.primary}20`,
        paddingHorizontal: spacing.sm, paddingVertical: 2,
        borderRadius: borderRadius.full,
    },
    defaultText: { fontSize: typography.fontSize.xs, color: lightTheme.primary, fontWeight: typography.fontWeight.medium },
    setDefaultText: { fontSize: typography.fontSize.xs, color: lightTheme.primary, fontWeight: typography.fontWeight.medium },
    addButton: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        backgroundColor: lightTheme.surface, borderRadius: borderRadius.lg,
        padding: spacing.base, borderWidth: 1, borderColor: lightTheme.border, borderStyle: 'dashed',
        marginTop: spacing.sm,
    },
    addButtonText: { fontSize: typography.fontSize.base, color: lightTheme.primary, fontWeight: typography.fontWeight.medium, marginLeft: spacing.sm },
});
