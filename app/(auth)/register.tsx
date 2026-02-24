/**
 * PharmaShop - Register Screen
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';

export default function RegisterScreen() {
    const { register, isLoading } = useAuth();

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
    });
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const updateField = (field: string, value: string) => {
        setFormData({ ...formData, [field]: value });
        if (errors[field]) {
            setErrors({ ...errors, [field]: '' });
        }
    };

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.firstName.trim()) {
            newErrors.firstName = 'First name is required';
        }
        if (!formData.lastName.trim()) {
            newErrors.lastName = 'Last name is required';
        }
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Enter a valid email address';
        }
        if (!formData.phone.trim()) {
            newErrors.phone = 'Phone number is required';
        }
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }
        if (!acceptTerms) {
            newErrors.terms = 'You must accept the terms and conditions';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleRegister = async () => {
        if (!validateForm()) return;

        try {
            const success = await register({
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                phone: formData.phone,
                role: 'user',
                addresses: [],
            }, formData.password);

            if (success) {
                Alert.alert(
                    'Account Created',
                    'Your account has been created successfully!',
                    [{ text: 'OK', onPress: () => router.replace('/(tabs)') }]
                );
            } else {
                Alert.alert('Registration Failed', 'Please try again.');
            }
        } catch (error) {
            Alert.alert('Error', 'Something went wrong. Please try again.');
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.title}>Create Account</Text>
                        <Text style={styles.subtitle}>
                            Sign up to order medicines and manage your prescriptions
                        </Text>
                    </View>

                    {/* Form */}
                    <View style={styles.form}>
                        <View style={styles.row}>
                            <View style={styles.halfInput}>
                                <Input
                                    label="First Name"
                                    placeholder="John"
                                    value={formData.firstName}
                                    onChangeText={(v) => updateField('firstName', v)}
                                    autoCapitalize="words"
                                    leftIcon="account-outline"
                                    error={errors.firstName}
                                />
                            </View>
                            <View style={styles.halfInput}>
                                <Input
                                    label="Last Name"
                                    placeholder="Doe"
                                    value={formData.lastName}
                                    onChangeText={(v) => updateField('lastName', v)}
                                    autoCapitalize="words"
                                    error={errors.lastName}
                                />
                            </View>
                        </View>

                        <Input
                            label="Email Address"
                            placeholder="john.doe@example.com"
                            value={formData.email}
                            onChangeText={(v) => updateField('email', v)}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            leftIcon="email-outline"
                            error={errors.email}
                        />

                        <Input
                            label="Phone Number"
                            placeholder="+263 77 123 4567"
                            value={formData.phone}
                            onChangeText={(v) => updateField('phone', v)}
                            keyboardType="phone-pad"
                            leftIcon="phone-outline"
                            error={errors.phone}
                        />

                        <Input
                            label="Password"
                            placeholder="Create a strong password"
                            value={formData.password}
                            onChangeText={(v) => updateField('password', v)}
                            secureTextEntry
                            leftIcon="lock-outline"
                            error={errors.password}
                        />

                        <Input
                            label="Confirm Password"
                            placeholder="Confirm your password"
                            value={formData.confirmPassword}
                            onChangeText={(v) => updateField('confirmPassword', v)}
                            secureTextEntry
                            leftIcon="lock-check-outline"
                            error={errors.confirmPassword}
                        />

                        {/* Terms & Conditions */}
                        <TouchableOpacity
                            style={styles.termsContainer}
                            onPress={() => setAcceptTerms(!acceptTerms)}
                        >
                            <MaterialCommunityIcons
                                name={acceptTerms ? 'checkbox-marked' : 'checkbox-blank-outline'}
                                size={22}
                                color={acceptTerms ? lightTheme.primary : lightTheme.textSecondary}
                            />
                            <Text style={styles.termsText}>
                                I agree to the{' '}
                                <Text style={styles.termsLink}>Terms of Service</Text>
                                {' '}and{' '}
                                <Text style={styles.termsLink}>Privacy Policy</Text>
                            </Text>
                        </TouchableOpacity>
                        {errors.terms && (
                            <Text style={styles.errorText}>{errors.terms}</Text>
                        )}

                        <Button
                            title="Create Account"
                            onPress={handleRegister}
                            loading={isLoading}
                            fullWidth
                            style={{ marginTop: spacing.lg }}
                            icon={<MaterialCommunityIcons name="account-plus" size={20} color="#FFFFFF" />}
                        />
                    </View>

                    {/* Login Link */}
                    <View style={styles.loginContainer}>
                        <Text style={styles.loginText}>Already have an account? </Text>
                        <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                            <Text style={styles.loginLink}>Login</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: lightTheme.background,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.lg,
    },
    header: {
        marginBottom: spacing.xl,
    },
    title: {
        fontSize: typography.fontSize['2xl'],
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
    },
    subtitle: {
        fontSize: typography.fontSize.base,
        color: lightTheme.textSecondary,
        marginTop: spacing.sm,
        lineHeight: 22,
    },
    form: {},
    row: {
        flexDirection: 'row',
        marginHorizontal: -spacing.xs,
    },
    halfInput: {
        flex: 1,
        marginHorizontal: spacing.xs,
    },
    termsContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginTop: spacing.sm,
    },
    termsText: {
        flex: 1,
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
        marginLeft: spacing.sm,
        lineHeight: 20,
    },
    termsLink: {
        color: lightTheme.primary,
        fontWeight: typography.fontWeight.medium,
    },
    errorText: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.error,
        marginTop: spacing.xs,
        marginLeft: spacing['2xl'] + spacing.sm,
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: spacing.xl,
        paddingBottom: spacing.xl,
    },
    loginText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
    },
    loginLink: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.primary,
        fontWeight: typography.fontWeight.semibold,
    },
});
