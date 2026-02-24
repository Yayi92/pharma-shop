/**
 * PharmaShop - Input Component
 */

import React, { useState } from 'react';
import {
    View,
    TextInput,
    Text,
    StyleSheet,
    TouchableOpacity,
    ViewStyle,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { lightTheme } from '@/constants/Colors';
import { borderRadius, spacing, typography, sizes } from '@/constants/Theme';

interface InputProps {
    label?: string;
    placeholder?: string;
    value: string;
    onChangeText: (text: string) => void;
    secureTextEntry?: boolean;
    keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
    autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
    error?: string;
    disabled?: boolean;
    multiline?: boolean;
    numberOfLines?: number;
    leftIcon?: string;
    rightIcon?: string;
    onRightIconPress?: () => void;
    style?: ViewStyle;
}

export function Input({
    label,
    placeholder,
    value,
    onChangeText,
    secureTextEntry = false,
    keyboardType = 'default',
    autoCapitalize = 'none',
    error,
    disabled = false,
    multiline = false,
    numberOfLines = 1,
    leftIcon,
    rightIcon,
    onRightIconPress,
    style,
}: InputProps) {
    const [isFocused, setIsFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const getBorderColor = () => {
        if (error) return lightTheme.error;
        if (isFocused) return lightTheme.primary;
        return lightTheme.border;
    };

    return (
        <View style={[styles.container, style]}>
            {label && <Text style={styles.label}>{label}</Text>}

            <View
                style={[
                    styles.inputContainer,
                    {
                        borderColor: getBorderColor(),
                        backgroundColor: disabled ? '#F3F4F6' : '#FFFFFF',
                    },
                    multiline && { height: 'auto', minHeight: sizes.input.height * numberOfLines },
                ]}
            >
                {leftIcon && (
                    <MaterialCommunityIcons
                        name={leftIcon as any}
                        size={20}
                        color={lightTheme.textSecondary}
                        style={styles.leftIcon}
                    />
                )}

                <TextInput
                    style={[
                        styles.input,
                        multiline && styles.multilineInput,
                    ]}
                    placeholder={placeholder}
                    placeholderTextColor="#9CA3AF"
                    value={value}
                    onChangeText={onChangeText}
                    secureTextEntry={secureTextEntry && !showPassword}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                    editable={!disabled}
                    multiline={multiline}
                    numberOfLines={numberOfLines}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                />

                {secureTextEntry && (
                    <TouchableOpacity
                        onPress={() => setShowPassword(!showPassword)}
                        style={styles.rightIconButton}
                    >
                        <MaterialCommunityIcons
                            name={showPassword ? 'eye-off' : 'eye'}
                            size={20}
                            color={lightTheme.textSecondary}
                        />
                    </TouchableOpacity>
                )}

                {rightIcon && !secureTextEntry && (
                    <TouchableOpacity
                        onPress={onRightIconPress}
                        style={styles.rightIconButton}
                        disabled={!onRightIconPress}
                    >
                        <MaterialCommunityIcons
                            name={rightIcon as any}
                            size={20}
                            color={lightTheme.textSecondary}
                        />
                    </TouchableOpacity>
                )}
            </View>

            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: spacing.base,
    },
    label: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.medium,
        color: lightTheme.text,
        marginBottom: spacing.sm,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        height: sizes.input.height,
        borderWidth: 1.5,
        borderRadius: borderRadius.base,
        paddingHorizontal: spacing.base,
    },
    input: {
        flex: 1,
        fontSize: typography.fontSize.base,
        color: lightTheme.text,
        paddingVertical: spacing.sm,
    },
    multilineInput: {
        textAlignVertical: 'top',
        paddingTop: spacing.md,
    },
    leftIcon: {
        marginRight: spacing.sm,
    },
    rightIconButton: {
        padding: spacing.xs,
        marginLeft: spacing.xs,
    },
    errorText: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.error,
        marginTop: spacing.xs,
    },
});

export default Input;
