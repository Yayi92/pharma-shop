/**
 * PharmaShop - Forgot Password Screen
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack, router } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function ForgotPasswordScreen() {
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async () => {
        if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
            Alert.alert('Invalid Email', 'Please enter a valid email address.');
            return;
        }

        setIsSubmitting(true);
        await new Promise(resolve => setTimeout(resolve, 1500));
        setIsSubmitting(false);
        setSubmitted(true);
    };

    return (
        <>
            <Stack.Screen
                options={{
                    title: 'Reset Password',
                    headerBackTitle: 'Login',
                }}
            />
            <SafeAreaView style={styles.container} edges={['bottom']}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.keyboardView}
                >
                    <ScrollView
                        contentContainerStyle={styles.content}
                        showsVerticalScrollIndicator={false}
                    >
                        <View style={styles.iconContainer}>
                            <MaterialCommunityIcons
                                name={submitted ? 'email-check-outline' : 'lock-reset'}
                                size={64}
                                color={lightTheme.primary}
                            />
                        </View>

                        {submitted ? (
                            <View style={styles.successContainer}>
                                <Text style={styles.title}>Check Your Email</Text>
                                <Text style={styles.description}>
                                    We've sent password reset instructions to{' '}
                                    <Text style={styles.emailHighlight}>{email}</Text>
                                </Text>
                                <Button
                                    title="Back to Login"
                                    onPress={() => router.back()}
                                    fullWidth
                                    style={{ marginTop: spacing.xl }}
                                />
                            </View>
                        ) : (
                            <>
                                <Text style={styles.title}>Forgot Password?</Text>
                                <Text style={styles.description}>
                                    Enter the email address associated with your account and we'll send
                                    you instructions to reset your password.
                                </Text>
                                <Input
                                    label="Email Address"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    leftIcon="email-outline"
                                />
                                <Button
                                    title="Send Reset Link"
                                    onPress={handleSubmit}
                                    loading={isSubmitting}
                                    fullWidth
                                    style={{ marginTop: spacing.md }}
                                />
                            </>
                        )}
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </>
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
    content: {
        padding: spacing.lg,
        paddingTop: spacing['2xl'],
    },
    iconContainer: {
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    title: {
        fontSize: typography.fontSize.xl,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
        textAlign: 'center',
        marginBottom: spacing.md,
    },
    description: {
        fontSize: typography.fontSize.base,
        color: lightTheme.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: spacing.xl,
    },
    emailHighlight: {
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.primary,
    },
    successContainer: {
        alignItems: 'center',
    },
});
