/**
 * PharmaShop - Edit Profile Screen
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Image,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';

export default function EditProfileScreen() {
    const { user, updateProfile, isLoading } = useAuth();

    const [firstName, setFirstName] = useState(user?.firstName || '');
    const [lastName, setLastName] = useState(user?.lastName || '');
    const [email, setEmail] = useState(user?.email || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [isSaving, setIsSaving] = useState(false);

    const hasChanges =
        firstName !== user?.firstName ||
        lastName !== user?.lastName ||
        email !== user?.email ||
        phone !== user?.phone;

    const handleSave = async () => {
        if (!firstName.trim() || !lastName.trim()) {
            Alert.alert('Error', 'First name and last name are required.');
            return;
        }

        if (!email.trim()) {
            Alert.alert('Error', 'Email is required.');
            return;
        }

        try {
            setIsSaving(true);
            await updateProfile({
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim(),
                phone: phone.trim(),
            });
            Alert.alert('Success', 'Profile updated successfully!', [
                { text: 'OK', onPress: () => router.back() },
            ]);
        } catch (error) {
            Alert.alert('Error', 'Failed to update profile. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        if (hasChanges) {
            Alert.alert(
                'Discard Changes',
                'Are you sure you want to discard your changes?',
                [
                    { text: 'Keep Editing', style: 'cancel' },
                    { text: 'Discard', style: 'destructive', onPress: () => router.back() },
                ]
            );
        } else {
            router.back();
        }
    };

    const handleAvatarPress = () => {
        Alert.alert(
            'Change Photo',
            'Choose an option',
            [
                { text: 'Take Photo', onPress: () => console.log('Take photo') },
                { text: 'Choose from Library', onPress: () => console.log('Choose from library') },
                { text: 'Cancel', style: 'cancel' },
            ]
        );
    };

    return (
        <>
            <Stack.Screen
                options={{
                    title: 'Edit Profile',
                    headerLeft: () => (
                        <TouchableOpacity onPress={handleCancel} style={styles.headerButton}>
                            <MaterialCommunityIcons name="close" size={24} color={lightTheme.text} />
                        </TouchableOpacity>
                    ),
                    headerRight: () => (
                        <TouchableOpacity
                            onPress={handleSave}
                            disabled={!hasChanges || isSaving}
                            style={styles.headerButton}
                        >
                            <Text
                                style={[
                                    styles.saveButtonText,
                                    (!hasChanges || isSaving) && styles.saveButtonTextDisabled,
                                ]}
                            >
                                {isSaving ? 'Saving...' : 'Save'}
                            </Text>
                        </TouchableOpacity>
                    ),
                }}
            />
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Avatar Section */}
                    <View style={styles.avatarSection}>
                        <TouchableOpacity onPress={handleAvatarPress} style={styles.avatarContainer}>
                            {user?.avatar ? (
                                <Image source={{ uri: user.avatar }} style={styles.avatar} />
                            ) : (
                                <View style={styles.avatarPlaceholder}>
                                    <Text style={styles.avatarText}>
                                        {firstName[0]?.toUpperCase()}{lastName[0]?.toUpperCase()}
                                    </Text>
                                </View>
                            )}
                            <View style={styles.cameraButton}>
                                <MaterialCommunityIcons name="camera" size={18} color="#FFFFFF" />
                            </View>
                        </TouchableOpacity>
                        <Text style={styles.changePhotoText}>Tap to change photo</Text>
                    </View>

                    {/* Form Section */}
                    <View style={styles.formSection}>
                        <Text style={styles.sectionTitle}>Personal Information</Text>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>First Name</Text>
                            <View style={styles.inputContainer}>
                                <MaterialCommunityIcons
                                    name="account-outline"
                                    size={20}
                                    color={lightTheme.textMuted}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.input}
                                    value={firstName}
                                    onChangeText={setFirstName}
                                    placeholder="Enter first name"
                                    placeholderTextColor={lightTheme.textMuted}
                                    autoCapitalize="words"
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Last Name</Text>
                            <View style={styles.inputContainer}>
                                <MaterialCommunityIcons
                                    name="account-outline"
                                    size={20}
                                    color={lightTheme.textMuted}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.input}
                                    value={lastName}
                                    onChangeText={setLastName}
                                    placeholder="Enter last name"
                                    placeholderTextColor={lightTheme.textMuted}
                                    autoCapitalize="words"
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Email</Text>
                            <View style={styles.inputContainer}>
                                <MaterialCommunityIcons
                                    name="email-outline"
                                    size={20}
                                    color={lightTheme.textMuted}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.input}
                                    value={email}
                                    onChangeText={setEmail}
                                    placeholder="Enter email address"
                                    placeholderTextColor={lightTheme.textMuted}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Phone Number</Text>
                            <View style={styles.inputContainer}>
                                <MaterialCommunityIcons
                                    name="phone-outline"
                                    size={20}
                                    color={lightTheme.textMuted}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.input}
                                    value={phone}
                                    onChangeText={setPhone}
                                    placeholder="Enter phone number"
                                    placeholderTextColor={lightTheme.textMuted}
                                    keyboardType="phone-pad"
                                />
                            </View>
                        </View>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.buttonSection}>
                        <Button
                            title={isSaving ? 'Saving...' : 'Save Changes'}
                            onPress={handleSave}
                            fullWidth
                            disabled={!hasChanges || isSaving}
                            loading={isSaving}
                        />
                        <Button
                            title="Cancel"
                            onPress={handleCancel}
                            variant="outline"
                            fullWidth
                            style={{ marginTop: spacing.md }}
                        />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: lightTheme.background,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: spacing['3xl'],
    },
    headerButton: {
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
    },
    saveButtonText: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.primary,
    },
    saveButtonTextDisabled: {
        color: lightTheme.textMuted,
    },
    avatarSection: {
        alignItems: 'center',
        paddingVertical: spacing.xl,
        backgroundColor: lightTheme.surface,
        borderBottomWidth: 1,
        borderBottomColor: lightTheme.border,
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
    },
    avatarPlaceholder: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: lightTheme.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: typography.fontSize['4xl'],
        fontWeight: typography.fontWeight.bold,
        color: '#FFFFFF',
    },
    cameraButton: {
        position: 'absolute',
        bottom: 4,
        right: 4,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: lightTheme.primary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: lightTheme.surface,
    },
    changePhotoText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.primary,
        marginTop: spacing.md,
    },
    formSection: {
        paddingHorizontal: spacing.base,
        paddingTop: spacing.xl,
    },
    sectionTitle: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.textSecondary,
        marginBottom: spacing.lg,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    inputGroup: {
        marginBottom: spacing.lg,
    },
    inputLabel: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.medium,
        color: lightTheme.text,
        marginBottom: spacing.sm,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: lightTheme.surface,
        borderWidth: 1,
        borderColor: lightTheme.border,
        borderRadius: borderRadius.lg,
        paddingHorizontal: spacing.base,
        ...shadows.sm,
    },
    inputIcon: {
        marginRight: spacing.sm,
    },
    input: {
        flex: 1,
        height: 52,
        fontSize: typography.fontSize.base,
        color: lightTheme.text,
    },
    buttonSection: {
        paddingHorizontal: spacing.base,
        paddingTop: spacing.xl,
    },
});
