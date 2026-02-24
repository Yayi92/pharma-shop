/**
 * PharmaShop Authentication Context
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '@/types';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<boolean>;
    loginWithPhone: (phone: string, otp: string) => Promise<boolean>;
    register: (userData: Partial<User>, password: string) => Promise<boolean>;
    logout: () => Promise<void>;
    updateProfile: (userData: Partial<User>) => Promise<void>;
    resetPassword: (email: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = '@pharma_shop_auth';

// Mock user for development
const mockUser: User = {
    id: 'user_001',
    email: 'test@example.com',
    phone: '+263771234567',
    firstName: 'John',
    lastName: 'Doe',
    role: 'user',
    addresses: [
        {
            id: 'addr_1',
            label: 'Home',
            street: '123 Main Street',
            city: 'Harare',
            province: 'Harare',
            postalCode: '00263',
            isDefault: true,
        },
    ],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
};

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Load saved user on mount
    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            const savedUser = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
            if (savedUser) {
                setUser(JSON.parse(savedUser));
            }
        } catch (error) {
            console.error('Failed to load user:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const saveUser = async (userData: User) => {
        try {
            await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
        } catch (error) {
            console.error('Failed to save user:', error);
        }
    };

    const login = async (email: string, password: string): Promise<boolean> => {
        try {
            setIsLoading(true);
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Mock validation
            if (email && password.length >= 6) {
                const loggedUser = { ...mockUser, email };
                setUser(loggedUser);
                await saveUser(loggedUser);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Login failed:', error);
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const loginWithPhone = async (phone: string, otp: string): Promise<boolean> => {
        try {
            setIsLoading(true);
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Mock OTP validation
            if (phone && otp.length === 6) {
                const loggedUser = { ...mockUser, phone };
                setUser(loggedUser);
                await saveUser(loggedUser);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Phone login failed:', error);
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (userData: Partial<User>, password: string): Promise<boolean> => {
        try {
            setIsLoading(true);
            await new Promise(resolve => setTimeout(resolve, 1000));

            if (userData.email && password.length >= 6) {
                const newUser: User = {
                    ...mockUser,
                    ...userData,
                    id: `user_${Date.now()}`,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };
                setUser(newUser);
                await saveUser(newUser);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Registration failed:', error);
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        try {
            await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
            setUser(null);
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const updateProfile = async (userData: Partial<User>) => {
        if (user) {
            const updatedUser = { ...user, ...userData, updatedAt: new Date() };
            setUser(updatedUser);
            await saveUser(updatedUser);
        }
    };

    const resetPassword = async (email: string): Promise<boolean> => {
        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            // Mock password reset - would send email in production
            return !!email;
        } catch (error) {
            console.error('Password reset failed:', error);
            return false;
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                isAuthenticated: !!user,
                login,
                loginWithPhone,
                register,
                logout,
                updateProfile,
                resetPassword,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;
