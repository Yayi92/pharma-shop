/**
 * PharmaShop - Help & Support Screen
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

const faqItems = [
    { q: 'How do I upload a prescription?', a: 'Go to Home > Upload Rx or use the camera icon in the search bar to take a photo of your prescription.' },
    { q: 'What are the delivery hours?', a: 'We deliver Monday to Saturday from 8 AM to 6 PM. Same-day delivery is available for orders placed before 2 PM.' },
    { q: 'How do I track my order?', a: 'Go to Profile > My Orders to view real-time tracking of all your orders.' },
    { q: 'What payment methods are accepted?', a: 'We accept EcoCash, OneMoney, ZIPIT, Visa, and MasterCard.' },
    { q: 'Can I return or exchange items?', a: 'Items can be returned within 7 days if unopened. Prescription medications cannot be returned.' },
];

const contactOptions = [
    { icon: 'phone', label: 'Call Us', detail: '+263 242 123 456', color: '#16A34A', action: () => Linking.openURL('tel:+263242123456') },
    { icon: 'whatsapp', label: 'WhatsApp', detail: '+263 77 123 4567', color: '#25D366', action: () => Linking.openURL('https://wa.me/263771234567') },
    { icon: 'email-outline', label: 'Email', detail: 'support@pharmashop.co.zw', color: '#2563EB', action: () => Linking.openURL('mailto:support@pharmashop.co.zw') },
];

export default function SupportScreen() {
    const [expanded, setExpanded] = React.useState<number | null>(null);

    return (
        <>
            <Stack.Screen options={{ title: 'Help & Support', headerBackTitle: 'Profile' }} />
            <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Contact */}
                <Text style={styles.sectionTitle}>Contact Us</Text>
                <View style={styles.contactRow}>
                    {contactOptions.map((opt, i) => (
                        <TouchableOpacity key={i} style={styles.contactCard} onPress={opt.action}>
                            <View style={[styles.contactIcon, { backgroundColor: `${opt.color}15` }]}>
                                <MaterialCommunityIcons name={opt.icon as any} size={24} color={opt.color} />
                            </View>
                            <Text style={styles.contactLabel}>{opt.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* FAQs */}
                <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
                <View style={styles.faqCard}>
                    {faqItems.map((item, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[styles.faqItem, index < faqItems.length - 1 && styles.faqBorder]}
                            onPress={() => setExpanded(expanded === index ? null : index)}
                        >
                            <View style={styles.faqHeader}>
                                <Text style={styles.faqQuestion}>{item.q}</Text>
                                <MaterialCommunityIcons
                                    name={expanded === index ? 'chevron-up' : 'chevron-down'}
                                    size={22}
                                    color={lightTheme.textMuted}
                                />
                            </View>
                            {expanded === index && (
                                <Text style={styles.faqAnswer}>{item.a}</Text>
                            )}
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: lightTheme.background },
    content: { padding: spacing.base, paddingBottom: spacing['3xl'] },
    sectionTitle: {
        fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold,
        color: lightTheme.textSecondary, marginBottom: spacing.md, marginTop: spacing.lg,
        textTransform: 'uppercase', letterSpacing: 0.5,
    },
    contactRow: { flexDirection: 'row', justifyContent: 'space-between' },
    contactCard: {
        flex: 1, alignItems: 'center',
        backgroundColor: lightTheme.surface, borderRadius: borderRadius.lg,
        padding: spacing.base, marginHorizontal: spacing.xs,
        ...shadows.sm,
    },
    contactIcon: {
        width: 48, height: 48, borderRadius: borderRadius.md,
        justifyContent: 'center', alignItems: 'center',
    },
    contactLabel: {
        fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.medium,
        color: lightTheme.text, marginTop: spacing.sm,
    },
    faqCard: {
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        ...shadows.sm,
    },
    faqItem: { padding: spacing.base },
    faqBorder: { borderBottomWidth: 1, borderBottomColor: lightTheme.divider },
    faqHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    faqQuestion: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.medium, color: lightTheme.text, flex: 1, marginRight: spacing.sm },
    faqAnswer: { fontSize: typography.fontSize.sm, color: lightTheme.textSecondary, lineHeight: 22, marginTop: spacing.md },
});
