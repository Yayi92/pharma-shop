/**
 * PharmaShop - Checkout Screen with Paynow Payment Integration
 */

import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    Modal,
    TextInput,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';

import { lightTheme } from '@/constants/Colors';
import { spacing, borderRadius, typography, shadows } from '@/constants/Theme';
import { PAYNOW_CURRENCY } from '@/constants/paynow';
import { Button } from '@/components/ui/Button';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { PaymentMethod } from '@/types';
import {
    initiateWebPayment,
    initiateMobilePayment,
    pollPaymentStatus,
    isPaymentSuccessful,
    isMobilePaymentMethod,
    generateOrderReference,
    PaynowTransactionStatus,
} from '@/services/paynow';

type DeliveryType = 'delivery' | 'pickup';

type PaymentModalState =
    | { visible: false }
    | { visible: true; stage: 'processing'; message: string }
    | { visible: true; stage: 'waiting'; message: string; instructions?: string }
    | { visible: true; stage: 'success'; message: string; reference?: string }
    | { visible: true; stage: 'failed'; message: string };

const paymentMethods: { id: PaymentMethod; name: string; icon: string; color: string; description: string }[] = [
    { id: 'ecocash', name: 'EcoCash', icon: 'cellphone', color: '#00A651', description: 'Pay with EcoCash mobile money' },
    { id: 'onemoney', name: 'OneMoney', icon: 'cellphone-wireless', color: '#E31837', description: 'Pay with OneMoney mobile money' },
    { id: 'zipit', name: 'ZIPIT', icon: 'bank-transfer', color: '#003399', description: 'Bank transfer via ZIPIT' },
    { id: 'visa', name: 'Visa', icon: 'credit-card', color: '#1A1F71', description: 'Pay with Visa card' },
    { id: 'mastercard', name: 'MasterCard', icon: 'credit-card-outline', color: '#EB001B', description: 'Pay with MasterCard' },
];

export default function CheckoutScreen() {
    const { cart, clearCart, setDeliveryFee } = useCart();
    const { user } = useAuth();

    const [deliveryType, setDeliveryType] = useState<DeliveryType>('delivery');
    const [selectedAddress, setSelectedAddress] = useState(user?.addresses?.[0]);
    const [selectedPayment, setSelectedPayment] = useState<PaymentMethod | null>(null);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [modalState, setModalState] = useState<PaymentModalState>({ visible: false });

    // Ref to cancel polling when user dismisses
    const cancelPollingRef = useRef<(() => void) | null>(null);

    // Update delivery fee based on delivery type
    React.useEffect(() => {
        setDeliveryFee(deliveryType === 'delivery' ? 5.00 : 0);
    }, [deliveryType]);

    const isMobileMethod = selectedPayment ? isMobilePaymentMethod(selectedPayment) : false;

    // ─── Validate Phone Number ──────────────────────────────
    const isValidPhone = (phone: string): boolean => {
        // Zimbabwe phone: 07XXXXXXXX (10 digits) or +2637XXXXXXXX
        const cleaned = phone.replace(/\s|-/g, '');
        return /^(0[71]\d{8}|\+2637[1-9]\d{7})$/.test(cleaned);
    };

    // ─── Handle Place Order ─────────────────────────────────
    const handlePlaceOrder = async () => {
        if (!selectedPayment) {
            Alert.alert('Payment Required', 'Please select a payment method.');
            return;
        }

        if (deliveryType === 'delivery' && !selectedAddress) {
            Alert.alert('Address Required', 'Please add a delivery address.');
            return;
        }

        if (isMobileMethod && !isValidPhone(phoneNumber)) {
            Alert.alert(
                'Invalid Phone Number',
                'Please enter a valid Zimbabwe phone number (e.g. 0771234567).'
            );
            return;
        }

        setIsProcessing(true);
        const reference = generateOrderReference();
        const email = user?.email || 'customer@pharmashop.co.zw';
        const orderDescription = `PharmaShop Order - ${cart.items.length} item(s)`;

        try {
            if (isMobileMethod) {
                await handleMobilePayment(reference, email, orderDescription);
            } else {
                await handleWebPayment(reference, email, orderDescription);
            }
        } catch (error) {
            setModalState({
                visible: true,
                stage: 'failed',
                message: error instanceof Error ? error.message : 'An unexpected error occurred.',
            });
        } finally {
            setIsProcessing(false);
        }
    };

    // ─── Mobile Money Payment (EcoCash / OneMoney) ──────────
    const handleMobilePayment = async (reference: string, email: string, description: string) => {
        setModalState({
            visible: true,
            stage: 'processing',
            message: 'Initiating payment...',
        });

        const response = await initiateMobilePayment({
            reference,
            amount: cart.total,
            email,
            phone: phoneNumber.replace(/\s|-/g, ''),
            method: selectedPayment as 'ecocash' | 'onemoney',
            additionalInfo: description,
        });

        if (response.status !== 'Ok' || !response.pollurl) {
            setModalState({
                visible: true,
                stage: 'failed',
                message: response.error || 'Failed to initiate payment. Please try again.',
            });
            return;
        }

        // Show waiting state with instructions
        setModalState({
            visible: true,
            stage: 'waiting',
            message: 'Waiting for payment confirmation...',
            instructions: response.instructions || 'Please check your phone and authorize the payment.',
        });

        // Start polling for payment status
        const { promise, cancel } = pollPaymentStatus(response.pollurl, (statusUpdate) => {
            // Update modal message with latest status
            if (statusUpdate.status === 'Sent') {
                setModalState(prev =>
                    prev.visible ? {
                        ...prev,
                        message: 'Payment request sent to your phone...',
                    } : prev
                );
            }
        });

        cancelPollingRef.current = cancel;

        const finalStatus = await promise;
        cancelPollingRef.current = null;

        if (isPaymentSuccessful(finalStatus.status)) {
            handlePaymentSuccess(reference, finalStatus.paynowreference);
        } else {
            setModalState({
                visible: true,
                stage: 'failed',
                message: getFailureMessage(finalStatus.status),
            });
        }
    };

    // ─── Web Payment (Visa / MasterCard / ZIPIT) ────────────
    const handleWebPayment = async (reference: string, email: string, description: string) => {
        setModalState({
            visible: true,
            stage: 'processing',
            message: 'Connecting to payment gateway...',
        });

        const response = await initiateWebPayment({
            reference,
            amount: cart.total,
            email,
            additionalInfo: description,
        });

        if (response.status !== 'Ok' || !response.browserurl) {
            setModalState({
                visible: true,
                stage: 'failed',
                message: response.error || 'Failed to initiate payment. Please try again.',
            });
            return;
        }

        // Close modal before opening browser
        setModalState({ visible: false });

        // Open Paynow payment page in in-app browser
        const result = await WebBrowser.openBrowserAsync(response.browserurl);

        if (result.type === 'cancel') {
            // User closed browser — check if payment was completed
            if (response.pollurl) {
                setModalState({
                    visible: true,
                    stage: 'processing',
                    message: 'Checking payment status...',
                });

                const { promise, cancel } = pollPaymentStatus(response.pollurl);
                cancelPollingRef.current = cancel;
                const finalStatus = await promise;
                cancelPollingRef.current = null;

                if (isPaymentSuccessful(finalStatus.status)) {
                    handlePaymentSuccess(reference, finalStatus.paynowreference);
                } else {
                    setModalState({
                        visible: true,
                        stage: 'failed',
                        message: 'Payment was not completed. Please try again.',
                    });
                }
            }
        } else {
            // Browser dismissed normally — poll for result
            if (response.pollurl) {
                setModalState({
                    visible: true,
                    stage: 'processing',
                    message: 'Verifying payment...',
                });

                const { promise, cancel } = pollPaymentStatus(response.pollurl);
                cancelPollingRef.current = cancel;
                const finalStatus = await promise;
                cancelPollingRef.current = null;

                if (isPaymentSuccessful(finalStatus.status)) {
                    handlePaymentSuccess(reference, finalStatus.paynowreference);
                } else {
                    setModalState({
                        visible: true,
                        stage: 'failed',
                        message: getFailureMessage(finalStatus.status),
                    });
                }
            }
        }
    };

    // ─── Payment Success ────────────────────────────────────
    const handlePaymentSuccess = (reference: string, paynowRef?: string) => {
        setModalState({
            visible: true,
            stage: 'success',
            message: 'Payment successful! Your order has been placed.',
            reference: paynowRef || reference,
        });
    };

    const handleSuccessDismiss = () => {
        setModalState({ visible: false });
        clearCart();
        router.replace('/(tabs)');
    };

    const handleRetry = () => {
        setModalState({ visible: false });
    };

    const handleCancelPayment = () => {
        if (cancelPollingRef.current) {
            cancelPollingRef.current();
            cancelPollingRef.current = null;
        }
        setModalState({ visible: false });
        setIsProcessing(false);
    };

    // ─── Failure Messages ───────────────────────────────────
    const getFailureMessage = (status: PaynowTransactionStatus): string => {
        switch (status) {
            case 'Cancelled':
                return 'Payment was cancelled. Please try again.';
            case 'Failed':
                return 'Payment failed. Please check your balance and try again.';
            case 'Refunded':
                return 'Payment was refunded.';
            default:
                return 'Payment could not be completed. Please try again.';
        }
    };

    // ─── Render ─────────────────────────────────────────────
    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Delivery Type */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Delivery Method</Text>
                    <View style={styles.deliveryOptions}>
                        <TouchableOpacity
                            style={[
                                styles.deliveryOption,
                                deliveryType === 'delivery' && styles.deliveryOptionActive,
                            ]}
                            onPress={() => setDeliveryType('delivery')}
                        >
                            <MaterialCommunityIcons
                                name="truck-delivery"
                                size={28}
                                color={deliveryType === 'delivery' ? lightTheme.primary : lightTheme.textSecondary}
                            />
                            <Text style={[
                                styles.deliveryOptionText,
                                deliveryType === 'delivery' && styles.deliveryOptionTextActive,
                            ]}>
                                Home Delivery
                            </Text>
                            <Text style={styles.deliveryOptionPrice}>{PAYNOW_CURRENCY} 5.00</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.deliveryOption,
                                deliveryType === 'pickup' && styles.deliveryOptionActive,
                            ]}
                            onPress={() => setDeliveryType('pickup')}
                        >
                            <MaterialCommunityIcons
                                name="store"
                                size={28}
                                color={deliveryType === 'pickup' ? lightTheme.primary : lightTheme.textSecondary}
                            />
                            <Text style={[
                                styles.deliveryOptionText,
                                deliveryType === 'pickup' && styles.deliveryOptionTextActive,
                            ]}>
                                Store Pickup
                            </Text>
                            <Text style={styles.deliveryOptionPrice}>FREE</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Delivery Address */}
                {deliveryType === 'delivery' && (
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Delivery Address</Text>
                            <TouchableOpacity>
                                <Text style={styles.changeText}>Change</Text>
                            </TouchableOpacity>
                        </View>

                        {selectedAddress ? (
                            <View style={styles.addressCard}>
                                <View style={styles.addressIcon}>
                                    <MaterialCommunityIcons name="map-marker" size={24} color={lightTheme.primary} />
                                </View>
                                <View style={styles.addressContent}>
                                    <Text style={styles.addressLabel}>{selectedAddress.label}</Text>
                                    <Text style={styles.addressText}>
                                        {selectedAddress.street}, {selectedAddress.city}
                                    </Text>
                                    <Text style={styles.addressText}>{selectedAddress.province}</Text>
                                </View>
                                <MaterialCommunityIcons name="check-circle" size={22} color={lightTheme.primary} />
                            </View>
                        ) : (
                            <TouchableOpacity style={styles.addAddressButton}>
                                <MaterialCommunityIcons name="plus" size={24} color={lightTheme.primary} />
                                <Text style={styles.addAddressText}>Add Delivery Address</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                {/* Pickup Location */}
                {deliveryType === 'pickup' && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Pickup Location</Text>
                        <View style={styles.pickupCard}>
                            <View style={styles.addressIcon}>
                                <MaterialCommunityIcons name="store" size={24} color={lightTheme.primary} />
                            </View>
                            <View style={styles.addressContent}>
                                <Text style={styles.addressLabel}>PharmaShop Main Store</Text>
                                <Text style={styles.addressText}>123 Health Street, CBD</Text>
                                <Text style={styles.addressText}>Harare, Zimbabwe</Text>
                                <Text style={styles.pickupTime}>Available: Mon-Sat 8AM-6PM</Text>
                            </View>
                        </View>
                    </View>
                )}

                {/* Payment Method */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Payment Method</Text>
                    <View style={styles.paymentMethodNote}>
                        <MaterialCommunityIcons name="shield-check" size={16} color={lightTheme.primary} />
                        <Text style={styles.paymentMethodNoteText}>
                            Secured by Paynow Zimbabwe
                        </Text>
                    </View>
                    <View style={styles.paymentOptions}>
                        {paymentMethods.map((method) => (
                            <TouchableOpacity
                                key={method.id}
                                style={[
                                    styles.paymentOption,
                                    selectedPayment === method.id && styles.paymentOptionActive,
                                ]}
                                onPress={() => setSelectedPayment(method.id)}
                            >
                                <View style={[styles.paymentIcon, { backgroundColor: `${method.color}15` }]}>
                                    <MaterialCommunityIcons
                                        name={method.icon as any}
                                        size={24}
                                        color={method.color}
                                    />
                                </View>
                                <View style={styles.paymentInfo}>
                                    <Text style={styles.paymentName}>{method.name}</Text>
                                    <Text style={styles.paymentDescription}>{method.description}</Text>
                                </View>
                                {selectedPayment === method.id && (
                                    <MaterialCommunityIcons name="check-circle" size={20} color={lightTheme.primary} />
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Phone Number Input (for mobile money) */}
                {isMobileMethod && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Mobile Money Number</Text>
                        <View style={styles.phoneInputContainer}>
                            <View style={styles.phonePrefix}>
                                <Text style={styles.phonePrefixText}>🇿🇼</Text>
                            </View>
                            <TextInput
                                style={styles.phoneInput}
                                placeholder="e.g. 0771234567"
                                placeholderTextColor={lightTheme.textMuted}
                                value={phoneNumber}
                                onChangeText={setPhoneNumber}
                                keyboardType="phone-pad"
                                maxLength={12}
                            />
                            {phoneNumber.length > 0 && (
                                <View style={styles.phoneValidation}>
                                    <MaterialCommunityIcons
                                        name={isValidPhone(phoneNumber) ? 'check-circle' : 'alert-circle'}
                                        size={20}
                                        color={isValidPhone(phoneNumber) ? lightTheme.success : lightTheme.error}
                                    />
                                </View>
                            )}
                        </View>
                        <Text style={styles.phoneHint}>
                            {selectedPayment === 'ecocash'
                                ? 'Enter your EcoCash registered phone number'
                                : 'Enter your OneMoney registered phone number'
                            }
                        </Text>
                    </View>
                )}

                {/* Order Summary */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Summary</Text>
                    <View style={styles.summaryCard}>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Items ({cart.items.length})</Text>
                            <Text style={styles.summaryValue}>{PAYNOW_CURRENCY} {cart.subtotal.toFixed(2)}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Delivery</Text>
                            <Text style={styles.summaryValue}>
                                {cart.deliveryFee === 0 ? 'FREE' : `${PAYNOW_CURRENCY} ${cart.deliveryFee.toFixed(2)}`}
                            </Text>
                        </View>
                        {cart.discount > 0 && (
                            <View style={styles.summaryRow}>
                                <Text style={styles.summaryLabel}>Discount</Text>
                                <Text style={[styles.summaryValue, { color: lightTheme.success }]}>
                                    -{PAYNOW_CURRENCY} {cart.discount.toFixed(2)}
                                </Text>
                            </View>
                        )}
                        <View style={styles.divider} />
                        <View style={styles.summaryRow}>
                            <Text style={styles.totalLabel}>Total</Text>
                            <Text style={styles.totalValue}>{PAYNOW_CURRENCY} {cart.total.toFixed(2)}</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Place Order Button */}
            <View style={styles.bottomBar}>
                <View style={styles.totalContainer}>
                    <Text style={styles.bottomTotalLabel}>Total</Text>
                    <Text style={styles.bottomTotalValue}>{PAYNOW_CURRENCY} {cart.total.toFixed(2)}</Text>
                </View>
                <Button
                    title={isProcessing ? 'Processing...' : 'Pay Now'}
                    onPress={handlePlaceOrder}
                    loading={isProcessing}
                    disabled={!selectedPayment || isProcessing || (isMobileMethod && !isValidPhone(phoneNumber))}
                    style={styles.placeOrderButton}
                    icon={
                        !isProcessing && (
                            <MaterialCommunityIcons name="lock" size={18} color="#FFFFFF" />
                        )
                    }
                />
            </View>

            {/* Payment Status Modal */}
            <Modal
                visible={modalState.visible}
                transparent
                animationType="fade"
                onRequestClose={handleCancelPayment}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        {modalState.visible && modalState.stage === 'processing' && (
                            <>
                                <ActivityIndicator size="large" color={lightTheme.primary} />
                                <Text style={styles.modalTitle}>Processing Payment</Text>
                                <Text style={styles.modalMessage}>{modalState.message}</Text>
                            </>
                        )}

                        {modalState.visible && modalState.stage === 'waiting' && (
                            <>
                                <View style={styles.modalIconContainer}>
                                    <MaterialCommunityIcons name="cellphone" size={48} color={lightTheme.primary} />
                                </View>
                                <Text style={styles.modalTitle}>Check Your Phone</Text>
                                <Text style={styles.modalMessage}>{modalState.message}</Text>
                                {modalState.instructions && (
                                    <View style={styles.instructionsBox}>
                                        <Text style={styles.instructionsText}>{modalState.instructions}</Text>
                                    </View>
                                )}
                                <ActivityIndicator
                                    size="small"
                                    color={lightTheme.primary}
                                    style={{ marginTop: spacing.md }}
                                />
                                <TouchableOpacity
                                    style={styles.cancelButton}
                                    onPress={handleCancelPayment}
                                >
                                    <Text style={styles.cancelButtonText}>Cancel Payment</Text>
                                </TouchableOpacity>
                            </>
                        )}

                        {modalState.visible && modalState.stage === 'success' && (
                            <>
                                <View style={[styles.modalIconContainer, { backgroundColor: '#DCFCE7' }]}>
                                    <MaterialCommunityIcons name="check-circle" size={48} color="#16A34A" />
                                </View>
                                <Text style={styles.modalTitle}>Payment Successful!</Text>
                                <Text style={styles.modalMessage}>{modalState.message}</Text>
                                {modalState.reference && (
                                    <Text style={styles.referenceText}>
                                        Ref: {modalState.reference}
                                    </Text>
                                )}
                                <Button
                                    title="Continue Shopping"
                                    onPress={handleSuccessDismiss}
                                    fullWidth
                                    style={{ marginTop: spacing.lg }}
                                />
                            </>
                        )}

                        {modalState.visible && modalState.stage === 'failed' && (
                            <>
                                <View style={[styles.modalIconContainer, { backgroundColor: '#FEE2E2' }]}>
                                    <MaterialCommunityIcons name="close-circle" size={48} color="#DC2626" />
                                </View>
                                <Text style={styles.modalTitle}>Payment Failed</Text>
                                <Text style={styles.modalMessage}>{modalState.message}</Text>
                                <View style={styles.modalButtonRow}>
                                    <TouchableOpacity
                                        style={styles.modalSecondaryButton}
                                        onPress={handleCancelPayment}
                                    >
                                        <Text style={styles.modalSecondaryButtonText}>Cancel</Text>
                                    </TouchableOpacity>
                                    <Button
                                        title="Try Again"
                                        onPress={handleRetry}
                                        style={{ flex: 1, marginLeft: spacing.md }}
                                    />
                                </View>
                            </>
                        )}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: lightTheme.background,
    },
    content: {
        padding: spacing.base,
        paddingBottom: spacing['3xl'],
    },
    section: {
        marginBottom: spacing.xl,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    sectionTitle: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
        marginBottom: spacing.md,
    },
    changeText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.primary,
        fontWeight: typography.fontWeight.medium,
    },
    deliveryOptions: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    deliveryOption: {
        flex: 1,
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: lightTheme.border,
        ...shadows.sm,
    },
    deliveryOptionActive: {
        borderColor: lightTheme.primary,
        backgroundColor: `${lightTheme.primary}08`,
    },
    deliveryOptionText: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
        color: lightTheme.text,
        marginTop: spacing.sm,
    },
    deliveryOptionTextActive: {
        color: lightTheme.primary,
    },
    deliveryOptionPrice: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.textSecondary,
        marginTop: spacing.xs,
    },
    addressCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        ...shadows.sm,
    },
    pickupCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        ...shadows.sm,
    },
    addressIcon: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.md,
        backgroundColor: `${lightTheme.primary}15`,
        justifyContent: 'center',
        alignItems: 'center',
    },
    addressContent: {
        flex: 1,
        marginLeft: spacing.md,
    },
    addressLabel: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
    },
    addressText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
        marginTop: 2,
    },
    pickupTime: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.primary,
        marginTop: spacing.sm,
        fontWeight: typography.fontWeight.medium,
    },
    addAddressButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        borderWidth: 2,
        borderColor: lightTheme.border,
        borderStyle: 'dashed',
    },
    addAddressText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.primary,
        fontWeight: typography.fontWeight.medium,
        marginLeft: spacing.sm,
    },
    paymentMethodNote: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.md,
        marginTop: -spacing.sm,
    },
    paymentMethodNoteText: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.primary,
        marginLeft: spacing.xs,
        fontWeight: typography.fontWeight.medium,
    },
    paymentOptions: {},
    paymentOption: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        marginBottom: spacing.sm,
        borderWidth: 2,
        borderColor: lightTheme.border,
        ...shadows.sm,
    },
    paymentOptionActive: {
        borderColor: lightTheme.primary,
        backgroundColor: `${lightTheme.primary}08`,
    },
    paymentIcon: {
        width: 44,
        height: 44,
        borderRadius: borderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    paymentInfo: {
        flex: 1,
        marginLeft: spacing.md,
    },
    paymentName: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.medium,
        color: lightTheme.text,
    },
    paymentDescription: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.textSecondary,
        marginTop: 2,
    },
    // Phone number input
    phoneInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: lightTheme.border,
        overflow: 'hidden',
    },
    phonePrefix: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
        backgroundColor: lightTheme.surfaceVariant,
        borderRightWidth: 1,
        borderRightColor: lightTheme.border,
    },
    phonePrefixText: {
        fontSize: typography.fontSize.lg,
    },
    phoneInput: {
        flex: 1,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
        fontSize: typography.fontSize.base,
        color: lightTheme.text,
        fontWeight: typography.fontWeight.medium,
    },
    phoneValidation: {
        paddingHorizontal: spacing.md,
    },
    phoneHint: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.textSecondary,
        marginTop: spacing.sm,
        marginLeft: spacing.xs,
    },
    // Summary
    summaryCard: {
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        ...shadows.sm,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    summaryLabel: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
    },
    summaryValue: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.medium,
        color: lightTheme.text,
    },
    divider: {
        height: 1,
        backgroundColor: lightTheme.border,
        marginVertical: spacing.md,
    },
    totalLabel: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
    },
    totalValue: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.primary,
    },
    // Bottom bar
    bottomBar: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.base,
        backgroundColor: lightTheme.surface,
        borderTopWidth: 1,
        borderTopColor: lightTheme.border,
        ...shadows.lg,
    },
    totalContainer: {
        marginRight: spacing.lg,
    },
    bottomTotalLabel: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
    },
    bottomTotalValue: {
        fontSize: typography.fontSize.xl,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
    },
    placeOrderButton: {
        flex: 1,
    },
    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
    },
    modalContent: {
        backgroundColor: lightTheme.surface,
        borderRadius: borderRadius.xl,
        padding: spacing.xl,
        width: '100%',
        maxWidth: 400,
        alignItems: 'center',
        ...shadows.lg,
    },
    modalIconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: `${lightTheme.primary}15`,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    modalTitle: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
        color: lightTheme.text,
        marginTop: spacing.md,
        textAlign: 'center',
    },
    modalMessage: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
        marginTop: spacing.sm,
        textAlign: 'center',
        lineHeight: 20,
    },
    instructionsBox: {
        backgroundColor: `${lightTheme.primary}10`,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        marginTop: spacing.md,
        width: '100%',
    },
    instructionsText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.primary,
        textAlign: 'center',
        fontWeight: typography.fontWeight.medium,
    },
    referenceText: {
        fontSize: typography.fontSize.xs,
        color: lightTheme.textMuted,
        marginTop: spacing.sm,
        fontFamily: 'monospace',
    },
    cancelButton: {
        marginTop: spacing.lg,
        paddingVertical: spacing.sm,
    },
    cancelButtonText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.error,
        fontWeight: typography.fontWeight.medium,
    },
    modalButtonRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: spacing.lg,
        width: '100%',
    },
    modalSecondaryButton: {
        flex: 1,
        paddingVertical: spacing.md,
        alignItems: 'center',
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: lightTheme.border,
    },
    modalSecondaryButtonText: {
        fontSize: typography.fontSize.sm,
        color: lightTheme.textSecondary,
        fontWeight: typography.fontWeight.medium,
    },
});
