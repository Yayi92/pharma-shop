/**
 * PharmaShop - Pharmacist Chat Screen
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack } from 'expo-router';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'pharmacist';
    time: string;
}

const initialMessages: Message[] = [
    { id: '1', text: 'Hello! Welcome to PharmaShop. How can I help you today?', sender: 'pharmacist', time: '10:00 AM' },
];

export default function ChatScreen() {
    const [messages, setMessages] = useState<Message[]>(initialMessages);
    const [input, setInput] = useState('');

    const handleSend = () => {
        if (!input.trim()) return;

        const userMessage: Message = {
            id: String(Date.now()),
            text: input.trim(),
            sender: 'user',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');

        // Mock pharmacist reply
        setTimeout(() => {
            const reply: Message = {
                id: String(Date.now() + 1),
                text: 'Thank you for your message. A pharmacist will respond shortly. Our operating hours are Mon-Sat 8AM-6PM.',
                sender: 'pharmacist',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
            setMessages(prev => [...prev, reply]);
        }, 1500);
    };

    const renderMessage = ({ item }: { item: Message }) => (
        <View style={[styles.messageRow, item.sender === 'user' && styles.messageRowUser]}>
            {item.sender === 'pharmacist' && (
                <View style={styles.avatar}>
                    <MaterialCommunityIcons name="doctor" size={20} color={lightTheme.primary} />
                </View>
            )}
            <View style={[styles.bubble, item.sender === 'user' ? styles.bubbleUser : styles.bubblePharmacist]}>
                <Text style={[styles.messageText, item.sender === 'user' && styles.messageTextUser]}>{item.text}</Text>
                <Text style={[styles.messageTime, item.sender === 'user' && styles.messageTimeUser]}>{item.time}</Text>
            </View>
        </View>
    );

    return (
        <>
            <Stack.Screen options={{ title: 'Ask a Pharmacist', headerBackTitle: 'Home' }} />
            <SafeAreaView style={styles.container} edges={['bottom']}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.keyboardView}
                    keyboardVerticalOffset={90}
                >
                    <FlatList
                        data={messages}
                        renderItem={renderMessage}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.messageList}
                        showsVerticalScrollIndicator={false}
                    />
                    <View style={styles.inputBar}>
                        <TextInput
                            style={styles.textInput}
                            placeholder="Type a message..."
                            placeholderTextColor={lightTheme.textMuted}
                            value={input}
                            onChangeText={setInput}
                            multiline
                        />
                        <TouchableOpacity style={styles.sendButton} onPress={handleSend} disabled={!input.trim()}>
                            <MaterialCommunityIcons
                                name="send"
                                size={22}
                                color={input.trim() ? '#FFFFFF' : lightTheme.textMuted}
                            />
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: lightTheme.background },
    keyboardView: { flex: 1 },
    messageList: { padding: spacing.base, paddingBottom: spacing.md },
    messageRow: { flexDirection: 'row', marginBottom: spacing.md, alignItems: 'flex-end' },
    messageRowUser: { justifyContent: 'flex-end' },
    avatar: {
        width: 32, height: 32, borderRadius: 16,
        backgroundColor: `${lightTheme.primary}15`,
        justifyContent: 'center', alignItems: 'center',
        marginRight: spacing.sm,
    },
    bubble: { maxWidth: '75%', padding: spacing.md, borderRadius: borderRadius.lg },
    bubblePharmacist: {
        backgroundColor: lightTheme.surface,
        borderBottomLeftRadius: 4,
        ...shadows.sm,
    },
    bubbleUser: {
        backgroundColor: lightTheme.primary,
        borderBottomRightRadius: 4,
    },
    messageText: { fontSize: typography.fontSize.base, color: lightTheme.text, lineHeight: 22 },
    messageTextUser: { color: '#FFFFFF' },
    messageTime: { fontSize: typography.fontSize.xs, color: lightTheme.textMuted, marginTop: spacing.xs, alignSelf: 'flex-end' },
    messageTimeUser: { color: 'rgba(255,255,255,0.7)' },
    inputBar: {
        flexDirection: 'row', alignItems: 'flex-end',
        padding: spacing.sm, paddingHorizontal: spacing.base,
        backgroundColor: lightTheme.surface,
        borderTopWidth: 1, borderTopColor: lightTheme.border,
    },
    textInput: {
        flex: 1, backgroundColor: lightTheme.surfaceVariant,
        borderRadius: borderRadius.lg, paddingHorizontal: spacing.base,
        paddingVertical: spacing.sm, fontSize: typography.fontSize.base,
        color: lightTheme.text, maxHeight: 100, marginRight: spacing.sm,
    },
    sendButton: {
        width: 44, height: 44, borderRadius: 22,
        backgroundColor: lightTheme.primary,
        justifyContent: 'center', alignItems: 'center',
    },
});
