/**
 * PharmaShop - Prescription History Screen
 */

import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';

const mockPrescriptions = [
    {
        id: '1',
        name: 'Prescription #001',
        date: '2024-01-15',
        status: 'approved',
        doctor: 'Dr. Smith',
    },
    {
        id: '2',
        name: 'Prescription #002',
        date: '2024-01-10',
        status: 'pending',
        doctor: 'Dr. Johnson',
    },
];

const statusColors: Record<string, string> = {
    approved: '#16A34A',
    pending: '#D97706',
    rejected: '#DC2626',
};

export default function PrescriptionHistoryScreen() {
    return (
        <View style={styles.container}>
            <FlatList
                data={mockPrescriptions}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <MaterialCommunityIcons
                            name="prescription"
                            size={64}
                            color={lightTheme.textMuted}
                        />
                        <Text style={styles.emptyTitle}>No Prescriptions Yet</Text>
                        <Text style={styles.emptySubtitle}>
                            Upload a prescription to get started
                        </Text>
                    </View>
                }
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <View style={styles.cardIcon}>
                            <MaterialCommunityIcons
                                name="file-document-outline"
                                size={28}
                                color="#8B5CF6"
                            />
                        </View>
                        <View style={styles.cardContent}>
                            <Text style={styles.cardTitle}>{item.name}</Text>
                            <Text style={styles.cardDoctor}>{item.doctor}</Text>
                            <Text style={styles.cardDate}>{item.date}</Text>
                        </View>
                        <View
                            style={[
                                styles.statusBadge,
                                { backgroundColor: `${statusColors[item.status]}20` },
                            ]}
                        >
                            <Text
                                style={[
                                    styles.statusText,
                                    { color: statusColors[item.status] },
                                ]}
                            >
                                {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                            </Text>
                        </View>
                    </View>
                )}
            />
            <TouchableOpacity
                style={styles.uploadButton}
                onPress={() => router.push('/prescription/upload')}
            >
                <MaterialCommunityIcons name="plus" size={24} color="#FFFFFF" />
                <Text style={styles.uploadButtonText}>Upload New Prescription</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: lightTheme.background,
    },
    list: {
        padding: spacing.base,
        paddingBottom: 100,
    },
    empty: {
        alignItems: 'center',
        paddingTop: spacing['3xl'],
    },
    emptyTitle: {
        fontSize: typography.fontSize.xl,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
        marginTop: spacing.md,
    },
    emptySubtitle: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
        marginTop: spacing.sm,
        textAlign: 'center',
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.base,
        marginBottom: spacing.md,
        ...shadows.sm,
    },
    cardIcon: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.md,
        backgroundColor: '#8B5CF615',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardContent: {
        flex: 1,
        marginLeft: spacing.md,
    },
    cardTitle: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.text,
    },
    cardDoctor: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
        marginTop: 2,
    },
    cardDate: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.textMuted,
        marginTop: 2,
    },
    statusBadge: {
        paddingHorizontal: spacing.sm,
        paddingVertical: 4,
        borderRadius: borderRadius.full,
    },
    statusText: {
        fontSize: typography.fontSize.xs,
        fontWeight: typography.fontWeight.semibold,
    },
    uploadButton: {
        position: 'absolute',
        bottom: spacing.xl,
        left: spacing.base,
        right: spacing.base,
        backgroundColor: '#8B5CF6',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.base,
        borderRadius: borderRadius.lg,
        ...shadows.md,
    },
    uploadButtonText: {
        color: '#FFFFFF',
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.semibold,
        marginLeft: spacing.sm,
    },
});
