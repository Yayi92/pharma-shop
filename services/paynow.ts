/**
 * Paynow Zimbabwe Payment Service
 * 
 * Handles payment initiation and status polling for:
 * - Mobile money: EcoCash, OneMoney (via remotetransaction endpoint)
 * - Web payments: Visa, MasterCard, ZIPIT (via initiatetransaction endpoint)
 * 
 * API Docs: https://developers.paynow.co.zw
 */

import {
    PAYNOW_INTEGRATION_ID,
    PAYNOW_INTEGRATION_KEY,
    PAYNOW_INITIATE_URL,
    PAYNOW_MOBILE_URL,
    PAYNOW_RESULT_URL,
    PAYNOW_RETURN_URL,
    POLL_INTERVAL_MS,
    POLL_MAX_ATTEMPTS,
} from '@/constants/paynow';

// ─── Types ──────────────────────────────────────────────

export interface PaynowPaymentRequest {
    reference: string;       // Unique order reference
    amount: number;          // Payment amount
    email: string;           // Customer email
    additionalInfo?: string; // Order description
}

export interface PaynowMobileRequest extends PaynowPaymentRequest {
    phone: string;           // Customer phone number (e.g. 0771234567)
    method: 'ecocash' | 'onemoney';
}

export interface PaynowResponse {
    status: 'Ok' | 'Error';
    browserurl?: string;     // URL to redirect customer (web payments)
    pollurl?: string;        // URL to poll for payment status
    hash?: string;
    error?: string;
}

export interface PaynowMobileResponse {
    status: 'Ok' | 'Error';
    paynowreference?: string;
    pollurl?: string;
    instructions?: string;   // Instructions for the customer
    hash?: string;
    error?: string;
}

export type PaynowTransactionStatus =
    | 'Created'
    | 'Sent'
    | 'Paid'
    | 'Awaiting Delivery'
    | 'Delivered'
    | 'Cancelled'
    | 'Disputed'
    | 'Refunded'
    | 'Failed';

export interface PaynowStatusResponse {
    status: PaynowTransactionStatus;
    amount?: string;
    reference?: string;
    paynowreference?: string;
    pollurl?: string;
    hash?: string;
    error?: string;
}

// ─── Hash Generation ────────────────────────────────────

/**
 * Generate the hash for Paynow request authentication.
 * Paynow requires a SHA-512 hash of all values concatenated with the integration key.
 */
async function createHash(values: string[]): Promise<string> {
    const data = values.join('') + PAYNOW_INTEGRATION_KEY;

    // Use SubtleCrypto (available in React Native / modern JS environments)
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-512', dataBuffer);

    // Convert to hex string
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}

// ─── Parse Response ─────────────────────────────────────

/**
 * Parse Paynow's URL-encoded response into a key-value object.
 */
function parsePaynowResponse(responseText: string): Record<string, string> {
    const result: Record<string, string> = {};
    const pairs = responseText.split('&');
    for (const pair of pairs) {
        const [key, ...valueParts] = pair.split('=');
        if (key) {
            result[decodeURIComponent(key.trim().toLowerCase())] = decodeURIComponent(valueParts.join('=').trim());
        }
    }
    return result;
}

// ─── Web Payment (Visa, MasterCard, ZIPIT) ──────────────

/**
 * Initiate a web-based payment transaction.
 * Returns a browserUrl where the customer completes payment on Paynow's hosted page.
 */
export async function initiateWebPayment(
    request: PaynowPaymentRequest
): Promise<PaynowResponse> {
    const values = [
        PAYNOW_RESULT_URL,
        PAYNOW_RETURN_URL,
        request.reference,
        request.amount.toFixed(2),
        request.additionalInfo || '',
        '', // additionalinfo (empty)
        'Message', // status (initial)
    ];

    const hash = await createHash([
        PAYNOW_INTEGRATION_ID,
        PAYNOW_RESULT_URL,
        PAYNOW_RETURN_URL,
        request.reference,
        request.amount.toFixed(2),
        request.additionalInfo || '',
    ]);

    const body = new URLSearchParams({
        id: PAYNOW_INTEGRATION_ID,
        reference: request.reference,
        amount: request.amount.toFixed(2),
        additionalinfo: request.additionalInfo || `Order ${request.reference}`,
        returnurl: PAYNOW_RETURN_URL,
        resulturl: PAYNOW_RESULT_URL,
        authemail: request.email,
        status: 'Message',
        hash: hash,
    });

    try {
        const response = await fetch(PAYNOW_INITIATE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: body.toString(),
        });

        const text = await response.text();
        const parsed = parsePaynowResponse(text);

        return {
            status: parsed.status === 'ok' ? 'Ok' : 'Error',
            browserurl: parsed.browserurl,
            pollurl: parsed.pollurl,
            hash: parsed.hash,
            error: parsed.error,
        };
    } catch (error) {
        return {
            status: 'Error',
            error: error instanceof Error ? error.message : 'Network error occurred',
        };
    }
}

// ─── Mobile Payment (EcoCash, OneMoney) ─────────────────

/**
 * Initiate a mobile money payment (EcoCash / OneMoney).
 * This sends a USSD push to the customer's phone to authorize payment.
 */
export async function initiateMobilePayment(
    request: PaynowMobileRequest
): Promise<PaynowMobileResponse> {
    const hash = await createHash([
        PAYNOW_INTEGRATION_ID,
        PAYNOW_RESULT_URL,
        PAYNOW_RETURN_URL,
        request.reference,
        request.amount.toFixed(2),
        request.additionalInfo || '',
        request.phone,
        request.method,
    ]);

    const body = new URLSearchParams({
        id: PAYNOW_INTEGRATION_ID,
        reference: request.reference,
        amount: request.amount.toFixed(2),
        additionalinfo: request.additionalInfo || `Order ${request.reference}`,
        returnurl: PAYNOW_RETURN_URL,
        resulturl: PAYNOW_RESULT_URL,
        authemail: request.email,
        phone: request.phone,
        method: request.method,
        status: 'Message',
        hash: hash,
    });

    try {
        const response = await fetch(PAYNOW_MOBILE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: body.toString(),
        });

        const text = await response.text();
        const parsed = parsePaynowResponse(text);

        return {
            status: parsed.status === 'ok' ? 'Ok' : 'Error',
            paynowreference: parsed.paynowreference,
            pollurl: parsed.pollurl,
            instructions: parsed.instructions,
            hash: parsed.hash,
            error: parsed.error,
        };
    } catch (error) {
        return {
            status: 'Error',
            error: error instanceof Error ? error.message : 'Network error occurred',
        };
    }
}

// ─── Poll Payment Status ────────────────────────────────

/**
 * Poll Paynow for the current status of a transaction.
 */
export async function checkPaymentStatus(
    pollUrl: string
): Promise<PaynowStatusResponse> {
    try {
        const response = await fetch(pollUrl);
        const text = await response.text();
        const parsed = parsePaynowResponse(text);

        return {
            status: (parsed.status || 'Failed') as PaynowTransactionStatus,
            amount: parsed.amount,
            reference: parsed.reference,
            paynowreference: parsed.paynowreference,
            pollurl: parsed.pollurl,
            hash: parsed.hash,
            error: parsed.error,
        };
    } catch (error) {
        return {
            status: 'Failed',
            error: error instanceof Error ? error.message : 'Failed to check payment status',
        };
    }
}

/**
 * Poll for payment completion. Resolves when payment reaches a terminal state.
 * 
 * @param pollUrl - URL returned by Paynow to check transaction status
 * @param onStatusUpdate - Callback for each status update
 * @returns Final payment status
 */
export function pollPaymentStatus(
    pollUrl: string,
    onStatusUpdate?: (status: PaynowStatusResponse) => void
): { promise: Promise<PaynowStatusResponse>; cancel: () => void } {
    let cancelled = false;
    let attempts = 0;

    const cancel = () => {
        cancelled = true;
    };

    const promise = new Promise<PaynowStatusResponse>((resolve) => {
        const poll = async () => {
            if (cancelled) {
                resolve({ status: 'Cancelled' });
                return;
            }

            if (attempts >= POLL_MAX_ATTEMPTS) {
                resolve({
                    status: 'Failed',
                    error: 'Payment timed out. Please try again.',
                });
                return;
            }

            attempts++;
            const statusResponse = await checkPaymentStatus(pollUrl);

            if (onStatusUpdate) {
                onStatusUpdate(statusResponse);
            }

            // Terminal states — stop polling
            const terminalStates: PaynowTransactionStatus[] = [
                'Paid',
                'Cancelled',
                'Failed',
                'Refunded',
                'Delivered',
            ];

            if (terminalStates.includes(statusResponse.status)) {
                resolve(statusResponse);
                return;
            }

            // Non-terminal — poll again after interval
            setTimeout(poll, POLL_INTERVAL_MS);
        };

        // Start first poll after a short delay
        setTimeout(poll, POLL_INTERVAL_MS);
    });

    return { promise, cancel };
}

/**
 * Check if a payment status represents a successful payment.
 */
export function isPaymentSuccessful(status: PaynowTransactionStatus): boolean {
    return ['Paid', 'Awaiting Delivery', 'Delivered'].includes(status);
}

/**
 * Check if the selected payment method is a mobile money method.
 */
export function isMobilePaymentMethod(method: string): boolean {
    return ['ecocash', 'onemoney'].includes(method);
}

/**
 * Generate a unique order reference.
 */
export function generateOrderReference(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `PS-${timestamp}-${random}`;
}
