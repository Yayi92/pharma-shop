/**
 * PharmaShop - Delivery Addresses Screen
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
import { Stack, router } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';

interface Address {
    id: string;
    label: string;
    fullAddress: string;
    isDefault: boolean;
}

const mockAddresses: Address[] = [
    {
        id: '1',
        label: 'Home',
        fullAddress: '123 Main Street, Apt 4B, Springfield, IL 62701',
        isDefault: true,
    },
    {
        id: '2',
        label: 'Work',
        fullAddress: '456 Office Park, Suite 200, Springfield, IL 62702',
        isDefault: false,
    },
];

export default function AddressesScreen() {
    const [addresses, setAddresses] = useState<Address[]>(mockAddresses);

    const handleDelete = (id: string) => {
        Alert.alert(
            'Delete Address',
            'Are you sure you want to delete this address?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => setAddresses(prev => prev.filter(a => a.id !== id)),
                },
            ]
        );
    };

    const handleSetDefault = (id: string) => {
        setAddresses(prev =>
            prev.map(a => ({ ...a, isDefault: a.id === id }))
        );
    };

    return (
        <>
            <Stack.Screen
                options={{
                    title: 'Delivery Addresses',
                    headerBackTitle: 'Profile',
                }}
            />
            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {addresses.map((address) => (
                    <View key={address.id} style={styles.addressCard}>
                        <View style={styles.addressHeader}>
                            <View style={styles.labelContainer}>
                                <MaterialCommunityIcons
                                    name={address.label === 'Home' ? 'home-outline' : 'office-building-outline'}
                                    size={20}
                                    color={lightTheme.primary}
                                />
                                <Text style={styles.label}>{address.label}</Text>
                                {address.isDefault && (
                                    <View style={styles.defaultBadge}>
                                        <Text style={styles.defaultBadgeText}>Default</Text>
                                    </View>
                                )}
                            </View>
                            <TouchableOpacity onPress={() => handleDelete(address.id)}>
                                <MaterialCommunityIcons name="delete-outline" size={20} color={lightTheme.error} />
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.fullAddress}>{address.fullAddress}</Text>
                        {!address.isDefault && (
                            <TouchableOpacity
                                style={styles.setDefaultButton}
                                onPress={() => handleSetDefault(address.id)}
                            >
                                <Text style={styles.setDefaultText}>Set as Default</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                ))}

                <TouchableOpacity style={styles.addButton}>
                    <MaterialCommunityIcons name="plus" size={22} color={lightTheme.primary} />
                    <Text style={styles.addButtonText}>Add New Address</Text>
                </TouchableOpacity>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: lightTheme.background,
    },
    scrollContent: {
        padding: spacing.base,
        paddingBottom: spacing['3xl'],
    },
    addressCard: {
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.base,
        marginBottom: spacing.md,
        ...shadows.sm,
    },
    addressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    labelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    label: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.text,
        marginLeft: spacing.sm,
    },
    defaultBadge: {
        backgroundColor: `${lightTheme.primary}20`,
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        borderRadius: borderRadius.full,
        marginLeft: spacing.sm,
    },
    defaultBadgeText: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.primary,
        fontWeight: typography.fontWeight.medium,
    },
    fullAddress: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
        lineHeight: 20,
    },
    setDefaultButton: {
        marginTop: spacing.md,
        alignSelf: 'flex-start',
    },
    setDefaultText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.primary,
        fontWeight: typography.fontWeight.medium,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.base,
        borderWidth: 1,
        borderColor: lightTheme.border,
        borderStyle: 'dashed',
        marginTop: spacing.sm,
    },
    addButtonText: {
        fontSize: typography.fontSize.base,
        color: lightTheme.primary,
        fontWeight: typography.fontWeight.medium,
        marginLeft: spacing.sm,
    },
});
