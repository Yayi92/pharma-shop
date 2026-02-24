/**
 * PharmaShop - Profile Screen
 */

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';

interface MenuItemProps {
    icon: string;
    title: string;
    subtitle?: string;
    onPress: () => void;
    showBadge?: boolean;
    badgeCount?: number;
    color?: string;
}

function MenuItem({ icon, title, subtitle, onPress, showBadge, badgeCount, color }: MenuItemProps) {
    return (
        <TouchableOpacity style={styles.menuItem} onPress={onPress}>
            <View style={[styles.menuIcon, { backgroundColor: `${color || lightTheme.primary}15` }]}>
                <MaterialCommunityIcons name={icon as any} size={22} color={color || lightTheme.primary} />
            </View>
            <View style={styles.menuContent}>
                <Text style={styles.menuTitle}>{title}</Text>
                {subtitle && <Text style={styles.menuSubtitle}>{subtitle}</Text>}
            </View>
            <View style={styles.menuRight}>
                {showBadge && badgeCount && badgeCount > 0 && (
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>{badgeCount}</Text>
                    </View>
                )}
                <MaterialCommunityIcons name="chevron-right" size={22} color={lightTheme.textMuted} />
            </View>
        </TouchableOpacity>
    );
}

export default function ProfileScreen() {
    const { user, isAuthenticated, logout } = useAuth();

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Logout', style: 'destructive', onPress: logout },
            ]
        );
    };

    if (!isAuthenticated) {
        return (
            <View style={styles.guestContainer}>
                <MaterialCommunityIcons name="account-circle-outline" size={100} color={lightTheme.textMuted} />
                <Text style={styles.guestTitle}>Welcome to PharmaShop</Text>
                <Text style={styles.guestSubtitle}>
                    Login or create an account to manage orders, prescriptions, and more
                </Text>
                <Button
                    title="Login"
                    onPress={() => router.push('/login')}
                    fullWidth
                    style={{ marginTop: spacing.xl }}
                />
                <Button
                    title="Create Account"
                    onPress={() => router.push('/register')}
                    variant="outline"
                    fullWidth
                    style={{ marginTop: spacing.md }}
                />
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
        >
            {/* Profile Header */}
            <View style={styles.header}>
                <View style={styles.avatarContainer}>
                    {user?.avatar ? (
                        <Image source={{ uri: user.avatar }} style={styles.avatar} />
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <Text style={styles.avatarText}>
                                {user?.firstName?.[0]}{user?.lastName?.[0]}
                            </Text>
                        </View>
                    )}
                    <TouchableOpacity style={styles.editAvatarButton}>
                        <MaterialCommunityIcons name="camera" size={16} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>
                <Text style={styles.userName}>{user?.firstName} {user?.lastName}</Text>
                <Text style={styles.userEmail}>{user?.email}</Text>
                <TouchableOpacity
                    style={styles.editProfileButton}
                    onPress={() => router.push('/profile/edit')}
                >
                    <MaterialCommunityIcons name="pencil" size={16} color={lightTheme.primary} />
                    <Text style={styles.editProfileText}>Edit Profile</Text>
                </TouchableOpacity>
            </View>

            {/* Orders Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>My Orders</Text>
                <View style={styles.orderStats}>
                    <TouchableOpacity style={styles.orderStat} onPress={() => router.push({ pathname: '/orders/index', params: { status: 'pending' } } as any)}>
                        <View style={[styles.orderStatIcon, { backgroundColor: '#FEF3C7' }]}>
                            <MaterialCommunityIcons name="clock-outline" size={24} color="#D97706" />
                        </View>
                        <Text style={styles.orderStatLabel}>Pending</Text>
                        <Text style={styles.orderStatCount}>2</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.orderStat} onPress={() => router.push({ pathname: '/orders/index', params: { status: 'processing' } } as any)}>
                        <View style={[styles.orderStatIcon, { backgroundColor: '#DBEAFE' }]}>
                            <MaterialCommunityIcons name="package-variant" size={24} color="#2563EB" />
                        </View>
                        <Text style={styles.orderStatLabel}>Processing</Text>
                        <Text style={styles.orderStatCount}>1</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.orderStat} onPress={() => router.push({ pathname: '/orders/index', params: { status: 'delivered' } } as any)}>
                        <View style={[styles.orderStatIcon, { backgroundColor: '#DCFCE7' }]}>
                            <MaterialCommunityIcons name="check-circle-outline" size={24} color="#16A34A" />
                        </View>
                        <Text style={styles.orderStatLabel}>Delivered</Text>
                        <Text style={styles.orderStatCount}>15</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Menu Items */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Account</Text>
                <View style={styles.menuGroup}>
                    <MenuItem
                        icon="prescription"
                        title="My Prescriptions"
                        subtitle="Upload and manage prescriptions"
                        onPress={() => router.push('/prescription/history')}
                        showBadge
                        badgeCount={1}
                        color="#8B5CF6"
                    />
                    <MenuItem
                        icon="map-marker-outline"
                        title="Delivery Addresses"
                        subtitle="Manage your addresses"
                        onPress={() => router.push('/addresses/index' as any)}
                        color="#06B6D4"
                    />
                    <MenuItem
                        icon="credit-card-outline"
                        title="Payment Methods"
                        subtitle="Manage payment options"
                        onPress={() => router.push('/payment-methods' as any)}
                        color="#059669"
                    />
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Settings</Text>
                <View style={styles.menuGroup}>
                    <MenuItem
                        icon="bell-outline"
                        title="Notifications"
                        subtitle="Push notification preferences"
                        onPress={() => router.push('/settings/notifications' as any)}
                        color="#F59E0B"
                    />
                    <MenuItem
                        icon="shield-check-outline"
                        title="Privacy & Security"
                        onPress={() => router.push('/settings/privacy' as any)}
                        color="#10B981"
                    />
                    <MenuItem
                        icon="help-circle-outline"
                        title="Help & Support"
                        onPress={() => router.push('/support/index' as any)}
                        color="#6366F1"
                    />
                    <MenuItem
                        icon="information-outline"
                        title="About"
                        onPress={() => router.push('/about/index' as any)}
                        color="#64748B"
                    />
                </View>
            </View>

            {/* Logout Button */}
            <View style={styles.logoutSection}>
                <Button
                    title="Logout"
                    onPress={handleLogout}
                    variant="outline"
                    fullWidth
                    icon={<MaterialCommunityIcons name="logout" size={20} color={lightTheme.error} />}
                    textStyle={{ color: lightTheme.error }}
                    style={{ borderColor: lightTheme.error }}
                />
            </View>

            {/* App Version */}
            <Text style={styles.version}>PharmaShop v1.0.0</Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: lightTheme.background,
    },
    scrollContent: {
        paddingBottom: spacing['3xl'],
    },
    guestContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
        backgroundColor: lightTheme.background,
    },
    guestTitle: {
        fontSize: typography.fontSize.xl,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
        marginTop: spacing.lg,
    },
    guestSubtitle: {
        fontSize: typography.fontSize.base,
        color: lightTheme.textSecondary,
        textAlign: 'center',
        marginTop: spacing.sm,
        lineHeight: 22,
    },
    header: {
        alignItems: 'center',
        paddingVertical: spacing.xl,
        paddingHorizontal: spacing.base,
        backgroundColor: lightTheme.surface,
        borderBottomWidth: 1,
        borderBottomColor: lightTheme.border,
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    avatarPlaceholder: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: lightTheme.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: typography.fontSize['3xl'],
        fontWeight: typography.fontWeight.bold,
        color: '#FFFFFF',
    },
    editAvatarButton: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: lightTheme.primary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: lightTheme.surface,
    },
    userName: {
        fontSize: typography.fontSize.xl,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
        marginTop: spacing.md,
    },
    userEmail: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
        marginTop: spacing.xs,
    },
    editProfileButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: spacing.md,
        paddingHorizontal: spacing.base,
        paddingVertical: spacing.sm,
        backgroundColor: `${lightTheme.primary}15`,
        borderRadius: borderRadius.full,
    },
    editProfileText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.primary,
        fontWeight: typography.fontWeight.medium,
        marginLeft: spacing.xs,
    },
    section: {
        marginTop: spacing.lg,
        paddingHorizontal: spacing.base,
    },
    sectionTitle: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.textSecondary,
        marginBottom: spacing.md,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    orderStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.base,
        ...shadows.sm,
    },
    orderStat: {
        alignItems: 'center',
        flex: 1,
    },
    orderStatIcon: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.base,
        justifyContent: 'center',
        alignItems: 'center',
    },
    orderStatLabel: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.textSecondary,
        marginTop: spacing.sm,
    },
    orderStatCount: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
        marginTop: 2,
    },
    menuGroup: {
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        ...shadows.sm,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.base,
        borderBottomWidth: 1,
        borderBottomColor: lightTheme.divider,
    },
    menuIcon: {
        width: 40,
        height: 40,
        borderRadius: borderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuContent: {
        flex: 1,
        marginLeft: spacing.md,
    },
    menuTitle: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.medium,
        color: lightTheme.text,
    },
    menuSubtitle: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.textSecondary,
        marginTop: 2,
    },
    menuRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    badge: {
        backgroundColor: lightTheme.error,
        minWidth: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.sm,
    },
    badgeText: {
        color: '#FFFFFF',
        fontSize: typography.fontSize.xs,
        fontWeight: typography.fontWeight.bold,
    },
    logoutSection: {
        marginTop: spacing.xl,
        paddingHorizontal: spacing.base,
    },
    version: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.textMuted,
        textAlign: 'center',
        marginTop: spacing.xl,
    },
});
