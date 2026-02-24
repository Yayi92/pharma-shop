/**
 * PharmaShop - Login Screen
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

type LoginMethod = 'email' | 'phone';

export default function LoginScreen() {
    const { login, loginWithPhone, isLoading } = useAuth();

    const [loginMethod, setLoginMethod] = useState<LoginMethod>('email');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (loginMethod === 'email') {
            if (!email.trim()) {
                newErrors.email = 'Email is required';
            } else if (!/\S+@\S+\.\S+/.test(email)) {
                newErrors.email = 'Enter a valid email address';
            }
            if (!password) {
                newErrors.password = 'Password is required';
            } else if (password.length < 6) {
                newErrors.password = 'Password must be at least 6 characters';
            }
        } else {
            if (!phone.trim()) {
                newErrors.phone = 'Phone number is required';
            } else if (!/^\+?[0-9]{10,}$/.test(phone.replace(/\s/g, ''))) {
                newErrors.phone = 'Enter a valid phone number';
            }
            if (!otp.trim()) {
                newErrors.otp = 'OTP is required';
            } else if (otp.length !== 6) {
                newErrors.otp = 'OTP must be 6 digits';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleLogin = async () => {
        if (!validateForm()) return;

        try {
            let success = false;

            if (loginMethod === 'email') {
                success = await login(email, password);
            } else {
                success = await loginWithPhone(phone, otp);
            }

            if (success) {
                router.replace('/(tabs)');
            } else {
                Alert.alert('Login Failed', 'Invalid credentials. Please try again.');
            }
        } catch (error) {
            Alert.alert('Error', 'Something went wrong. Please try again.');
        }
    };

    const handleSendOTP = () => {
        if (!phone.trim() || !/^\+?[0-9]{10,}$/.test(phone.replace(/\s/g, ''))) {
            setErrors({ ...errors, phone: 'Enter a valid phone number' });
            return;
        }

        // Mock OTP send
        Alert.alert('OTP Sent', 'A verification code has been sent to your phone.');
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
                    {/* Logo */}
                    <View style={styles.logoContainer}>
                        <View style={styles.logoBg}>
                            <MaterialCommunityIcons name="pill" size={48} color="#FFFFFF" />
                        </View>
                        <Text style={styles.appName}>PharmaShop</Text>
                        <Text style={styles.tagline}>Your Health, Our Priority</Text>
                    </View>

                    {/* Login Method Toggle */}
                    <View style={styles.methodToggle}>
                        <TouchableOpacity
                            style={[
                                styles.methodButton,
                                loginMethod === 'email' && styles.methodButtonActive,
                            ]}
                            onPress={() => setLoginMethod('email')}
                        >
                            <MaterialCommunityIcons
                                name="email-outline"
                                size={18}
                                color={loginMethod === 'email' ? '#FFFFFF' : lightTheme.textSecondary}
                            />
                            <Text
                                style={[
                                    styles.methodButtonText,
                                    loginMethod === 'email' && styles.methodButtonTextActive,
                                ]}
                            >
                                Email
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[
                                styles.methodButton,
                                loginMethod === 'phone' && styles.methodButtonActive,
                            ]}
                            onPress={() => setLoginMethod('phone')}
                        >
                            <MaterialCommunityIcons
                                name="phone-outline"
                                size={18}
                                color={loginMethod === 'phone' ? '#FFFFFF' : lightTheme.textSecondary}
                            />
                            <Text
                                style={[
                                    styles.methodButtonText,
                                    loginMethod === 'phone' && styles.methodButtonTextActive,
                                ]}
                            >
                                Phone
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Login Form */}
                    <View style={styles.form}>
                        {loginMethod === 'email' ? (
                            <>
                                <Input
                                    label="Email Address"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    leftIcon="email-outline"
                                    error={errors.email}
                                />
                                <Input
                                    label="Password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry
                                    leftIcon="lock-outline"
                                    error={errors.password}
                                />
                                <TouchableOpacity
                                    style={styles.forgotPassword}
                                    onPress={() => router.push('/(auth)/forgot-password')}
                                >
                                    <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                                </TouchableOpacity>
                            </>
                        ) : (
                            <>
                                <Input
                                    label="Phone Number"
                                    placeholder="+263 77 123 4567"
                                    value={phone}
                                    onChangeText={setPhone}
                                    keyboardType="phone-pad"
                                    leftIcon="phone-outline"
                                    error={errors.phone}
                                />
                                <View style={styles.otpContainer}>
                                    <View style={styles.otpInputWrapper}>
                                        <Input
                                            label="OTP Code"
                                            placeholder="Enter 6-digit code"
                                            value={otp}
                                            onChangeText={setOtp}
                                            keyboardType="numeric"
                                            leftIcon="shield-key-outline"
                                            error={errors.otp}
                                        />
                                    </View>
                                    <TouchableOpacity
                                        style={styles.sendOtpButton}
                                        onPress={handleSendOTP}
                                    >
                                        <Text style={styles.sendOtpText}>Send OTP</Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}

                        <Button
                            title="Login"
                            onPress={handleLogin}
                            loading={isLoading}
                            fullWidth
                            icon={<MaterialCommunityIcons name="login" size={20} color="#FFFFFF" />}
                        />
                    </View>

                    {/* Divider */}
                    <View style={styles.divider}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>or continue with</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    {/* Social Login */}
                    <View style={styles.socialButtons}>
                        <TouchableOpacity style={styles.socialButton}>
                            <MaterialCommunityIcons name="google" size={24} color="#EA4335" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.socialButton}>
                            <MaterialCommunityIcons name="apple" size={24} color="#000000" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.socialButton}>
                            <MaterialCommunityIcons name="facebook" size={24} color="#1877F2" />
                        </TouchableOpacity>
                    </View>

                    {/* Register Link */}
                    <View style={styles.registerContainer}>
                        <Text style={styles.registerText}>Don't have an account? </Text>
                        <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                            <Text style={styles.registerLink}>Sign Up</Text>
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
        paddingTop: spacing.xl,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: spacing['2xl'],
    },
    logoBg: {
        width: 88,
        height: 88,
        borderRadius: 24,
        backgroundColor: lightTheme.primary,
        justifyContent: 'center',
        alignItems: 'center',
        ...shadows.lg,
    },
    appName: {
        fontSize: typography.fontSize['2xl'],
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.primary,
        marginTop: spacing.md,
    },
    tagline: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
        marginTop: spacing.xs,
    },
    methodToggle: {
        flexDirection: 'row',
        backgroundColor: lightTheme.surfaceVariant,
        borderRadius: borderRadius.lg,
        padding: spacing.xs,
        marginBottom: spacing.xl,
    },
    methodButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing.md,
        borderRadius: borderRadius.md,
    },
    methodButtonActive: {
        backgroundColor: lightTheme.primary,
        ...shadows.sm,
    },
    methodButtonText: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.medium,
        color: lightTheme.textSecondary,
        marginLeft: spacing.sm,
    },
    methodButtonTextActive: {
        color: '#FFFFFF',
    },
    form: {
        marginBottom: spacing.xl,
    },
    forgotPassword: {
        alignSelf: 'flex-end',
        marginBottom: spacing.lg,
    },
    forgotPasswordText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.primary,
        fontWeight: typography.fontWeight.medium,
    },
    otpContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
    },
    otpInputWrapper: {
        flex: 1,
        marginRight: spacing.sm,
    },
    sendOtpButton: {
        backgroundColor: `${lightTheme.primary}15`,
        paddingHorizontal: spacing.base,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: borderRadius.base,
        marginBottom: spacing.base,
    },
    sendOtpText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.primary,
        fontWeight: typography.fontWeight.semibold,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: lightTheme.border,
    },
    dividerText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textMuted,
        marginHorizontal: spacing.md,
    },
    socialButtons: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: spacing.xl,
    },
    socialButton: {
        width: 56,
        height: 56,
        borderRadius: borderRadius.lg,
        backgroundColor: lightTheme.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: spacing.sm,
        borderWidth: 1,
        borderColor: lightTheme.border,
        ...shadows.sm,
    },
    registerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    registerText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
    },
    registerLink: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.primary,
        fontWeight: typography.fontWeight.semibold,
    },
});
