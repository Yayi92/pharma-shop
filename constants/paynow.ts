/**
 * Paynow Zimbabwe Payment Gateway Configuration
 * 
 * Get your Integration ID and Key from: https://paynow.co.zw
 * Replace the placeholder values below with your actual credentials.
 */

// === Paynow Credentials ===
// TODO: Replace with your actual Paynow credentials
export const PAYNOW_INTEGRATION_ID = 'YOUR_INTEGRATION_ID';
export const PAYNOW_INTEGRATION_KEY = 'YOUR_INTEGRATION_KEY';

// === API Endpoints ===
export const PAYNOW_BASE_URL = 'https://www.paynow.co.zw/interface';
export const PAYNOW_INITIATE_URL = `${PAYNOW_BASE_URL}/initiatetransaction`;
export const PAYNOW_MOBILE_URL = `${PAYNOW_BASE_URL}/remotetransaction`;

// === Callback URLs ===
// resulturl: Paynow posts transaction results here (server-to-server)
// returnurl: Customer is redirected here after completing web payment
export const PAYNOW_RESULT_URL = 'https://your-server.com/api/paynow/result';
export const PAYNOW_RETURN_URL = 'https://your-server.com/api/paynow/return';

// === Currency ===
export const PAYNOW_CURRENCY = 'USD';

// === Mobile Money Methods ===
export const MOBILE_PAYMENT_METHODS = ['ecocash', 'onemoney'] as const;
export const WEB_PAYMENT_METHODS = ['visa', 'mastercard', 'zipit'] as const;

// === Polling Configuration ===
export const POLL_INTERVAL_MS = 5000; // Poll every 5 seconds
export const POLL_MAX_ATTEMPTS = 36;  // Max 3 minutes of polling (36 * 5s)

// === Test Phone Numbers (for Paynow sandbox/testing) ===
export const TEST_PHONE_NUMBERS = {
    SUCCESS: '0771111111',        // Simulates successful payment
    DELAYED_SUCCESS: '0772222222', // Simulates delayed success
    USER_CANCELLED: '0773333333',  // Simulates user cancellation
    INSUFFICIENT_BALANCE: '0774444444', // Simulates insufficient balance
};
