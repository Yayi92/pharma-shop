/**
 * PharmaShop - Privacy & Security Screen
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Switch,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';

export default function PrivacyScreen() {
    const [biometric, setBiometric] = useState(false);
    const [analytics, setAnalytics] = useState(true);

    const handleChangePassword = () => {
        Alert.alert('Change Password', 'Password reset link sent to your email.');
    };

    const handleDeleteAccount = () => {
        Alert.alert(
            'Delete Account',
            'This action is permanent and cannot be undone. All your data will be deleted.',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => { } },
            ]
        );
    };

    return (
        <>
            <Stack.Screen options={{ title: 'Privacy & Security', headerBackTitle: 'Profile' }} />
            <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Security */}
                <Text style={styles.sectionTitle}>Security</Text>
                <View style={styles.card}>
                    <TouchableOpacity style={[styles.row, styles.rowBorder]} onPress={handleChangePassword}>
                        <View style={styles.rowLeft}>
                            <MaterialCommunityIcons name="lock-reset" size={22} color={lightTheme.primary} />
                            <Text style={styles.rowLabel}>Change Password</Text>
                        </View>
                        <MaterialCommunityIcons name="chevron-right" size={22} color={lightTheme.textMuted} />
                    </TouchableOpacity>
                    <View style={styles.row}>
                        <View style={styles.rowLeft}>
                            <MaterialCommunityIcons name="fingerprint" size={22} color={lightTheme.primary} />
                            <View>
                                <Text style={styles.rowLabel}>Biometric Login</Text>
                                <Text style={styles.rowSublabel}>Use fingerprint or Face ID</Text>
                            </View>
                        </View>
                        <Switch
                            value={biometric}
                            onValueChange={setBiometric}
                            trackColor={{ false: lightTheme.border, true: `${lightTheme.primary}60` }}
                            thumbColor={biometric ? lightTheme.primary : '#f4f3f4'}
                        />
                    </View>
                </View>

                {/* Privacy */}
                <Text style={styles.sectionTitle}>Privacy</Text>
                <View style={styles.card}>
                    <View style={styles.row}>
                        <View style={styles.rowLeft}>
                            <MaterialCommunityIcons name="chart-line" size={22} color={lightTheme.primary} />
                            <View>
                                <Text style={styles.rowLabel}>Analytics</Text>
                                <Text style={styles.rowSublabel}>Help us improve PharmaShop</Text>
                            </View>
                        </View>
                        <Switch
                            value={analytics}
                            onValueChange={setAnalytics}
                            trackColor={{ false: lightTheme.border, true: `${lightTheme.primary}60` }}
                            thumbColor={analytics ? lightTheme.primary : '#f4f3f4'}
                        />
                    </View>
                </View>

                {/* Danger Zone */}
                <Text style={styles.sectionTitle}>Account</Text>
                <View style={styles.card}>
                    <TouchableOpacity style={styles.row} onPress={handleDeleteAccount}>
                        <View style={styles.rowLeft}>
                            <MaterialCommunityIcons name="delete-forever" size={22} color={lightTheme.error} />
                            <Text style={[styles.rowLabel, { color: lightTheme.error }]}>Delete Account</Text>
                        </View>
                        <MaterialCommunityIcons name="chevron-right" size={22} color={lightTheme.textMuted} />
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: lightTheme.background },
    content: { padding: spacing.base, paddingBottom: spacing['3xl'] },
    sectionTitle: {
        fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold,
        color: lightTheme.textSecondary, marginBottom: spacing.md, marginTop: spacing.lg,
        textTransform: 'uppercase', letterSpacing: 0.5,
    },
    card: {
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        ...shadows.sm,
    },
    row: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        padding: spacing.base,
    },
    rowBorder: { borderBottomWidth: 1, borderBottomColor: lightTheme.divider },
    rowLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: spacing.md },
    rowLabel: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.medium, color: lightTheme.text },
    rowSublabel: { fontSize: typography.fontSize.sm, color: lightTheme.textSecondary, marginTop: 2 },
});
