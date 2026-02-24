/**
 * PharmaShop - About Screen
 */

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Linking,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';

export default function AboutScreen() {
    return (
        <>
            <Stack.Screen options={{ title: 'About', headerBackTitle: 'Profile' }} />
            <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* App Info */}
                <View style={styles.appInfo}>
                    <View style={styles.logoBg}>
                        <MaterialCommunityIcons name="pill" size={40} color="#FFFFFF" />
                    </View>
                    <Text style={styles.appName}>PharmaShop</Text>
                    <Text style={styles.version}>Version 1.0.0</Text>
                    <Text style={styles.tagline}>Your Health, Our Priority</Text>
                </View>

                {/* About Text */}
                <View style={styles.card}>
                    <Text style={styles.aboutText}>
                        PharmaShop is Zimbabwe's leading online pharmacy, making healthcare products accessible and affordable.
                        Order medications, upload prescriptions, and have them delivered right to your doorstep.
                    </Text>
                </View>

                {/* Links */}
                <View style={styles.card}>
                    <TouchableOpacity style={[styles.linkRow, styles.linkBorder]} onPress={() => Linking.openURL('https://pharmashop.co.zw/terms')}>
                        <MaterialCommunityIcons name="file-document-outline" size={22} color={lightTheme.primary} />
                        <Text style={styles.linkText}>Terms of Service</Text>
                        <MaterialCommunityIcons name="chevron-right" size={22} color={lightTheme.textMuted} />
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.linkRow, styles.linkBorder]} onPress={() => Linking.openURL('https://pharmashop.co.zw/privacy')}>
                        <MaterialCommunityIcons name="shield-check-outline" size={22} color={lightTheme.primary} />
                        <Text style={styles.linkText}>Privacy Policy</Text>
                        <MaterialCommunityIcons name="chevron-right" size={22} color={lightTheme.textMuted} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.linkRow} onPress={() => Linking.openURL('https://pharmashop.co.zw/licenses')}>
                        <MaterialCommunityIcons name="license" size={22} color={lightTheme.primary} />
                        <Text style={styles.linkText}>Open Source Licenses</Text>
                        <MaterialCommunityIcons name="chevron-right" size={22} color={lightTheme.textMuted} />
                    </TouchableOpacity>
                </View>

                <Text style={styles.copyright}>© 2026 PharmaShop. All rights reserved.</Text>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: lightTheme.background },
    content: { padding: spacing.base, paddingBottom: spacing['3xl'] },
    appInfo: {
        alignItems: 'center', paddingVertical: spacing.xl,
    },
    logoBg: {
        width: 72, height: 72, borderRadius: 20,
        backgroundColor: lightTheme.primary,
        justifyContent: 'center', alignItems: 'center',
        ...shadows.lg,
    },
    appName: {
        fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.bold,
        color: lightTheme.primary, marginTop: spacing.md,
    },
    version: { fontSize: typography.fontSize.sm, color: lightTheme.textSecondary, marginTop: spacing.xs },
    tagline: { fontSize: typography.fontSize.sm, color: lightTheme.textMuted, marginTop: spacing.xs },
    card: {
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.base,
        marginBottom: spacing.md,
        ...shadows.sm,
    },
    aboutText: { fontSize: typography.fontSize.base, color: lightTheme.textSecondary, lineHeight: 24 },
    linkRow: {
        flexDirection: 'row', alignItems: 'center', padding: spacing.md,
    },
    linkBorder: { borderBottomWidth: 1, borderBottomColor: lightTheme.divider },
    linkText: {
        flex: 1, fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.medium,
        color: lightTheme.text, marginLeft: spacing.md,
    },
    copyright: {
        fontSize: typography.fontSize.xs, color: lightTheme.textMuted,
        textAlign: 'center', marginTop: spacing.xl,
    },
});
