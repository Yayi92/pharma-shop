/**
 * PharmaShop - Auth Layout
 */

import { Stack } from 'expo-router';
import { lightTheme } from '@/constants/Colors';

export default function AuthLayout() {
    return (
        <Stack
            screenOptions={{
                headerStyle: {
                    backgroundColor: lightTheme.background,
                },
                headerTitleStyle: {
                    fontWeight: '600',
                    color: lightTheme.text,
                },
                headerShadowVisible: false,
                headerTintColor: lightTheme.primary,
            }}
        >
            <Stack.Screen
                name="login"
                options={{
                    headerTitle: 'Login',
                }}
            />
            <Stack.Screen
                name="register"
                options={{
                    headerTitle: 'Create Account',
                }}
            />
            <Stack.Screen
                name="forgot-password"
                options={{
                    headerTitle: 'Reset Password',
                }}
            />
        </Stack>
    );
}
